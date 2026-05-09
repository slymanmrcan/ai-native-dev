---
title: "02 - Claude Code: MCP, Skills, Hooks, Agents"
description: "Claude Code içinde MCP, skills, hooks, subagents ve slash commands kullanımı."
---

Bu sayfa Claude Code odaklidir. Kavramlar diğer agent ortamlarina tasinir, ama dosya yollari ve komutlar Claude Code'a göre değişir.

## Claude Code nedir?

Claude Code, terminal içinde çalışan agentik kodlama aracidir. Repo içinde gezinir, dosya okur/yazar, shell komutlari çalıştırır, test eder, plan yapar ve gerekirse tool/MCP entegrasyonlariyla dış sistemlere bağlanır.

Önemli nokta: Claude Code bir IDE eklentisinden çok, terminal tabanli bir agent runtime gibi düşünülmelidir.

## CLAUDE.md

`CLAUDE.md`, proje hafizasi ve çalışma kuralları için kullanılır. Tipik içerik:

- Proje nasıl build edilir?
- Test komutlari nelerdir?
- Kod stili nedir?
- Değişiklik yaparken dikkat edilecek domain kuralları nelerdir?
- Yasakli veya riskli alanlar nelerdir?

Iyi `CLAUDE.md` kısa, net ve komut odaklidir. Uzun genel tavsiyeler yerine doğrudan repo davranışını anlatir.

## MCP Claude Code'da nasıl kullanılır?

Claude Code MCP server'lara bağlanabilir. Bu sayede GitHub, Jira, Sentry, DB, Figma gibi kaynaklar Claude'un tool setine eklenir.

Yaygin komutlar:

```bash
claude mcp list
claude mcp get github
claude mcp remove github
```

Claude Code içinde `/mcp` komutu bağlı server'lari ve OAuth gerektiren entegrasyonlari yönetmek için kullanılır.

MCP server scope mantığı:

- `local`: sadece mevcut kullanıcı ve proje için.
- `project`: `.mcp.json` ile projeye paylasilir.
- `user`: kullanıcı genelinde kullanılır.

## MCP tool isimleri

Claude Code hook ve permission tarafında MCP tool'lari genelde su pattern ile görünür:

```text
mcp__<server>__<tool>
```

Örnek:

```text
mcp__github__get_issue
mcp__memory__create_entities
mcp__filesystem__read_file
```

Bu isimlendirme hook matcher veya permission tanimlarinda önemlidir.

## Skills

Claude Agent Skills, agent'a belirli bir işi yapma bilgisini paketler. Temel yapı:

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

Skill'in gucu progressive disclosure'dir: agent önce skill adini ve açıklamasını görür, gerekli oldugunda tam `SKILL.md` dosyasini okur, sonra gerekirse referans/script dosyalarina iner.

## Claude Code'da custom skill

Claude Code custom skill'leri dosya sistemi üzerinden kesfeder. Pratik proje yapısı:

```text
.claude/
  skills/
    express-quality-guard/
      SKILL.md
      scripts/
        run-quality-checks.sh
```

Skill ne zaman kullanılır?

- Tekrarlanan iş akışı varsa.
- Agent'in hep aynı kontrol listesini izlemesi isteniyorsa.
- Kurumsal/proje bilgisini tek bir yerde paketlemek istiyorsan.

Skill ne zaman kullanılmaz?

- Sadece tek komut çalıştırmak istiyorsan hook veya slash command daha iyi olabilir.
- Dış API ile aksiyon yapacaksan MCP tool daha doğru olabilir.

## Hooks

Claude Code hooks, belirli olaylarda shell komutu çalıştırır. Ayar dosyaları:

```text
~/.claude/settings.json
.claude/settings.json
.claude/settings.local.json
```

Basit yapı:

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

- `PreToolUse`: Tool çalışmadan önce.
- `PostToolUse`: Tool basariyla calistiktan sonra.
- `UserPromptSubmit`: Kullanıcı prompt'u islenmeden önce.
- `Stop`: Ana agent durmadan önce.
- `SubagentStop`: Alt agent durmadan önce.
- `SessionStart`: Session başlarken veya resume olurken.
- `SessionEnd`: Session bitince.

## Hook çıkış kodlari

Claude Code hook'lari exit code ve stdout/stderr ile konusur:

- `0`: Başarılı.
- `2`: Blocking error. Claude'a veya kullanıcıya geri bildirim verilir ve olaya göre bloklar.
- Diğer kodlar: Non-blocking hata.

IDE görevinde kalite kapisi için en kritik fikir sudur:

- `PostToolUse` ile edit sonrasi lint/test çalıştır.
- Sorun varsa `exit 2` veya structured JSON ile Claude'a otomatik geri bildirim ver.
- `Stop` hook'u ile kalite gecmeden agent'in durmasini engelle.

## Subagents

Claude Code subagent'lari Markdown dosyalariyla tanımlar:

```text
.claude/agents/
  code-reviewer.md
```

Örnek:

```markdown
---
name: code-reviewer
description: Use proactively after code changes to find correctness, security, and test coverage issues.
tools: Read, Grep, Glob, Bash
---

You are a code reviewer. Inspect changed files, prioritize bugs and missing tests, and report findings with file references.
```

Subagent mantığı:

- Ayrı context window.
- Özel sistem prompt'u.
- Istege bağlı sinirli tool listesi.
- Ana agent'a sonuc dondurur.

## Slash commands

Claude Code custom slash command'lari Markdown dosyalaridir:

```text
.claude/commands/
  quality-check.md
```

Örnek:

```markdown
---
description: Run project quality checks and summarize failures
allowed-tools: Bash(npm test:*), Bash(npm run lint:*)
---

Run lint and tests. If anything fails, explain the smallest fix path.
```

Slash command ile skill farkı:

- Slash command: Kullanıcı elle çağırır, prompt template gibi çalışır.
- Skill: Agent ilgili görevde otomatik yukleyebilir.

## Quality guard için ideal kombinasyon

Express API üzerinde "Skills + Hooks Quality Guard" görevi için iyi mimari:

- `Skill`: Agent'a kalite politikasini ve beklenen kontrol listesini öğretir.
- `Hook`: Edit sonrasi veya stop öncesi kontrolü deterministik çalıştırır.
- `Script`: Lint/test/typecheck/security kontrolunu gerçekten çalıştırır.
- `Subagent`: Istege bağlı olarak review veya test failure analizini ayrı context'te yapar.
- `MCP`: Gerekiyorsa harici issue, docs, CI veya repo servislerine bağlanır.

## Kaynaklar

- Claude Code overview: https://docs.anthropic.com/en/docs/claude-code/overview
- Claude Code MCP: https://docs.anthropic.com/en/docs/claude-code/mcp
- Claude Code hooks: https://docs.anthropic.com/en/docs/claude-code/hooks
- Claude Code subagents: https://docs.anthropic.com/en/docs/claude-code/sub-agents
- Claude Code slash commands: https://docs.anthropic.com/en/docs/claude-code/slash-commands
- Agent Skills: https://docs.claude.com/en/docs/agents-and-tools/agent-skills
