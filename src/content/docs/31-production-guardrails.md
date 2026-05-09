---
title: "31 - Production Guardrails"
description: "AI-native sistemi demo seviyesinden production seviyesine taşırken gerekli observability, CI/CD, güvenlik, routing ve rollback guardrail'lerini açıklar."
---

Demo çalışan bir agent sistemi production hazır demek değildir. Demo'da önemli olan "cevap verdi mi?" sorusudur; production'da ise soru değişir:

```text
Ne yaptı, neden yaptı, kaça mal oldu, güvenli mi, geri alınabilir mi?
```

Bu sayfa production guardrail katmanını toplar. Alt sayfalar:

- [Observability & Tracing](./32-observability-tracing/)
- [CI/CD & Git Entegrasyonu](./33-ci-cd-git-entegrasyonu/)
- [Model Routing & Cost Optimization](./34-model-routing-cost-optimization/)
- Boilerplate başlangıç klasörü: `examples/ai-native-boilerplate/`

## Guardrail ne demek?

Guardrail, modele "dikkatli ol" demek değildir. Guardrail, sistemin modele güvenmeden kurduğu kontrol katmanıdır.

Örnek:

| Risk | Zayıf çözüm | Production guardrail |
| --- | --- | --- |
| Model yanlış dosyayı değiştirir | Prompt'a "yanlış yapma" yazmak | Diff scope, tests, PR review |
| Tool tehlikeli komut çalıştırır | "rm kullanma" demek | Command allowlist, sandbox, approval |
| Fatura patlar | "Kısa cevap ver" demek | Budget limit, rate limit, routing, cache |
| Fallback gizlenir | Son cevaba bakmak | `requested_model`, `used_model`, `fallback_used` loglamak |
| Regresyon kaçar | Manuel gözle kontrol | Eval + CI threshold |

## Production readiness haritası

| Katman | Amaç | Minimum çıktı |
| --- | --- | --- |
| Context hygiene | Secret, PII ve gereksiz dosyayı context dışı tutmak | Ignore/redaction policy |
| Permission model | Tool ve shell etkisini sınırlamak | Read/write ayrımı, approval |
| Observability | Agent loop'u görünür yapmak | Trace id, step event, model/tool latency |
| Eval/testing | Model/prompt değişimini ölçmek | Golden set, pass rate, regression delta |
| CI/CD | Kaliteyi PR kapısına taşımak | Required checks, build/test/eval |
| Security | Prompt injection, leakage, tool abuse riskini azaltmak | OWASP checklist, audit log |
| Routing/cost | Model seçimini ve maliyeti yönetmek | Router policy, budget, fallback log |
| Rollback | Hatalı değişikliği geri alabilmek | Release marker, revert plan, feature flag |

## Demo -> production geçişi

### 1. Demo

Demo aşamasında hedef hızlı öğrenmedir:

- Tek model.
- Tek prompt.
- Az sayıda örnek.
- Manuel test.
- Lokal log.

Bu aşamada fazla platform kurmak gereksiz olabilir. Ama üretime gidecek sinyalleri not etmek gerekir: hangi prompt kırılıyor, hangi tool riskli, hangi input'larda latency büyüyor?

### 2. Internal beta

Burada ilk guardrail seti gelir:

- Request başına `trace_id`.
- Tool call log'u.
- Basic redaction.
- Rate limit.
- Golden set.
- CI build/test.
- İnsan onayı gerektiren write aksiyonları.

Internal beta'da "çalışıyor" değil, "neden çalışıyor veya neden bozuluyor görebiliyor muyuz?" sorusu önemlidir.

### 3. Production

Production aşamasında kontrol kapıları zorunlu hale gelir:

- Required CI checks.
- Eval threshold.
- Security scan.
- Model fallback ve budget policy.
- Audit trail.
- Incident/rollback planı.
- Dashboard ve alert.
- Versiyonlanmış prompt/model config.

## Minimum production checklist

| Kontrol | Soru |
| --- | --- |
| Ownership | Bu agent çıktısından hangi ekip sorumlu? |
| Scope | Agent hangi dosya, tool ve aksiyonlara erişebilir? |
| Secrets | Secret/PII context'e girmeden maskeleme var mı? |
| Approval | Write, deploy, ödeme, e-mail, DB update gibi etkiler onay istiyor mu? |
| Logging | Model, prompt version, tool call, cost ve error kaydı var mı? |
| Testing | Unit/integration/eval hangi kapıda çalışıyor? |
| CI | PR merge için required check var mı? |
| Routing | Hangi task hangi modele gidiyor, fallback görünür mü? |
| Budget | Günlük/aylık limit ve alert var mı? |
| Rollback | Yanlış değişiklik nasıl geri alınır? |

## Guardrail dosya yapısı örneği

Bir repo içinde production agent kuralları şöyle organize edilebilir:

```text
repo/
  AGENTS.md
  evals/
    golden-set.json
    report.schema.json
  scripts/
    run-evals.ts
    redact-llm-input.ts
  config/
    model-routing.json
    agent-permissions.json
  .github/
    workflows/
      quality-gate.yml
    copilot-instructions.md
  docs/
    ai-incident-runbook.md
```

Buradaki amaç tek bir devin hafızasına bağlı kalmamaktır. Prompt, eval, routing ve permission bilgisi repo içinde izlenebilir olmalı.

## Örnek permission policy

```json
{
  "defaultMode": "read-only",
  "tools": {
    "filesystem.read": { "allow": ["src/**", "tests/**", "package.json"] },
    "filesystem.write": { "allow": ["src/**", "tests/**"], "requiresApproval": true },
    "shell.run": {
      "allow": ["npm test", "npm run build", "npm exec tsc --noEmit"],
      "deny": ["rm", "curl | sh", "docker compose down -v"]
    },
    "database.write": { "allow": false }
  }
}
```

Gerçek sistemde bu format tool'a göre değişebilir; önemli olan politikanın yazılı, review edilebilir ve test edilebilir olmasıdır.

## Başarı ölçütleri

Production guardrail kurulduğunda şunları cevaplayabilmelisin:

- Son 100 istekte hangi model kullanıldı?
- Fallback oranı ne?
- En pahalı task tipi hangisi?
- Hangi tool en çok hata veriyor?
- Prompt değişiminden sonra eval skoru düştü mü?
- Agent'ın yaptığı son değişiklik hangi PR'da geçti?
- Hatalı release nasıl geri alınacak?

Bu sorulara cevap yoksa sistem production değil, sadece çalışan demodur.

## Hangi sırayla kurulur?

1. Context ve permission sınırlarını yaz.
2. Trace/event log ekle.
3. Golden set ve eval runner kur.
4. CI quality gate oluştur.
5. Security scan ve redaction ekle.
6. Model routing/fallback politikasını görünür yap.
7. Budget alert ve dashboard kur.
8. Rollback/runbook yaz.

## Bağlantılar

- [Context Hijyeni ve Maliyet](./19-context-hijyeni-maliyet/)
- [LLM Eval & Testing Pipeline](./29-llm-eval-testing/)
- [LLM Güvenliği & OWASP Top 10](./30-llm-guvenlik-owasp/)
- [Observability & Tracing](./32-observability-tracing/)
- [CI/CD & Git Entegrasyonu](./33-ci-cd-git-entegrasyonu/)
- [Model Routing & Cost Optimization](./34-model-routing-cost-optimization/)
