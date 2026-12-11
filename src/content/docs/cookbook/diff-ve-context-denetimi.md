---
title: "PR Anti-Cheat, Diff Budget & Context Audit"
description: "Agent PR'larında test hilesi ve kapsam taşmasını yakalayan CI script'i ile repo context token denetçisi."
---

Lokal hook'lar hızlı geri bildirim verir ama tek başına ekip garantisi değildir. Merge öncesi deterministik kapı CI tarafında kurulmalıdır.

---

## Tarif 3: PR Anti-Cheat & Diff Budget Check

Dosya: `examples/cookbook/scripts/diff-budget-check.mjs`

Bir unified git diff üzerinde şu 3 sınıf ihlali yakalar:
- **Anti-cheat (Reward hacking):** Yeni eklenen `@ts-ignore`, `@ts-nocheck`, `eslint-disable`, `it.skip()`, `test.only()`, `istanbul ignore` veya test dosyasında net assertion (`expect`/`assert`) silinmesi.
- **Blast radius:** `--allow-prefix` ile belirlenen klasörler dışına taşan dosya değişiklikleri.
- **Diff bütçesi:** `--max-files` ve `--max-lines` limitlerinin aşılması.

### Kullanım

```bash
# Çalışma dizinindeki mevcut diff'i kontrol et
node examples/cookbook/scripts/diff-budget-check.mjs --max-files 8 --max-lines 300

# Belirli bir branch ile kıyasla ve sadece src/ içine izin ver
node examples/cookbook/scripts/diff-budget-check.mjs \
  --base main \
  --allow-prefix src/ \
  --allow-prefix tests/ \
  --json
```

### GitHub Actions Entegrasyonu

```yaml
name: agent-diff-guard

on:
  pull_request:

jobs:
  diff-budget:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: Check anti-cheat & diff budget
        run: |
          node examples/cookbook/scripts/diff-budget-check.mjs \
            --base origin/${{ github.base_ref }} \
            --max-files 12 \
            --max-lines 400
```

---

## Tarif 4: Repo Context Budget Auditor

Dosya: `examples/cookbook/scripts/context-audit.mjs`

Agent'a yeni bir repo açtığında context penceresinin neden 2 turda dolduğunu tahmin etmek yerine ölç. Script:
- Mevcut ignore dosyalarını (`.gitignore`, `.claudeignore`, `.geminiignore`, `.cursorignore`) okur,
- Her dosya ve üst klasör için tahmini token ağırlığını (~4 karakter ≈ 1 token) çıkarır,
- Ignore edilmemiş `dist/`, `build/`, `coverage/` klasörlerini ve repoda unutulmuş `.env` / `*.pem` / `*.key` dosyalarını raporlar.

### Kullanım

```bash
# Bu repoyu tara
npm run audit:context

# Başka bir repoyu JSON formatında tara
node examples/cookbook/scripts/context-audit.mjs /path/to/repo --json
```
