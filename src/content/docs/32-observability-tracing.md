---
title: "32 - Observability & Tracing"
description: "Agent loop'ların neden döndüğünü, hangi tool'un çalıştığını, hangi modelin cevap verdiğini ve cost/latency'nin nerede büyüdüğünü görünür kılar."
---

Agent sisteminde gözlem yoksa debugging tahmine dönüşür. Final cevabı loglamak yeterli değildir; production'da agent'ın adım adım ne yaptığını görmek gerekir.

```text
user request -> plan -> model call -> tool call -> observation -> retry/fallback -> final answer
```

Her halka ölçülmediğinde şu sorular cevapsız kalır:

- Agent neden tekrar denedi?
- Hangi tool çağrıldı ve ne kadar sürdü?
- Hangi model cevap verdi?
- Fallback devreye girdi mi?
- Cost hangi adımda büyüdü?
- Error modelden mi, tool'dan mı, network'ten mi geldi?

## Trace, span, event ayrımı

| Kavram | Anlam | Örnek |
| --- | --- | --- |
| Trace | Tek kullanıcı isteğinin uçtan uca zinciri | `trace_id=tr_123` |
| Span | Zincirde ölçülen bir iş parçası | `model.generate`, `tool.filesystem.read` |
| Event | Span içinde veya dışında kaydedilen noktasal olay | `fallback.used`, `approval.requested` |

Basit sistemlerde hepsini JSON event olarak yazmak yeterli olabilir. Büyüdükçe OpenTelemetry, Langfuse, Braintrust veya vendor tracing yüzeyleri devreye girer.

## Ne izlenmeli?

| Sinyal | Neden önemli? | Örnek alan |
| --- | --- | --- |
| Request / trace id | Tek isteği uçtan uca takip etmek için | `trace_id` |
| User/session | Multi-user analiz için | `user_id_hash`, `session_id` |
| Prompt/model version | Değişiklik etkisini görmek için | `prompt_version`, `model_config_version` |
| Requested model | Router'ın ne istediğini görmek için | `requested_model` |
| Used model | Gerçekte ne cevap verdiğini görmek için | `used_model` |
| Fallback | Router/failure davranışını görmek için | `fallback_used`, `fallback_reason` |
| Tool call | Dış dünya etkisini görmek için | `tool_name`, `tool_args_hash`, `tool_latency_ms` |
| Tokens/cost | Fatura ve latency kontrolü için | `tokens_in`, `tokens_out`, `cost_usd` |
| Error | Root cause analizi için | `error_type`, `error_code`, `retryable` |

Tool argümanlarını her zaman düz metin loglamak iyi fikir değildir. Secret veya PII içerebilir. Bu yüzden çoğu production sistemde `tool_args_hash`, maskelenmiş özet veya allowlist alanlar loglanır.

## Event şeması

```json
{
  "trace_id": "tr_01HY...",
  "span_id": "sp_01HY...",
  "parent_span_id": "sp_parent",
  "event_name": "tool.completed",
  "timestamp": "2026-05-07T10:15:30.000Z",
  "session_id": "sess_123",
  "step_index": 3,
  "requested_model": "router/coding-balanced",
  "used_model": "gpt-5.4",
  "fallback_used": false,
  "tool_name": "filesystem.read",
  "tool_latency_ms": 84,
  "tokens_in": 1820,
  "tokens_out": 240,
  "cost_usd": 0.013,
  "error_type": null
}
```

Bu event tek başına yeterli değildir; ama aynı `trace_id` ile yazılmış event zinciri güçlüdür.

## TypeScript mini tracer

```ts
import { randomUUID } from "node:crypto";

type TraceEvent = {
  trace_id: string;
  span_id: string;
  parent_span_id?: string;
  event_name: string;
  timestamp: string;
  step_index?: number;
  requested_model?: string;
  used_model?: string;
  fallback_used?: boolean;
  tool_name?: string;
  latency_ms?: number;
  tokens_in?: number;
  tokens_out?: number;
  cost_usd?: number;
  error_type?: string;
};

export function createTrace() {
  return { trace_id: `tr_${randomUUID()}` };
}

export function logEvent(event: Omit<TraceEvent, "span_id" | "timestamp">) {
  const record: TraceEvent = {
    span_id: `sp_${randomUUID()}`,
    timestamp: new Date().toISOString(),
    ...event,
  };

  console.log(JSON.stringify(record));
}
```

Kullanım:

```ts
const trace = createTrace();

logEvent({
  ...trace,
  event_name: "model.called",
  step_index: 1,
  requested_model: "router/coding-balanced",
});
```

Başlangıçta stdout JSON log yeterli olabilir. Sonra bu kayıtlar OpenTelemetry collector, Langfuse, ClickHouse, BigQuery veya başka bir log sistemine taşınabilir.

## Agent event zinciri

Minimum event seti:

```text
agent.started
agent.step.started
model.called
model.completed
tool.called
tool.completed
approval.requested
fallback.used
agent.step.completed
agent.finished
agent.failed
```

Her event aynı detay seviyesinde olmak zorunda değil. Ama model, tool, retry, fallback ve final mutlaka görünür olmalı.

## Dashboard metrikleri

| Metrik | Ne için? | Alarm örneği |
| --- | --- | --- |
| p50 / p95 latency | Kullanıcı deneyimi ve timeout takibi | p95 30 sn üstüne çıkarsa uyar |
| Cost per request | Bütçe kontrolü | Günlük ortalama %30 artarsa uyar |
| Tool success rate | Tool tasarım kalitesi | Başarı oranı %95 altına düşerse incele |
| Retry count | Loop kararlılığı | Retry ortalaması 2 üstüne çıkarsa uyar |
| Fallback rate | Model/router kalitesi | Fallback oranı ani yükselirse provider/model sorunu olabilir |
| Eval regression | Model/prompt kalitesi | Pass rate eşik altına düşerse deploy'u blokla |
| Error rate | Production sağlık | 5xx veya tool error spike |

## Privacy ve redaction

Observability, veri sızdırmak için bahane olmamalı. Şunları düz metin loglama:

- API key, token, cookie.
- `.env` içeriği.
- Kullanıcı PII.
- Müşteri verisi.
- Prompt içine giren hassas dokümanlar.
- Tool argümanlarında raw SQL veya private path.

Bunun yerine:

- Hash.
- Maskeli değer.
- Alan bazlı allowlist.
- Kısa özet.
- Ayrı güvenli audit store.

## Sık yapılan hatalar

| Hata | Sonuç | Çözüm |
| --- | --- | --- |
| Sadece final output'u loglamak | Neden bozulduğunu anlayamazsın | Step ve tool event'i yaz |
| `used_model` kaydetmemek | Fallback gizlenir | Requested/used/fallback alanlarını ayır |
| Cost kaydı tutmamak | Fatura sürprizi olur | Her run'da token ve cost logla |
| Tool args'ı raw loglamak | Secret/PII sızabilir | Redaction ve hash kullan |
| Trace id kullanmamak | İstekleri birleştiremezsin | Request başında id üret |
| Error'ı düz string yapmak | Root cause kaybolur | Alan bazlı error log kullan |

## Bağlantılar

- [Production Guardrails](./31-production-guardrails/)
- [LLM Eval & Testing Pipeline](./29-llm-eval-testing/)
- [LLM Güvenliği & OWASP Top 10](./30-llm-guvenlik-owasp/)
- [Model Routing & Cost Optimization](./34-model-routing-cost-optimization/)
