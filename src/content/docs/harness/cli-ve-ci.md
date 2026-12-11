---
title: "harness-sync CLI & CI Kapısı"
description: "tools/harness-sync/cli.mjs kullanımı, kanonik şema ve GitHub Actions drift kontrolü."
---

Araç dosya yolu: `tools/harness-sync/cli.mjs`  
Hazır örnek repo: `examples/multi-tool-harness/`

## Kanonik Config Şeması (`.agent-harness/harness.json`)

```json
{
  "project": "checkout-api",
  "summary": "Ödeme ve kupon hesaplama servisi.",
  "commands": {
    "lint": "npm run lint --if-present",
    "typecheck": "npm run typecheck --if-present",
    "test": "npm test"
  },
  "guardrails": [
    "Değişiklikten önce ilgili dosyaları read-only incele.",
    "Testleri geçirmek için assertion silme veya @ts-ignore ekleme."
  ],
  "protectedPaths": [".env*", "secrets/**", "infra/production/**"],
  "ignore": ["package-lock.json", "*.log"],
  "hooks": {
    "preToolUse": "node ../../examples/cookbook/hooks/pre-tool-guard.mjs",
    "stop": "node ../../examples/cookbook/hooks/stop-quality-gate.mjs"
  }
}
```

Domain kuralları `.agent-harness/rules/*.md` altında frontmatter ile tanımlanır:

```markdown
---
description: "API route boundary validation and backward compatibility"
globs: "src/routes/**"
---

- Her yeni veya değişen route girişinde explicit input doğrulaması olmalı.
- Mevcut HTTP status code ve JSON error kontratını kırma.
```

## CLI Komutları

```bash
# Tüm araç dosyalarını üret / güncelle
npm run harness:sync
# veya herhangi bir hedef repo için:
node tools/harness-sync/cli.mjs --root /path/to/your-repo

# Değişiklik yapmadan sadece drift kontrolü yap (CI için)
npm run harness:check
```

### Drift yakalandığında ne olur?
Örneğin birisi `examples/multi-tool-harness/CLAUDE.md` dosyasını elle değiştirirse `npm run harness:check` non-zero (`exit 1`) döner ve hangi dosyaların kanonik kaynaktan saptığını listeler:

```text
FAIL: Harness drift tespit edildi (elle değiştirilmiş veya eksik dosyalar):
  - CLAUDE.md
Düzeltmek için: node tools/harness-sync/cli.mjs --root <repo>
```

## GitHub Actions CI Kapısı

```yaml
name: harness-drift-check

on:
  pull_request:

jobs:
  check-harness:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm run harness:check
```

## Kendi Testi

```bash
node --test tools/harness-sync/cli.test.mjs
```
