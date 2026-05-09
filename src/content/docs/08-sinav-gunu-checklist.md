---
title: "08 - Son Tekrar Checklist"
description: "AI-native geliştirme için son tekrar ve pratik uygulama kontrol listesi."
---

Bu sayfa 5 dakikalik son tekrar için. Ayrintiya girmeden kavramlari yerine oturtur.

## Okuma rotasi

- Kavramlari karistiriyorsan önce [Kavram Haritasi](./01-kavram-haritasi/).
- LLM'lerin nasıl çalıştığını bilmiyorsan [LLM Nasıl Çalışır ve Eğitilir?](./09-llm-calisma-egitim/).
- Context sismesini ve maliyeti anlamak istiyorsan [Context Hijyeni](./19-context-hijyeni-maliyet/).
- AI-native developer ne demek diyorsan [AI-Native Developer](./10-ai-native-developer/).
- Prompt nasıl yazilir diyorsan [Prompting](./18-prompting-agent-ai/).
- Multi-agent, orchestration, ReAct diyorsan [Multi-Agent ve Orchestration](./16-multi-agent-orchestration/).
- Hangi model neye uygun diyorsan [Yaygin Modeller ve Model Seçimi](./13-yaygin-modeller-ve-secim/).
- Gemini, Gemma, AI Studio, Vertex, Code Assist diyorsan [Gemini ve Gemma](./21-gemini-gemma-ekosistemi/).
- Codex/Claude ile projeye nasıl baslanir diyorsan [Agent ile Projeye Başlama](./11-agent-ile-projeye-baslama/).
- Mevcut projede AI nasıl kullanılır diyorsan [Devam Eden Projede LLM](./12-devam-eden-projede-llm/).
- `.claude`, `.gemini`, `.cursor`, `AGENTS.md` ne diyorsan [Tool Rulesets](./20-tool-rulesets-config-folders/).
- Hazır MCP/skill nereden bulunur diyorsan [Hazır MCP ve Skills](./14-hazir-mcp-skills-ekosistemi/).
- Skill klasoru nasıl görünür diyorsan [Codex Skill Örneği](./17-codex-skill-ornegi/).
- Claude Code tarafını öğreniyorsan [Claude Code](./02-claude-code-mcp-skills-hooks-agents/).
- Soru-cevap pratiği yapmak istiyorsan [Soru Cevap Pratik Seti](./15-soru-cevap-pratik-seti/).
- Pratik implementasyon istiyorsan [Quality Guard Playbook](./05-quality-guard-playbook/).
- "Bu GPT/Codex'te nasıl?" diyorsan [OpenAI/Codex Karşılıkları](./03-openai-codex-karsiliklari/).

## Akilda kalacak ayrimlar

| Soru gelirse | Kısa cevap |
| --- | --- |
| MCP nedir? | AI client'lari dış tool/resource/prompt kaynaklarina bağlayan standart protokol. |
| Tool nedir? | Modelin dış dunyada aksiyon alabilecegi fonksiyon. |
| Skill nedir? | Agent'a belirli bir işi yapma prosedurunu öğreten paketlenmis talimat ve kaynak seti. |
| Hook nedir? | Belirli agent event'lerinde deterministik komut çalıştırma mekanizmasi. |
| Subagent nedir? | Ayrı context ve özel prompt/tool izinleriyle çalışan uzman alt agent. |
| RAG vs fine-tune | RAG context getirir; fine-tune model davranışını egitimle ayarlar. |
| Prompt vs guardrail | Prompt yonlendirir; guardrail izin, test, policy veya hook ile zorlar. |

## Senaryo düşünme omurgasi

Her senaryoda bu sirayi kullan:

1. Etki alanini netlestiririm.
2. Riskleri ayiririm: veri kaybi, güvenlik, prod etkisi, maliyet, zaman.
3. Agent'a önce read-only analiz yaptiririm.
4. Değişikliği dar kapsamlı isterim.
5. Test/lint/typecheck veya manuel kanıtla doğrularım.
6. Riskli adimda rollback plani koyarim.

Kısa cumle:

```text
AI'nin hizini kullanirim ama kaliteyi deterministik kontrollerle baglarim.
```

## IDE görevi uygulama omurgasi

Express API + Claude Code Skills + Hooks görevinde iyi cevap:

1. Repo script'lerini bul: `npm test`, `npm run lint`, `npm run typecheck`.
2. `.claude/skills/.../SKILL.md` ile kalite politikasini yaz.
3. `.claude/hooks/quality-gate.sh` ile kontrolleri çalıştır.
4. `.claude/settings.json` ile `PostToolUse` ve `Stop` hook'larini bağla.
5. Hata durumunda exit code `2` ile Claude'a bloklayici geri bildirim ver.
6. Sonunda build/test kanıtını ver.

## Mulakatta iyi duran tek paragraf

> MCP ile dış sistemleri standart şekilde agent'a bağlarım. Skill ile agent'a repo veya domain prosedurunu öğretirim. Hook ile kritik kontrolleri modelin insiyatifine bırakmadan deterministik hale getiririm. Subagent'i review, test veya debug gibi uzman ve ayrı context isteyen islerde kullanirim. Kaliteyi prompt'a değil, test/lint/typecheck/CI ve gerekirse hook tabanli kalite kapisina bağlarım.
