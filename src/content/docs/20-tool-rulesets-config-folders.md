---
title: 20 - Tool Rulesets ve Config Folderlari
description: Claude Code, Codex, Gemini CLI ve Cursor icin proje talimatlari, ruleset dosyalari, ayar klasorleri ve context hijyeni.
---

AI coding tool'larinda ayni fikir farkli dosya/klasorlerle uygulanir: modele her prompt'ta tekrar yazmak yerine proje kurallarini kalici bir yere koyarsin.

Bu sayfanın pratik cevabi:

| Tool | Proje kuralı | Tool ayari / klasor | Not |
| --- | --- | --- | --- |
| Codex | `AGENTS.md` | `~/.codex/config.toml`, `$CODEX_HOME/skills` | Proje icinde ana pattern `AGENTS.md`; `.codex/` proje klasoru ana standart gibi dusunulmemeli. |
| Claude Code | `CLAUDE.md` | `.claude/settings.json`, `.claude/skills/`, `.claude/agents/`, `.claude/commands/` | Memory + settings + hooks + skills + subagents ayrimi net. |
| Gemini CLI | `GEMINI.md` | `.gemini/settings.json`, `.geminiignore` | `context.fileName` ile `AGENTS.md` gibi isimler de okutulabilir. |
| Cursor | `.cursor/rules/*.mdc`, `AGENTS.md` | `.cursor/rules/`, legacy `.cursorrules` | Project Rules yeni ana pattern; `.cursorrules` legacy. |

Ornek dosya seti repo icinde:

```text
examples/rulesets/
  AGENTS.md
  CLAUDE.md
  GEMINI.md
  .cursor/rules/express-api.mdc
  .claude/settings.json
  .gemini/settings.json
  .geminiignore
  docs/
    api-conventions.md
    testing.md
```

## Bu dosyalar neyi cozer?

Sorun:

```text
Her prompt'ta "lint komutu bu, test komutu bu, error helper bu, gereksiz refactor yapma" diye tekrar yaziyorsun.
```

Cozum:

- Kalici proje talimatini dosyaya koy.
- Tool-specific ayarlari kendi klasorune koy.
- Uzun referanslari import/reference dosyalarina bol.
- Prompt'ta sadece mevcut task hedefini yaz.

## Codex: AGENTS.md ve config

Codex tarafinda proje icinde en pratik talimat dosyasi `AGENTS.md`.

Ornek:

```text
AGENTS.md
```

Ne koyulur?

- Build/test/lint komutlari
- Kod stili
- Mimari kurallar
- Degistirilmemesi gereken alanlar
- Final cevap formati
- Verification beklentisi

Ornek:

```markdown
# Project Agent Instructions

## Commands

- Lint: npm run lint --if-present
- Typecheck: npm run typecheck --if-present
- Test: npm test

## Before Final

- List changed files.
- List checks run.
- Mention residual risk.
```

Codex user/global config tarafinda:

```text
~/.codex/config.toml
```

Bu dosya MCP server, sandbox, model ve benzeri user-level ayarlar icin kullanilir. Proje repo'suna genelde `~/.codex/config.toml` koymazsin; bu kullanici makinesindeki ayardir.

Codex skills:

```text
$CODEX_HOME/skills/
```

Bu repo icindeki ornek:

```text
examples/codex-skills/express-api-quality-guard/
```

Codex icin pratik ayrim:

| Ihtiyac | Yer |
| --- | --- |
| Proje genel talimat | `AGENTS.md` |
| Tekrarlanan workflow/prosedur | Skill |
| MCP server config | `~/.codex/config.toml` |
| Kullanici tercihi | User config / memory |

## Claude Code: CLAUDE.md ve .claude/

Claude Code tarafinda memory/talimat dosyasi:

```text
CLAUDE.md
```

Claude Code memory hiyerarsisi:

- Enterprise memory
- User memory: `~/.claude/CLAUDE.md`
- Project memory: `./CLAUDE.md`
- Nested `CLAUDE.md` dosyalari

Claude Code ayar klasoru:

