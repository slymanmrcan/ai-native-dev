---
title: "36 - Mülakat Simülasyonu"
description: "30 dakikada 5 AI-native geliştirme senaryosu, süreli cevap akışı ve puanlama rubric'i."
---

Bu sayfa, [Soru Cevap Pratik Seti](./15-soru-cevap-pratik-seti/) içeriğini süreli bir mülakat provası haline getirir. Amaç ezber cevap üretmek değil; kısa sürede kapsam, risk, workflow ve doğrulama konuşabilmektir.

## 30 dakikalık akış

| Dakika | Bölüm | Ne yapılır? |
| --- | --- | --- |
| 0-2 | Hazırlık | Not kağıdı aç, cevaplarını kısa maddelerle yaz. |
| 2-7 | Senaryo 1 | LLM temeli + eval cevabı. |
| 7-12 | Senaryo 2 | Agent ile repo workflow'u. |
| 12-17 | Senaryo 3 | MCP/tool güvenliği. |
| 17-22 | Senaryo 4 | Multi-agent orchestration. |
| 22-27 | Senaryo 5 | Production guardrails. |
| 27-30 | Self-review | Rubric ile puanla, zayıf alanı işaretle. |

Her senaryoda 1 dakika düşün, 3 dakika cevapla, 1 dakika kendini puanla.

## Puanlama rubric'i

| Puan | Seviye | İşaret |
| --- | --- | --- |
| 0 | Zayıf | Genel konuştu, risk/doğrulama yok. |
| 1 | Orta | Ana kavram doğru ama örnek veya kanıt eksik. |
| 2 | Güçlü | Scope, risk, tool/context, test/eval ve tradeoff var. |

Toplam 10 puan:

- 0-3: Konu başlıklarını biliyor ama workflow kuramıyor.
- 4-6: Orta seviye; pratik örnek ve doğrulama eklenmeli.
- 7-8: Güçlü aday; çoğu cevap production düşüncesi taşıyor.
- 9-10: Çok güçlü; tradeoff, risk ve ölçüm net.

## Senaryo 1: LLM ve eval

**Soru:** Prompt'u değiştirdin ve cevaplar daha iyi görünüyor. Bunu nasıl kanıtlarsın?

**Güçlü cevap iskeleti:**

- Hissiyatla karar vermem.
- Golden set çıkarırım.
- Structured output varsa schema validation eklerim.
- Eski/yeni prompt'u aynı set üzerinde koştururum.
- Pass rate, latency, cost ve regression delta bakarım.
- Kritik yerde human eval veya judge rubric eklerim.
- CI threshold altına düşerse merge etmem.

**Puanlama:**

- 0: "Test ederim" deyip geçiyor.
- 1: Golden set veya eval diyor ama metrik yok.
- 2: Golden set + metrik + CI/regression birlikte var.

## Senaryo 2: Agent ile repo workflow'u

**Soru:** Yaşayan bir projede agent'a bug fix yaptıracaksın. İlk prompt'un ve akışın nasıl olur?

**Güçlü cevap iskeleti:**

- Önce read-only analiz isterim.
- İlgili dosya, test ve root cause'u kanıtla isterim.
- Yazma alanını daraltırım.
- Küçük diff uygulatırım.
- İlgili test/typecheck/build çalıştırırım.
- Finalde değişen dosya, komut sonucu ve risk isterim.
- Human review'u kaldırmam.

**Puanlama:**

- 0: Direkt "bug'ı düzelt" prompt'u.
- 1: Analiz ve test var ama scope/risk yok.
- 2: Read-only, dar scope, test, review ve final kanıt standardı var.

## Senaryo 3: MCP/tool güvenliği

**Soru:** Bir MCP server DB ve GitHub erişimi istiyor. Production'a alır mısın?

**Güçlü cevap iskeleti:**

- Kaynak, maintainer, release ve izinleri incelerim.
- Tool listesini ve write aksiyonları ayırırım.
- Read-only token ile başlarım.
- Secret/PII redaction ve audit log ararım.
- Write için dry-run/approval isterim.
- Version pin, isolation ve rate limit koyarım.
- Production öncesi küçük test ortamında denerim.

**Puanlama:**

- 0: "Güvenilir görünüyorsa kurarım."
- 1: İzinlere bakıyor ama audit/least privilege yok.
- 2: Least privilege + audit + approval + isolation + version pin var.

## Senaryo 4: Multi-agent orchestration

**Soru:** Planner, worker, reviewer agent'ları ne zaman kurarsın, ne zaman kurmazsın?

**Güçlü cevap iskeleti:**

- Önce tek agent yeterli mi bakarım.
- Kapsam büyük/belirsizse işleri role ayırırım.
- Planner scope ve risk çıkarır.
- Worker dar dosya alanında uygular.
- Reviewer correctness/security/test açısından inceler.
- Write set'leri çakıştırmam.
- Max iteration, tool budget ve CI koyarım.
- Basit işlerde multi-agent overhead yaratır.

**Puanlama:**

- 0: "Ne kadar çok agent o kadar iyi."
- 1: Roller var ama sınır/CI yok.
- 2: Rol, context, write scope, loop limit ve doğrulama var.

## Senaryo 5: Production guardrails

**Soru:** AI feature demo'da çalıştı. Production'a almak için ne eksik olabilir?

**Güçlü cevap iskeleti:**

- Observability: trace id, model/tool event, latency, cost.
- Eval: golden set, regression threshold.
- Security: prompt injection, data leakage, tool abuse kontrolleri.
- CI/CD: required checks, build/test/eval.
- Routing: requested/used model ve fallback log'u.
- Budget/rate limit.
- Rollback ve incident runbook.

**Puanlama:**

- 0: "Deploy eder, izlerim."
- 1: Test ve log var ama eval/security/routing eksik.
- 2: Observability + eval + security + CI + rollback birlikte var.

## Cevap kalıbı

Her cevabı şu sırayla kur:

```text
1. Önce problemi ve riski sınırlarım.
2. AI'a read-only analiz yaptırırım.
3. Tool/context/permission sınırlarını belirlerim.
4. Küçük ve doğrulanabilir adım isterim.
5. Test/eval/CI ile kanıtlarım.
6. Production riskinde audit, rollback ve human review eklerim.
```

## İlgili pratik

- [Soru Cevap Pratik Seti](./15-soru-cevap-pratik-seti/)
- [Senaryo Cevap Şablonları](./06-senaryo-cevap-sablonlari/)
- [LLM Eval & Testing Pipeline](./29-llm-eval-testing/)
- [Production Guardrails](./31-production-guardrails/)

