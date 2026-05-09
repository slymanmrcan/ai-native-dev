---
title: "34 - Model Routing & Cost Optimization"
description: "Tek modele bağlı kalmadan router, fallback, cache, batch ve budget policy ile kalite, latency ve maliyeti dengeler."
---

Production'da tek model kullanmak çoğu zaman iyi fikir değildir. Bazı işler ucuz ve hızlı model ister; bazıları güçlü reasoning modeli ister; bazıları ise cache, batch veya fallback ile daha sağlıklı çalışır.

Model routing'in amacı "en ucuz modeli kullanmak" değildir. Amaç şudur:

```text
task için yeterli kalite + kabul edilebilir latency + kontrol edilen maliyet
```

## Neden routing gerekir?

- Her task aynı kalite seviyesini istemez.
- En güçlü model her zaman en iyi maliyet/latency dengesi değildir.
- Provider timeout, quota veya rate limit durumunda fallback gerekir.
- Eval ve batch işleri interaktif kullanıcı isteği gibi çalışmamalıdır.
- Tek model stratejisi p95 latency ve bütçeyi bozabilir.

## Routing primitifleri

| Primitif | Ne yapar? | Ne zaman kullanılır? |
| --- | --- | --- |
| Router | Task tipine göre model seçer | Birden fazla model olduğunda |
| Fallback | Primary başarısızsa ikinci modele geçer | Timeout, quota, rate limit durumunda |
| Cache | Aynı isteği tekrar hesaplamaz | Sık tekrarlanan prompt, lookup, embedding |
| Batch | İstekleri toplu işler | Eval, classification, offline enrichment |
| Budget policy | Harcama sınırı koyar | Production maliyet kontrolünde |
| Escalation | Zor işi güçlü modele taşır | Confidence düşükse veya kritik görevse |

## Task sınıflandırması

Router önce modeli değil task tipini seçmelidir.

| Task tipi | Önerilen yaklaşım | Örnek |
| --- | --- | --- |
| `classify` | Küçük/hızlı model | Ticket kategorisi, intent |
| `extract` | Ucuz model + schema validation | Fatura alanı çıkarma |
| `summarize` | Orta model + length limit | Meeting note özeti |
| `code.plan` | Güçlü reasoning modeli | Refactor planı |
| `code.patch` | Coding güçlü model + test gate | Kod değişikliği |
| `eval.batch` | Batch/ucuz model veya judge ayrımı | Golden set koşusu |
| `critical` | Strong primary + fallback + human review | Ödeme, hukuk, prod DB |

## Routing config örneği

```json
{
  "version": "2026-05-07",
  "defaults": {
    "timeoutMs": 30000,
    "retryBudget": 1,
    "logDecision": true
  },
  "routes": {
    "classify": {
      "primary": "small-fast",
      "fallback": "balanced",
      "maxCostUsd": 0.002
    },
    "code.plan": {
      "primary": "strong-reasoning",
      "fallback": "balanced-coding",
      "maxCostUsd": 0.15
    },
    "code.patch": {
      "primary": "balanced-coding",
      "fallback": "strong-reasoning",
      "requiresEval": true
    },
    "critical": {
      "primary": "strong-reasoning",
      "fallback": "strong-secondary",
      "requiresHumanReview": true,
      "maxCostUsd": 1.0
    }
  }
}
```

Buradaki model isimleri soyut tutuldu. Gerçek sistemde bunlar provider/model id'lerine map edilir. Önemli olan kararın config olarak görünür olmasıdır.

## Router kodu

```ts
type TaskKind =
  | "classify"
  | "extract"
  | "summarize"
  | "code.plan"
  | "code.patch"
  | "eval.batch"
  | "critical";

type Route = {
  primary: string;
  fallback?: string;
  maxCostUsd?: number;
  requiresEval?: boolean;
  requiresHumanReview?: boolean;
};

type RouterDecision = {
  taskKind: TaskKind;
  requestedModel: string;
  fallbackModel?: string;
  reason: string;
  requiresEval: boolean;
  requiresHumanReview: boolean;
};

const routes: Record<TaskKind, Route> = {
  classify: { primary: "small-fast", fallback: "balanced", maxCostUsd: 0.002 },
  extract: { primary: "small-fast", fallback: "balanced", maxCostUsd: 0.005 },
  summarize: { primary: "balanced", fallback: "small-fast", maxCostUsd: 0.03 },
  "code.plan": { primary: "strong-reasoning", fallback: "balanced-coding", maxCostUsd: 0.15 },
  "code.patch": { primary: "balanced-coding", fallback: "strong-reasoning", requiresEval: true },
  "eval.batch": { primary: "cheap-batch", fallback: "balanced", maxCostUsd: 0.5 },
  critical: {
    primary: "strong-reasoning",
    fallback: "strong-secondary",
    requiresHumanReview: true,
    maxCostUsd: 1.0,
  },
};

export function pickRoute(taskKind: TaskKind): RouterDecision {
  const route = routes[taskKind];

  return {
    taskKind,
    requestedModel: route.primary,
    fallbackModel: route.fallback,
    reason: `route:${taskKind}`,
    requiresEval: route.requiresEval ?? false,
    requiresHumanReview: route.requiresHumanReview ?? false,
  };
}
```

