---
title: "33 - CI/CD & Git Entegrasyonu"
description: "Agent değişikliklerini lokal hook seviyesinden PR, required checks, eval artifact, security scan ve rollback akışına taşır."
---

Lokal hook kaliteli bir başlangıçtır ama production standardı değildir. Agent bir değişiklik yaptıktan sonra güvenilir kapı PR ve CI tarafında kurulmalıdır.

```text
agent change -> branch -> PR -> CI checks -> human review -> merge -> deploy -> rollback plan
```

## Neden ayrı?

- Lokal makinede çalışan kontrol ekip için ortak garanti vermez.
- Agent'ın yaptığı diff PR seviyesinde tekrar doğrulanmalıdır.
- Model/prompt değişimi eval regression yaratabilir.
- Security scan lokal unutulabilir.
- Merge sonrası rollback planı yoksa hata production'da büyür.

## Üç kontrol alanı

| Alan | Rolü | Örnek |
| --- | --- | --- |
| Local hook | Hızlı geri bildirim | Format, lint, küçük test |
| CI pipeline | Ortak doğrulama | Typecheck, unit test, eval, build, scan |
| Git protection | Merge kapısı | Required checks, review, status gate |

## Agent PR akışı

İyi akış:

1. Agent ayrı branch üzerinde çalışır.
2. Diff küçük ve amaç odaklı tutulur.
3. PR açıklamasında değişen davranış, testler ve riskler yazılır.
4. CI required checks çalışır.
5. İnsan review eder.
6. Merge sonrası deploy ve rollback yolu bellidir.

PR açıklaması minimum şu bilgileri taşımalı:

```markdown
## Summary

- What changed?
- Why?

## Verification

- npm exec tsc --noEmit
- npm test
- npm run eval

## Risk

- Data migration: none
- API response change: none
- Rollback: revert PR
```

## CI'da ne çalışmalı?

| Kontrol | Neden |
| --- | --- |
| Install | Lockfile ve dependency sağlığı |
| Lint/format | Basit kalite hataları |
| Typecheck | Derleme öncesi tip güvenliği |
| Unit/integration test | Davranış garantisi |
| Eval regression | Prompt/model/tool değişimi etkisi |
| Security scan | Secret, dependency, SAST |
| Build verification | Deploy edilebilir artifact |
| Artifact upload | Eval/test raporunu review edilebilir yapmak |

## GitHub Actions örneği

```yaml
name: quality-gate

on:
  pull_request:
  push:
    branches: [main]

jobs:
  verify:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      security-events: write
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm

      - run: npm ci
      - run: npm run lint --if-present
      - run: npm run typecheck --if-present
      - run: npm test --if-present
      - run: npm run eval --if-present
      - run: npm run build

      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: eval-and-test-reports
          path: |
            evals/report.json
            coverage/
```

Not: `npm exec tsc --noEmit --if-present` her projede doğrudan çalışmayabilir; gerçek repo script'ine göre `npm run typecheck --if-present` daha doğru olabilir. CI örneği başlangıç noktasıdır, repo komutlarıyla uyarlanmalıdır.

## Eval gate örneği

```ts
import fs from "node:fs";

const report = JSON.parse(fs.readFileSync("evals/report.json", "utf-8"));

if (report.passAt1 < 0.85) {
  console.error(`Eval failed: passAt1=${report.passAt1}`);
  process.exit(1);
}

if (report.regressionDelta < -0.03) {
  console.error(`Regression too high: ${report.regressionDelta}`);
  process.exit(1);
}
```

Bu script CI'da kırmızı verirse agent'ın yaptığı prompt/model/tool değişikliği merge edilmez.

## Branch protection checklist

| Kontrol | Neden? |
| --- | --- |
| Required status checks | Kırık kodun merge olmasını engeller |
| Require PR review | Riskli değişiklikte insan onayı sağlar |
| Dismiss stale approvals | Agent yeni commit atınca eski review geçersiz olsun |
| Require linear history | Rollback ve audit kolaylaşır |
| Restrict who can push to main | Agent veya kullanıcı direkt main'e yazmasın |
| Require signed commits/tags | Release izi güçlenir |
| Deployment protection | Prod deploy için ek onay |

## Local hook ile CI farkı

| Local hook | CI |
| --- | --- |
| Hızlıdır | Ortak ve tekrarlanabilirdir |
| Developer makinesine bağlıdır | Temiz ortamda çalışır |
| Atlanabilir | Branch protection ile zorunlu olabilir |
| Erken uyarı verir | Merge kapısıdır |

İdeal yapı ikisini birlikte kullanır. Hook agent'ı erken durdurur; CI kötü değişikliğin merge olmasını engeller.

## Security ve secret scan

AI-native repo için CI'a en azından şu kontroller düşünülmeli:

- Secret scanning.
- Dependency audit.
- SAST.
- Container image scan.
- Prompt/ruleset dosyalarında yanlış secret veya internal endpoint kontrolü.
- Generated eval artifact içinde PII kontrolü.

Agent sadece kod değil, config ve prompt da değiştirebilir. Bu yüzden scan kapsamı sadece `src/` ile sınırlı kalmamalı.

## Sık yapılan hatalar

| Hata | Sonuç | Çözüm |
| --- | --- | --- |
| Sadece lokal hook'a güvenmek | Başka makinede kalite kaçar | CI gate ekle |
| Eval'i PR dışında çalıştırmak | Regression merge olur | Eval'i required check yap |
| Build'i test yerine koymak | Mantıksal hata kaçabilir | Ayrı test adımı tut |
| Agent'ı direkt main'e yazdırmak | Review/audit kaybolur | Branch + PR zorunlu yap |
| PR açıklamasında verification yazmamak | Review kalitesi düşer | Test/eval komutlarını standartlaştır |
| Review olmadan auto-merge | Risk artar | Kritik path için approval zorunlu kıl |

## Bağlantılar

- [Production Guardrails](./31-production-guardrails/)
- [LLM Eval & Testing Pipeline](./29-llm-eval-testing/)
- [Quality Guard Playbook](./05-quality-guard-playbook/)
- [LLM Güvenliği & OWASP Top 10](./30-llm-guvenlik-owasp/)
- [Observability & Tracing](./32-observability-tracing/)
