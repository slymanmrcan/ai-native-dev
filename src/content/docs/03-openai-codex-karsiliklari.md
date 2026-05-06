---
title: 03 - OpenAI/Codex Karsiliklari
description: Claude Code kavramlarinin OpenAI Codex ve GPT tarafindaki pratik karsiliklari.
---

Bu sayfa "Claude'da olan sey bende/GPT-Codex'te nasil karsilanir?" sorusu icindir.

## Kisa cevap

Bu ortamda da MCP, skills, subagent benzeri delegasyon, browser/computer use ve dosya/terminal tool'lari var. Ama isimler, ayar dosyalari ve hook sistemi Claude Code ile bire bir ayni degil.

Claude Code'a calisirken `hooks` resmi bir Claude Code ozelligidir. Codex tarafinda ayni isimle bire bir "Claude hooks" yoktur; kalite kapisi genelde su sekilde kurulur:

- Repo script'leri: `npm test`, `npm run lint`, `npm run typecheck`
- CI: GitHub Actions gibi deterministik kalite kapisi
- Agent instructions: `AGENTS.md`, skill dosyalari veya sistem talimatlari
- MCP tools: dis sistem ve kaynak entegrasyonlari
- Automations/commands: tekrarlanan workflow'lar

## Esleme tablosu

| Claude Code | OpenAI/Codex tarafinda karsilik | Not |
| --- | --- | --- |
| `CLAUDE.md` | `AGENTS.md`, repo talimatlari, sistem/developer instructions | Ikisi de agent'in repo davranisini belirler. |
| MCP server | MCP connector/tool server | MCP modelden bagimsiz standarttir. |
| Skill (`SKILL.md`) | Codex skills | Bu ortamda skill sistemi var; `SKILL.md` ve yardimci dosyalar kullanilir. |
| Hook | CI, local scripts, automations, policy checks | Claude Code hook event sistemi bire bir yoksa kaliteyi script/CI ile kurarsin. |
| Subagent | Codex sub-agent/delegation | Bu oturumda worker/explorer gibi alt agent rolleri var. |
| Slash command | Prompt template, command, skill, automation | Platforma gore degisir. |
| Tool permission | Sandbox, approvals, allowed tools | Guvenlik modeli platforma baglidir. |

## MCP bende var mi?

Evet, bu ortamda MCP kaynaklari ve MCP tabanli tool'lar kullanilabiliyor. Ornek olarak bu oturumda `mcp__computer_use__...` ve `mcp__node_repl__...` gibi MCP tool namespace'leri gorunuyor. MCP'nin asil fikri modelden bagimsiz oldugu icin Claude Code, Codex, ChatGPT Apps SDK veya baska client tarafindan kullanilabilir.

## Skill bende var mi?

Evet, bu ortamda skills sistemi var. Hatta bu calismada OpenAI dokumanlari icin `openai-docs` skill talimatini kullandim. Skill mantigi Claude Agent Skills ile cok benzer:

- Skill bir `SKILL.md` ile baslar.
- Ne zaman kullanilacagi `description` alaninda anlatilir.
- Gerekirse script, reference ve template dosyalari olur.
- Agent ihtiyac olunca okur.

## Hook bende var mi?

Claude Code'daki gibi `PreToolUse`, `PostToolUse`, `Stop` event'lerini `.claude/settings.json` icinden tanimlayan bire bir hook sistemi Claude Code'a ozgudur.

OpenAI/Codex tarafinda ayni amac su pratiklerle yapilir:

- Degisikligi agent yapsa bile `npm test`, `npm run lint`, `npm run typecheck` kosmak.
- CI'da zorunlu kalite kapisi tanimlamak.
- Repo talimatlarina "final cevap vermeden once su komutlari calistir" gibi net kurallar koymak.
- Gerekirse yerel script yazip agent'a tek komutla kullandirmak.
- MCP tool veya automation ile dis kalite sistemlerini baglamak.

## OpenAI tarafinda tool yaklasimi

OpenAI API ve Codex ekosisteminde tool kavrami genis:

- Function calling / structured tools
- Web search
- File search
- Computer use
- Local shell / apply patch gibi kodlama araclari
- MCP connector'lari

Codex modelleri agentik kodlama icin optimize edilir. OpenAI developer docs'ta Codex use case'leri; PR review, frontend uygulama, veri analizi, bug triage, workflow'u skill'e cevirme gibi pratikleri kapsar.

## Claude vs GPT/Codex zihinsel fark

Bu mulakatta "Claude seviyorlar" diye sadece Claude ezberlemek yerine dogru soylenmesi gereken sey su:

> Claude Code'daki isimlendirmeleri biliyorum: MCP, Skills, Hooks, Subagents, Slash commands, CLAUDE.md. Ama bunlari vendor'a bagli ezber olarak degil, agent mimarisi primitive'leri olarak dusunuyorum. OpenAI/Codex tarafinda da ayni amaclari MCP, skills, repo instructions, CI/script kalite kapilari ve tool permission modeliyle kurarim.

Bu cevap iyi durur cunku:

- Claude terminolojisini bildigini gosterir.
- Vendor bagimsiz mimari dusundugunu gosterir.
- Guvenlik ve kaliteyi modele birakmadigini gosterir.

## Kaynaklar

- OpenAI developer docs: https://developers.openai.com/
- OpenAI Codex use cases: https://developers.openai.com/codex/use-cases
- OpenAI models: https://developers.openai.com/api/docs/models
- Anthropic Agent Skills: https://docs.claude.com/en/docs/agents-and-tools/agent-skills
