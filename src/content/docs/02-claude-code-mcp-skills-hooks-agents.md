---
title: "02 - Claude Code: MCP, Skills, Hooks, Agents"
description: Claude Code icinde MCP, skills, hooks, subagents ve slash commands kullanimi.
---

Bu sayfa Claude Code odaklidir. Kavramlar diger agent ortamlarina tasinir, ama dosya yollari ve komutlar Claude Code'a gore degisir.

## Claude Code nedir?

Claude Code, terminal icinde calisan agentik kodlama aracidir. Repo icinde gezinir, dosya okur/yazar, shell komutlari calistirir, test eder, plan yapar ve gerekirse tool/MCP entegrasyonlariyla dis sistemlere baglanir.

Onemli nokta: Claude Code bir IDE eklentisinden cok, terminal tabanli bir agent runtime gibi dusunulmelidir.

## CLAUDE.md

`CLAUDE.md`, proje hafizasi ve calisma kurallari icin kullanilir. Tipik icerik:

- Proje nasil build edilir?
- Test komutlari nelerdir?
- Kod stili nedir?
- Degisiklik yaparken dikkat edilecek domain kurallari nelerdir?
- Yasakli veya riskli alanlar nelerdir?

Iyi `CLAUDE.md` kisa, net ve komut odaklidir. Uzun genel tavsiyeler yerine dogrudan repo davranisini anlatir.

## MCP Claude Code'da nasil kullanilir?

Claude Code MCP server'lara baglanabilir. Bu sayede GitHub, Jira, Sentry, DB, Figma gibi kaynaklar Claude'un tool setine eklenir.

Yaygin komutlar:

```bash
claude mcp list
claude mcp get github
claude mcp remove github
```

Claude Code icinde `/mcp` komutu bagli server'lari ve OAuth gerektiren entegrasyonlari yonetmek icin kullanilir.

MCP server scope mantigi:

- `local`: sadece mevcut kullanici ve proje icin.
- `project`: `.mcp.json` ile projeye paylasilir.
- `user`: kullanici genelinde kullanilir.

## MCP tool isimleri

Claude Code hook ve permission tarafinda MCP tool'lari genelde su pattern ile gorunur:

```text
mcp__<server>__<tool>
```

Ornek:

```text
mcp__github__get_issue
mcp__memory__create_entities
mcp__filesystem__read_file
```

Bu isimlendirme hook matcher veya permission tanimlarinda onemlidir.

## Skills

Claude Agent Skills, agent'a belirli bir isi yapma bilgisini paketler. Temel yapi:

```text
my-skill/
  SKILL.md
  scripts/
  references/
  assets/
```

Basit `SKILL.md`:

```markdown
---
name: quality-guard
description: Use when reviewing Express API changes for lint, tests, security, and API contract risks.
---

# Quality Guard

## Instructions

1. Inspect changed files.
2. Run lint and tests.
3. Check API validation and error handling.
4. Report blocking issues first.
```

Skill'in gucu progressive disclosure'dir: agent once skill adini ve aciklamasini gorur, gerekli oldugunda tam `SKILL.md` dosyasini okur, sonra gerekirse referans/script dosyalarina iner.

## Claude Code'da custom skill

Claude Code custom skill'leri dosya sistemi uzerinden kesfeder. Pratik proje yapisi:

```text
.claude/
  skills/
    express-quality-guard/
      SKILL.md
      scripts/
        run-quality-checks.sh
```

Skill ne zaman kullanilir?

- Tekrarlanan is akisi varsa.
- Agent'in hep ayni kontrol listesini izlemesi isteniyorsa.
- Kurumsal/proje bilgisini tek bir yerde paketlemek istiyorsan.

Skill ne zaman kullanilmaz?

- Sadece tek komut calistirmak istiyorsan hook veya slash command daha iyi olabilir.
- Dis API ile aksiyon yapacaksan MCP tool daha dogru olabilir.

## Hooks

Claude Code hooks, belirli olaylarda shell komutu calistirir. Ayar dosyalari:

```text
~/.claude/settings.json
.claude/settings.json
.claude/settings.local.json
```

Basit yapi:

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "$CLAUDE_PROJECT_DIR/.claude/hooks/run-quality.sh",
            "timeout": 60
          }
        ]
      }
    ]
  }
}
```

Yaygin hook event'leri:

- `PreToolUse`: Tool calismadan once.
- `PostToolUse`: Tool basariyla calistiktan sonra.
- `UserPromptSubmit`: Kullanici prompt'u islenmeden once.
- `Stop`: Ana agent durmadan once.
- `SubagentStop`: Alt agent durmadan once.
- `SessionStart`: Session baslarken veya resume olurken.
- `SessionEnd`: Session bitince.

## Hook cikis kodlari

Claude Code hook'lari exit code ve stdout/stderr ile konusur:

- `0`: Basarili.
- `2`: Blocking error. Claude'a veya kullaniciya geri bildirim verilir ve olaya gore bloklar.
- Diger kodlar: Non-blocking hata.

IDE gorevinde kalite kapisi icin en kritik fikir sudur:

- `PostToolUse` ile edit sonrasi lint/test calistir.
- Sorun varsa `exit 2` veya structured JSON ile Claude'a otomatik geri bildirim ver.
- `Stop` hook'u ile kalite gecmeden agent'in durmasini engelle.

## Subagents

Claude Code subagent'lari Markdown dosyalariyla tanimlar:

```text
.claude/agents/
  code-reviewer.md
```

Ornek:

```markdown
---
name: code-reviewer
description: Use proactively after code changes to find correctness, security, and test coverage issues.
tools: Read, Grep, Glob, Bash
---

You are a code reviewer. Inspect changed files, prioritize bugs and missing tests, and report findings with file references.
```

Subagent mantigi:

- Ayri context window.
- Ozel sistem prompt'u.
- Istege bagli sinirli tool listesi.
- Ana agent'a sonuc dondurur.

## Slash commands

Claude Code custom slash command'lari Markdown dosyalaridir:

```text
.claude/commands/
  quality-check.md
```

Ornek:

```markdown
---
description: Run project quality checks and summarize failures
allowed-tools: Bash(npm test:*), Bash(npm run lint:*)
---

Run lint and tests. If anything fails, explain the smallest fix path.
```

Slash command ile skill farki:

- Slash command: Kullanici elle cagirir, prompt template gibi calisir.
- Skill: Agent ilgili gorevde otomatik yukleyebilir.

## Quality guard icin ideal kombinasyon

Express API uzerinde "Skills + Hooks Quality Guard" gorevi icin iyi mimari:

- `Skill`: Agent'a kalite politikasini ve beklenen kontrol listesini ogretir.
- `Hook`: Edit sonrasi veya stop oncesi kontrolu deterministik calistirir.
- `Script`: Lint/test/typecheck/security kontrolunu gercekten calistirir.
- `Subagent`: Istege bagli olarak review veya test failure analizini ayri context'te yapar.
- `MCP`: Gerekiyorsa harici issue, docs, CI veya repo servislerine baglanir.

## Kaynaklar

- Claude Code overview: https://docs.anthropic.com/en/docs/claude-code/overview
- Claude Code MCP: https://docs.anthropic.com/en/docs/claude-code/mcp
- Claude Code hooks: https://docs.anthropic.com/en/docs/claude-code/hooks
- Claude Code subagents: https://docs.anthropic.com/en/docs/claude-code/sub-agents
- Claude Code slash commands: https://docs.anthropic.com/en/docs/claude-code/slash-commands
- Agent Skills: https://docs.claude.com/en/docs/agents-and-tools/agent-skills
