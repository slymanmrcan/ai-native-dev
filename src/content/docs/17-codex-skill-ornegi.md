---
title: 17 - Codex Skill Ornegi
description: Codex icin ornek bir skill klasoru, SKILL.md yapisi, agents/openai.yaml, reference ve script kullanimi.
---

Bu sayfa Codex tarafinda skill'in pratikte nasil gorundugunu gosterir. Ornek skill repo icinde:

```text
examples/codex-skills/express-api-quality-guard/
```

Skill'i hangi prompt'la cagiracagini ve diger modellerde prompt farklarini gormek icin [Prompting: Claude, Codex ve Diger Modeller](./18-prompting-agent-ai/) sayfasina bak.

## Skill nedir?

Codex skill, belirli bir isi daha iyi yapmak icin verilen paketlenmis talimat ve yardimci kaynak klasorudur.

Minimum hali:

```text
my-skill/
  SKILL.md
```

Daha kullanisli hali:

```text
my-skill/
  SKILL.md
  agents/
    openai.yaml
  references/
    express-api-checklist.md
  scripts/
    quality-check.sh
```

## Ornek skill: Express API Quality Guard

Bu skill Express API degisikliklerinde Codex'in su davranisi gostermesi icin yazildi:

- Ilgili route/service/validation/test dosyalarini incele.
- Mevcut proje pattern'ine uy.
- Gereksiz refactor yapma.
- Test/lint/typecheck calistir.
- Finalde kanit ver.

Ana dosya:

```text
examples/codex-skills/express-api-quality-guard/SKILL.md
```

## SKILL.md

Skill'in en onemli dosyasi `SKILL.md`.

```markdown
---
name: express-api-quality-guard
description: Use when editing or reviewing an Express API project to preserve route validation, error handling, tests, lint/typecheck checks, and small safe diffs before finalizing changes.
---

# Express API Quality Guard

Use this skill for Express API changes, especially routes, middleware, validation, service logic, and API tests.
```

Frontmatter kritik:

| Alan | Ne ise yarar? |
| --- | --- |
| `name` | Skill'in stabil adi. |
| `description` | Codex'in bu skill'i ne zaman kullanacagini anlamasini saglar. |

`description` cok onemli. Cunku skill body her zaman yuklenmez; once sadece metadata gorulur.

## agents/openai.yaml

Bu dosya UI ve urun metadata'si icin kullanilir. Agent'in asil talimati degil, arayuz/harness tarafina yardimci bilgidir.

```yaml
interface:
  display_name: "Express API Quality Guard"
  short_description: "Review Express API changes with tests and lint"
  brand_color: "#14766F"
  default_prompt: "Use $express-api-quality-guard to review this Express API change and run the relevant quality checks."

policy:
  allow_implicit_invocation: true
```

Burada dikkat:

- `default_prompt` skill adini `$express-api-quality-guard` olarak gecirmeli.
- `allow_implicit_invocation: true` ise Codex uygun task'ta skill'i kendisi kullanabilir.

## references/

Detayli ama her zaman gerekmeyen bilgiler `references/` altina konur.

```text
references/express-api-checklist.md
```

Bu dosya sadece route behavior, validation, auth veya error handling gibi konulara girince okunur.

Mantik:

- `SKILL.md` kisa ve prosedurel kalir.
- Detayli checklist context'i gereksiz yere doldurmaz.
- Codex ihtiyac olunca reference dosyasini okur.

## scripts/

Tekrar eden veya deterministik olmasi gereken kontroller script'e konabilir.

```text
scripts/quality-check.sh
```

Skill body, script'i soyle tarif eder:

```bash
bash examples/codex-skills/express-api-quality-guard/scripts/quality-check.sh
```

Gercek projede bu script skill path'ine veya proje path'ine gore uyarlanabilir.

## Codex'te nasil cagrilir?

Skill otomatik tetiklenebilir. Manuel cagirmak icin prompt'ta skill adini kullan:

```text
Use $express-api-quality-guard to review this Express API change. Keep findings focused on correctness, tests, validation, auth, and error handling.
```

Turkce:

```text
$express-api-quality-guard skill'ini kullanarak bu Express API degisikligini review et. Sadece correctness, test eksigi, validation, auth ve error handling risklerine odaklan.
```

## Iyi skill nasil yazilir?

Iyi skill:

- Kisa ve gorev odaklidir.
- Genel tavsiye degil, prosedur verir.
- Ne zaman kullanilacagini `description` icinde net anlatir.
- Detayi reference dosyalarina boler.
- Deterministik kontrolleri script'e tasir.
- Final output standardini belirtir.

Kotu skill:

```markdown
---
name: clean-code
description: Use when writing good code.
---

Always write clean, secure, scalable, high-quality code.
```

Bu zayiftir; Codex'e somut is yaptirmaz.

## Skill mi AGENTS.md mi?

| Durum | Hangisi? |
| --- | --- |
| Tum repo icin genel talimat | `AGENTS.md` |
| Belirli workflow veya domain proseduru | Skill |
| Deterministik komut | Script |
| Dis sistem tool'u | MCP |

Ornek:

- `AGENTS.md`: "Bu projede test komutu `npm test`."
- Skill: "Express API degisikliginde validation, error format, auth ve tests kontrol edilir."
- Script: "Lint/typecheck/test komutlarini calistir."
- MCP: "GitHub issue'yu getir."

## Bu ornegi gercek skill olarak kullanmak

Bu repo icindeki ornek klasoru:

```text
examples/codex-skills/express-api-quality-guard/
```

Gercek Codex skill dizinine koyacaksan mantik olarak bu klasoru `$CODEX_HOME/skills/` altina tasirsin veya kendi skill dagitim mekanizmana eklersin.

Kurulum yeri ortama gore degisebilir; asil onemli olan skill klasorunun su yapida olmasidir:

```text
express-api-quality-guard/
  SKILL.md
  agents/openai.yaml
  references/express-api-checklist.md
  scripts/quality-check.sh
```