```text
.claude/
  settings.json
  settings.local.json
  skills/
  agents/
  commands/
  hooks/
```

Temel ayrim:

| Dosya/klasor | Ne ise yarar? |
| --- | --- |
| `CLAUDE.md` | Proje memory/talimat. |
| `.claude/settings.json` | Takimla paylasilabilecek settings, permissions, hooks. |
| `.claude/settings.local.json` | Kisisel/yerel ayarlar; commit edilmez. |
| `.claude/skills/` | Proje ozel skill'ler. |
| `.claude/agents/` | Subagent tanimlari. |
| `.claude/commands/` | Slash command dosyalari. |
| `.claude/hooks/` | Hook script'leri. |

Claude settings ornegi:

```json
{
  "permissions": {
    "deny": [
      "Read(./.env)",
      "Read(./secrets/**)"
    ]
  },
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write|MultiEdit",
        "hooks": [
          {
            "type": "command",
            "command": "npm run lint --if-present",
            "timeout": 60
          }
        ]
      }
    ]
  }
}
```

Claude icin pratik ayrim:

| Ihtiyac | Yer |
| --- | --- |
| Proje kurallari | `CLAUDE.md` |
| Kaliteyi zorunlu calistirma | `.claude/settings.json` hooks |
| Tekrarlanan prosedur | `.claude/skills/` |
| Uzman alt agent | `.claude/agents/` |
| Tekrarlanan prompt | `.claude/commands/` |

## Gemini CLI: GEMINI.md ve .gemini/

Gemini CLI context dosyasi:

Gemini CLI, Code Assist, AI Studio ve Gemma ayrimi icin [Gemini ve Gemma Ekosistemi](./21-gemini-gemma-ekosistemi/) sayfasina bak.

```text
GEMINI.md
```

Gemini CLI bu dosyalari hiyerarsik instructional context olarak yukleyebilir. Global dosya:

```text
~/.gemini/GEMINI.md
```

Proje dosyasi:

```text
./GEMINI.md
```

Workspace settings:

```text
.gemini/settings.json
```

Gemini settings ornegi:

```json
{
  "context": {
    "fileName": ["AGENTS.md", "GEMINI.md"],
    "fileFiltering": {
      "respectGitIgnore": true,
      "respectGeminiIgnore": true
    }
  },
  "tools": {
    "truncateToolOutputThreshold": 40000
  }
}
```

Bu ayar ile Gemini CLI sadece `GEMINI.md` degil, `AGENTS.md` de okuyabilir. Bu, repo'da tek ortak instruction dosyasi kullanmak istediginde faydali olabilir.

Ignore dosyasi:

```text
.geminiignore
```

Ornek:

```text
.env
.env.*
secrets/**
dist/**
node_modules/**
```

Gemini CLI `/memory` komutlariyla yuklenen context'i gormeyi ve reload etmeyi destekler.

## Cursor: .cursor/rules ve AGENTS.md

Cursor tarafinda yeni ana pattern:

```text
.cursor/rules/*.mdc
```

Legacy:

```text
.cursorrules
```

Cursor docs'a gore `.cursorrules` hala desteklenir ama Project Rules kullanmak onerilir.

Cursor artik `AGENTS.md` formatini da basit alternatif olarak destekler.

Rule dosya ornegi:

```mdc
---
description: Express API route, validation, error handling, and test conventions
globs:
  - "src/**/*.ts"
  - "tests/**/*.ts"
alwaysApply: false
---

- Keep route handlers thin.
- Validate request params, query, and body at the boundary.
- Preserve existing error response format.
- Add behavior-focused tests.
```

Rule tipleri:

| Tip | Ne zaman uygulanir? |
| --- | --- |
| Always | Her zaman context'e girer. |
| Auto Attached | Glob pattern eslesince girer. |
| Agent Requested | Agent ihtiyac gorurse ister; description gerekir. |
| Manual | Kullanici `@ruleName` ile cagirir. |

Cursor icin pratik ayrim:

