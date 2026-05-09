# AI-Native Boilerplate

Bu klasör, yeni bir repo içinde AI-native çalışma düzenini hızlı başlatmak için kopyalanabilir örnektir.

Amaç framework kurmak değil; agent talimatı, context sınırı, eval, CI ve review standardını ilk günden koymaktır.

## Kopyala

```bash
cp -R examples/ai-native-boilerplate/. /path/to/your/repo/
```

## İçerik

```text
AGENTS.md
.claude/
  settings.json
  agents/
    code-reviewer.md
.cursor/
  rules/
    api.mdc
    testing.mdc
.github/
  workflows/
    quality-gate.yml
evals/
  golden-set.json
scripts/
  redact-llm-input.ts
  run-evals.ts
```

## İlk kullanım

1. `AGENTS.md` içindeki komutları kendi reponga göre değiştir.
2. `.cursor/rules/` dosyalarındaki path pattern'lerini gerçek klasörlere göre ayarla.
3. `evals/golden-set.json` içine kendi ürününden 10-20 gerçek case ekle.
4. `.github/workflows/quality-gate.yml` içinde typecheck/test/build komutlarını netleştir.
5. Mevcut `package.json` varsa örnek `package.json` içindeki `eval` script'ini kendi dosyana merge et.
6. Agent'a ilk prompt'u read-only ver:

```text
Bu repo için sadece read-only analiz yap. AGENTS.md kurallarını oku. Test/build komutlarını ve riskli dosya alanlarını raporla. Dosya değiştirme.
```

## Beklenen standart

Agent finalde şunları yazmalı:

- Değişen dosyalar.
- Çalıştırılan komutlar.
- Test/build/eval sonucu.
- Kalan riskler.
- Review edilmesi gereken noktalar.
