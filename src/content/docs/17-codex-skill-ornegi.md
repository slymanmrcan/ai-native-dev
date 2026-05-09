---
title: "17 - Codex Skill Örneği"
description: "Codex için örnek bir skill klasörü, SKILL.md yapısı, agents/openai.yaml, reference ve script kullanımı."
---

Bu sayfa Codex tarafında skill'in pratikte nasıl göründüğünü gösterir. Örnek skill repo içinde:

```text
examples/codex-skills/express-api-quality-guard/
```

Skill'i hangi prompt'la cagiracagini ve diğer modellerde prompt farklarini görmek için [Prompting: Claude, Codex ve Diğer Modeller](./18-prompting-agent-ai/) sayfasına bak.

## Skill nedir?

Codex skill, belirli bir işi daha iyi yapmak için verilen paketlenmis talimat ve yardimci kaynak klasorudur.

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

## Örnek skill: Express API Quality Guard

Bu skill Express API değişikliklerinde Codex'in su davranışı göstermesi için yazildi:

- Ilgili route/service/validation/test dosyalarini incele.
- Mevcut proje pattern'ine uy.
- Gereksiz refactor yapma.
- Test/lint/typecheck çalıştır.
- Finalde kanıt ver.

Ana dosya:

```text
examples/codex-skills/express-api-quality-guard/SKILL.md
```

## SKILL.md

Skill'in en önemli dosyasi `SKILL.md`.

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
| `description` | Codex'in bu skill'i ne zaman kullanacağını anlamasini sağlar. |

`description` çok önemli. Çünkü skill body her zaman yüklenmez; önce sadece metadata görülür.

## agents/openai.yaml

Bu dosya UI ve urun metadata'si için kullanılır. Agent'in asıl talimati değil, arayuz/harness tarafina yardimci bilgidir.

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

Detaylı ama her zaman gerekmeyen bilgiler `references/` altina konur.

```text
references/express-api-checklist.md
```

Bu dosya sadece route behavior, validation, auth veya error handling gibi konulara girince okunur.

Mantık:

- `SKILL.md` kısa ve prosedurel kalir.
- Detaylı checklist context'i gereksiz yere doldurmaz.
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

Gerçek projede bu script skill path'ine veya proje path'ine göre uyarlanabilir.

## Codex'te nasıl cagrilir?

Skill otomatik tetiklenebilir. Manuel cagirmak için prompt'ta skill adini kullan:

```text
Use $express-api-quality-guard to review this Express API change. Keep findings focused on correctness, tests, validation, auth, and error handling.
```

Türkçe:

```text
$express-api-quality-guard skill'ini kullanarak bu Express API degisikligini review et. Sadece correctness, test eksigi, validation, auth ve error handling risklerine odaklan.
```

## Iyi skill nasıl yazilir?

Iyi skill:

- Kısa ve görev odaklidir.
- Genel tavsiye değil, prosedur verir.
- Ne zaman kullanilacagini `description` içinde net anlatir.
- Detayi reference dosyalarina böler.
- Deterministik kontrolleri script'e tasir.
- Final output standardini belirtir.

Kötü skill:

```markdown
---
name: clean-code
description: Use when writing good code.
---

Always write clean, secure, scalable, high-quality code.
```

Bu zayiftir; Codex'e somut iş yaptirmaz.

## Skill mi AGENTS.md mi?

| Durum | Hangisi? |
| --- | --- |
| Tüm repo için genel talimat | `AGENTS.md` |
| Belirli workflow veya domain proseduru | Skill |
| Deterministik komut | Script |
| Dış sistem tool'u | MCP |

Örnek:

- `AGENTS.md`: "Bu projede test komutu `npm test`."
- Skill: "Express API değişikliğinde validation, error format, auth ve tests kontrol edilir."
- Script: "Lint/typecheck/test komutlarini çalıştır."
- MCP: "GitHub issue'yu getir."

## Bu örneği gerçek skill olarak kullanmak

Bu repo içindeki örnek klasoru:

```text
examples/codex-skills/express-api-quality-guard/
```

Gerçek Codex skill dizinine koyacaksan mantık olarak bu klasoru `$CODEX_HOME/skills/` altina tasirsin veya kendi skill dagitim mekanizmana eklersin.

Kurulum yeri ortama göre değişebilir; asıl önemli olan skill klasorunun su yapida olmasidir:

```text
express-api-quality-guard/
  SKILL.md
  agents/openai.yaml
  references/express-api-checklist.md
  scripts/quality-check.sh
```