| Ihtiyac | Yer |
| --- | --- |
| Repo genel kural | `AGENTS.md` veya always rule |
| Dosya/desen bazli kural | `.cursor/rules/*.mdc` |
| Kisisel tercih | Cursor User Rules |
| Eski projeler | `.cursorrules`, ama migrate et |

## Ortak repo stratejisi

Bir repo birden fazla AI tool ile kullanilacaksa:

```text
AGENTS.md                  # ortak, tool-agnostic proje talimatlari
CLAUDE.md                  # Claude-specific ek talimat veya AGENTS.md'ye referans
GEMINI.md                  # Gemini-specific ek talimat veya AGENTS.md'ye referans
.cursor/rules/*.mdc        # Cursor scoped rules
.claude/settings.json      # Claude hooks/permissions
.gemini/settings.json      # Gemini context/settings
```

Ama hepsini doldurmak zorunda degilsin. Basit baslangic:

```text
AGENTS.md
```

Sonra ihtiyaca gore:

- Claude Code kullanacaksan `CLAUDE.md` ve `.claude/settings.json`
- Cursor kullanacaksan `.cursor/rules/*.mdc`
- Gemini CLI kullanacaksan `GEMINI.md` veya `.gemini/settings.json`

## Tek dosya mi, tool-specific dosyalar mi?

Tek `AGENTS.md` yeterli olur:

- Kurallar genel ise.
- Birden fazla tool ayni talimatlari okuyabiliyorsa.
- Basit repo ise.

Tool-specific dosya gerekir:

- Claude hooks/subagents/skills kullanacaksan.
- Cursor path-scoped rules istiyorsan.
- Gemini context import/ignore/settings kullanacaksan.
- Tool'a ozel komut veya permission ayari varsa.

## Context hijyeni

Ruleset dosyalari context'e girer. Bu yuzden gereksiz uzun yazma.

Iyi ruleset:

- Komutlar
- Mimari pattern
- Degistirilmeyecek alanlar
- Test/verification beklentisi
- Kisa final format

Kotu ruleset:

- Uzun manifesto
- Genel "clean code" laflari
- Eski kararlar
- Tekrarlanan dokuman dump'i
- Secret veya local path

Uzun detay varsa:

```text
docs/api-conventions.md
docs/testing.md
```

gibi dosyalara ayir ve sadece gerektiğinde okut.

## Ne commit edilir, ne edilmez?

Commit edilir:

- `AGENTS.md`
- `CLAUDE.md`
- `GEMINI.md`
- `.cursor/rules/*.mdc`
- `.claude/settings.json` team-shared ise
- `.gemini/settings.json` team-shared ise
- `.geminiignore`

Commit edilmez:

- `.claude/settings.local.json`
- API keys
- personal tokens
- local sandbox URL'leri
- private user preferences
- `~/.codex/config.toml`
- `~/.claude/settings.json`
- `~/.gemini/settings.json`

## Kisa oz

- Codex icin proje talimati: `AGENTS.md`.
- Codex user/global config: `~/.codex/config.toml`.
- Claude Code: `CLAUDE.md` + `.claude/settings.json` + `.claude/skills/agents/commands`.
- Gemini CLI: `GEMINI.md` + `.gemini/settings.json` + `.geminiignore`.
- Cursor: `.cursor/rules/*.mdc`, `AGENTS.md`, legacy `.cursorrules`.
- Tum tool'larda ana fikir ayni: tekrar eden talimati prompt'tan cikar, kurali dosyaya koy, context'i temiz tut.

## Kaynaklar

- Codex config: https://developers.openai.com/codex/config-reference
- Codex AGENTS.md docs: https://github.com/openai/codex/blob/main/docs/agents_md.md
- Claude Code settings: https://docs.claude.com/en/docs/claude-code/settings
- Claude Code memory: https://docs.anthropic.com/en/docs/claude-code/memory
- Claude Code hooks: https://docs.anthropic.com/en/docs/claude-code/hooks
- Gemini CLI settings: https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/settings.md
- Gemini CLI GEMINI.md: https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/gemini-md.md
- Cursor rules: https://docs.cursor.com/context/rules
