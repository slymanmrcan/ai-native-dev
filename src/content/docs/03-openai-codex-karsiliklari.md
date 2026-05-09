---
title: "03 - OpenAI/Codex Karşılıkları"
description: "Claude Code kavramlarının OpenAI Codex ve GPT tarafındaki pratik karşılıkları."
---

Bu sayfa "Claude'da olan sey bende/GPT-Codex'te nasıl karsilanir?" sorusu icindir.

## Kısa cevap

Bu ortamda da MCP, skills, subagent benzeri delegasyon, browser/computer use ve dosya/terminal tool'lari var. Ama isimler, ayar dosyaları ve hook sistemi Claude Code ile bire bir aynı değil.

Claude Code'a çalışırken `hooks` resmi bir Claude Code ozelligidir. Codex tarafında aynı isimle bire bir "Claude hooks" yoktur; kalite kapisi genelde su şekilde kurulur:

- Repo script'leri: `npm test`, `npm run lint`, `npm run typecheck`
- CI: GitHub Actions gibi deterministik kalite kapisi
- Agent instructions: `AGENTS.md`, skill dosyaları veya sistem talimatlari
- MCP tools: dış sistem ve kaynak entegrasyonlari
- Automations/commands: tekrarlanan workflow'lar

## Esleme tablosu

| Claude Code | OpenAI/Codex tarafında karşılık | Not |
| --- | --- | --- |
| `CLAUDE.md` | `AGENTS.md`, repo talimatlari, sistem/developer instructions | Ikisi de agent'in repo davranışını belirler. |
| MCP server | MCP connector/tool server | MCP modelden bağımsız standarttir. |
| Skill (`SKILL.md`) | Codex skills | Bu ortamda skill sistemi var; `SKILL.md` ve yardimci dosyalar kullanılır. |
| Hook | CI, local scripts, automations, policy checks | Claude Code hook event sistemi bire bir yoksa kaliteyi script/CI ile kurarsin. |
| Subagent | Codex sub-agent/delegation | Bu oturumda worker/explorer gibi alt agent rolleri var. |
| Slash command | Prompt template, command, skill, automation | Platforma göre değişir. |
| Tool permission | Sandbox, approvals, allowed tools | Güvenlik modeli platforma bağlıdır. |

## MCP bende var mi?

Evet, bu ortamda MCP kaynaklari ve MCP tabanli tool'lar kullanilabiliyor. Örnek olarak bu oturumda `mcp__computer_use__...` ve `mcp__node_repl__...` gibi MCP tool namespace'leri gorunuyor. MCP'nin asıl fikri modelden bağımsız olduğu için Claude Code, Codex, ChatGPT Apps SDK veya başka client tarafından kullanılabilir.

## Skill bende var mi?

Evet, bu ortamda skills sistemi var. Hatta bu çalışmada OpenAI dokümanları için `openai-docs` skill talimatini kullandim. Skill mantığı Claude Agent Skills ile çok benzer:

- Skill bir `SKILL.md` ile baslar.
- Ne zaman kullanilacagi `description` alaninda anlatilir.
- Gerekirse script, reference ve template dosyaları olur.
- Agent ihtiyac olunca okur.

## Hook bende var mi?

Claude Code'daki gibi `PreToolUse`, `PostToolUse`, `Stop` event'lerini `.claude/settings.json` icinden tanimlayan bire bir hook sistemi Claude Code'a ozgudur.

OpenAI/Codex tarafında aynı amaç su pratiklerle yapilir:

- Değişikliği agent yapsa bile `npm test`, `npm run lint`, `npm run typecheck` kosmak.
- CI'da zorunlu kalite kapisi tanimlamak.
- Repo talimatlarina "final cevap vermeden önce su komutlari çalıştır" gibi net kurallar koymak.
- Gerekirse yerel script yazip agent'a tek komutla kullandirmak.
- MCP tool veya automation ile dış kalite sistemlerini baglamak.

## OpenAI tarafında tool yaklasimi

OpenAI API ve Codex ekosisteminde tool kavrami genis:

- Function calling / structured tools
- Web search
- File search
- Computer use
- Local shell / apply patch gibi kodlama araclari
- MCP connector'lari

Codex modelleri agentik kodlama için optimize edilir. OpenAI developer docs'ta Codex use case'leri; PR review, frontend uygulama, veri analizi, bug triage, workflow'u skill'e cevirme gibi pratikleri kapsar.

## Claude vs GPT/Codex zihinsel fark

Bu mulakatta "Claude seviyorlar" diye sadece Claude ezberlemek yerine doğru soylenmesi gereken sey su:

> Claude Code'daki isimlendirmeleri biliyorum: MCP, Skills, Hooks, Subagents, Slash commands, CLAUDE.md. Ama bunlari vendor'a bağlı ezber olarak değil, agent mimarisi primitive'leri olarak düşünüyorum. OpenAI/Codex tarafında da aynı amaclari MCP, skills, repo instructions, CI/script kalite kapıları ve tool permission modeliyle kurarim.

Bu cevap iyi durur çünkü:

- Claude terminolojisini bildigini gösterir.
- Vendor bağımsız mimari dusundugunu gösterir.
- Güvenlik ve kaliteyi modele birakmadigini gösterir.

## Kaynaklar

- OpenAI developer docs: https://developers.openai.com/
- OpenAI Codex use cases: https://developers.openai.com/codex/use-cases
- OpenAI models: https://developers.openai.com/api/docs/models
- Anthropic Agent Skills: https://docs.claude.com/en/docs/agents-and-tools/agent-skills