Router'ın kararı trace'e yazılmalıdır. Yoksa production'da "hangi model cevap verdi?" sorusu yine cevapsız kalır.

## Fallback davranışı

Fallback sadece hata gizleme aracı değildir. Yanlış kullanılırsa asıl problemi saklar.

İyi fallback log'u:

```json
{
  "trace_id": "tr_123",
  "event_name": "fallback.used",
  "requested_model": "strong-reasoning",
  "used_model": "balanced-coding",
  "fallback_reason": "rate_limit",
  "retry_count": 1,
  "latency_ms": 1840
}
```

Fallback sonrası final cevapta veya internal audit log'da kullanılan model görünür olmalı. Özellikle coding agent ve müşteri-facing cevaplarda "hangi model gerçekten cevap verdi?" sorusu önemlidir.

## Cache stratejisi

Cache her LLM çağrısına uygun değildir.

| Cache tipi | Ne için iyi | Dikkat |
| --- | --- | --- |
| Prompt response cache | Aynı deterministic prompt | Kullanıcıya özel veri varsa riskli |
| Retrieval cache | Aynı doküman araması | Kaynak güncelliği takip edilmeli |
| Embedding cache | Aynı metnin embedding'i | Model version değişirse invalidation gerekir |
| Tool result cache | Pahalı read-only lookup | TTL ve permission kontrolü olmalı |

Cache key sadece prompt text olmamalı. En azından şunları içermeli:

```text
task_kind + prompt_version + model_version + normalized_input_hash + user_scope
```

## Batch stratejisi

Batch interaktif kullanıcı isteği için değil, offline işler için uygundur:

- Eval seti koşmak.
- Çok sayıda kısa sınıflandırma.
- Doküman metadata üretmek.
- Embedding veya enrichment job.

Batch avantajı maliyet ve throughput'tur; dezavantajı latency'dir. Kullanıcı beklerken batch çalıştırmak genelde kötü UX üretir.

## Budget policy

Budget sadece aylık fatura kontrolü değildir. Request seviyesinde de düşünülür:

```json
{
  "dailyBudgetUsd": 100,
  "perRequestMaxUsd": 0.25,
  "perUserDailyMaxUsd": 5,
  "alertThresholds": [0.5, 0.8, 0.95],
  "onBudgetExceeded": "degrade_to_small_model"
}
```

Budget aşılırsa seçenekler:

- Küçük modele düş.
- Batch'e ertele.
- Cache dışı çağrıyı engelle.
- Human approval iste.
- Kullanıcıya daha dar scope öner.

## Optimize etmeden önce ölç

Şunlar yoksa routing yapmak sezgisel model değiştirmedir:

- `requested_model`
- `used_model`
- `fallback_used`
- `fallback_reason`
- latency p50/p95
- cost per request
- retry count
- cache hit rate
- eval score by model

Routing sonrası kalite düşüyorsa ucuzlamış ama kötüleşmiş sistem üretmiş olursun.

## Uygulama sırası

1. Observability kur.
2. Task tiplerini sınıflandır.
3. Baseline model + cost + latency ölç.
4. Router config'i ekle.
5. Fallback ve retry bütçesini sınırla.
6. Cache'i sadece güvenli read-only yerlere koy.
7. Batch'i offline işlere ayır.
8. Budget policy ve alert ekle.
9. Eval ile kalite düşüşünü takip et.

## Sık yapılan hatalar

| Hata | Sonuç | Çözüm |
| --- | --- | --- |
| Her iş için aynı modeli kullanmak | Fazla maliyet veya düşük hız | Task bazlı routing kur |
| Fallback'ı loglamamak | Asıl sorunu gizler | `fallback_used` ve `fallback_reason` yaz |
| Sadece cost'a göre route etmek | Kalite düşer | Eval skorunu routing kararına dahil et |
| Cache'i scope'suz kullanmak | Kullanıcı verisi karışabilir | User/org scope'u cache key'e ekle |
| Batch'i interaktif işte kullanmak | UX bozulur | Batch'i offline işlere ayır |
| Budget policy olmaması | Fatura taşar | Limit, degrade ve alert koy |

## Bağlantılar

- [Production Guardrails](./31-production-guardrails/)
- [Observability & Tracing](./32-observability-tracing/)
- [LLM Eval & Testing Pipeline](./29-llm-eval-testing/)
- [Context Hijyeni ve Maliyet](./19-context-hijyeni-maliyet/)
