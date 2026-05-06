---
title: 08 - Son Tekrar Checklist
description: AI-native gelistirme icin son tekrar ve pratik uygulama kontrol listesi.
---

Bu sayfa 5 dakikalik son tekrar icin. Ayrintiya girmeden kavramlari yerine oturtur.

## Okuma rotasi

- Kavramlari karistiriyorsan once [Kavram Haritasi](./01-kavram-haritasi/).
- LLM'lerin nasil calistigini bilmiyorsan [LLM Nasil Calisir ve Egitilir?](./09-llm-calisma-egitim/).
- Context sismesini ve maliyeti anlamak istiyorsan [Context Hijyeni](./19-context-hijyeni-maliyet/).
- AI-native developer ne demek diyorsan [AI-Native Developer](./10-ai-native-developer/).
- Prompt nasil yazilir diyorsan [Prompting](./18-prompting-agent-ai/).
- Multi-agent, orchestration, ReAct diyorsan [Multi-Agent ve Orchestration](./16-multi-agent-orchestration/).
- Hangi model neye uygun diyorsan [Yaygin Modeller ve Model Secimi](./13-yaygin-modeller-ve-secim/).
- Gemini, Gemma, AI Studio, Vertex, Code Assist diyorsan [Gemini ve Gemma](./21-gemini-gemma-ekosistemi/).
- Codex/Claude ile projeye nasil baslanir diyorsan [Agent ile Projeye Baslama](./11-agent-ile-projeye-baslama/).
- Mevcut projede AI nasil kullanilir diyorsan [Devam Eden Projede LLM](./12-devam-eden-projede-llm/).
- `.claude`, `.gemini`, `.cursor`, `AGENTS.md` ne diyorsan [Tool Rulesets](./20-tool-rulesets-config-folders/).
- Hazir MCP/skill nereden bulunur diyorsan [Hazir MCP ve Skills](./14-hazir-mcp-skills-ekosistemi/).
- Skill klasoru nasil gorunur diyorsan [Codex Skill Ornegi](./17-codex-skill-ornegi/).
- Claude Code tarafini ogreniyorsan [Claude Code](./02-claude-code-mcp-skills-hooks-agents/).
- Soru-cevap pratigi yapmak istiyorsan [Soru Cevap Pratik Seti](./15-soru-cevap-pratik-seti/).
- Pratik implementasyon istiyorsan [Quality Guard Playbook](./05-quality-guard-playbook/).
- "Bu GPT/Codex'te nasil?" diyorsan [OpenAI/Codex Karsiliklari](./03-openai-codex-karsiliklari/).

## Akilda kalacak ayrimlar

| Soru gelirse | Kisa cevap |
| --- | --- |
| MCP nedir? | AI client'lari dis tool/resource/prompt kaynaklarina baglayan standart protokol. |
| Tool nedir? | Modelin dis dunyada aksiyon alabilecegi fonksiyon. |
| Skill nedir? | Agent'a belirli bir isi yapma prosedurunu ogreten paketlenmis talimat ve kaynak seti. |
| Hook nedir? | Belirli agent event'lerinde deterministik komut calistirma mekanizmasi. |
| Subagent nedir? | Ayri context ve ozel prompt/tool izinleriyle calisan uzman alt agent. |
| RAG vs fine-tune | RAG context getirir; fine-tune model davranisini egitimle ayarlar. |
| Prompt vs guardrail | Prompt yonlendirir; guardrail izin, test, policy veya hook ile zorlar. |

## Senaryo dusunme omurgasi

Her senaryoda bu sirayi kullan:

1. Etki alanini netlestiririm.
2. Riskleri ayiririm: veri kaybi, guvenlik, prod etkisi, maliyet, zaman.
3. Agent'a once read-only analiz yaptiririm.
4. Degisikligi dar kapsamli isterim.
5. Test/lint/typecheck veya manuel kanitla dogrularim.
6. Riskli adimda rollback plani koyarim.

Kisa cumle:

```text
AI'nin hizini kullanirim ama kaliteyi deterministik kontrollerle baglarim.
```

## IDE gorevi uygulama omurgasi

Express API + Claude Code Skills + Hooks gorevinde iyi cevap:

1. Repo script'lerini bul: `npm test`, `npm run lint`, `npm run typecheck`.
2. `.claude/skills/.../SKILL.md` ile kalite politikasini yaz.
3. `.claude/hooks/quality-gate.sh` ile kontrolleri calistir.
4. `.claude/settings.json` ile `PostToolUse` ve `Stop` hook'larini bagla.
5. Hata durumunda exit code `2` ile Claude'a bloklayici geri bildirim ver.
6. Sonunda build/test kanitini ver.

## Mulakatta iyi duran tek paragraf

> MCP ile dis sistemleri standart sekilde agent'a baglarim. Skill ile agent'a repo veya domain prosedurunu ogretirim. Hook ile kritik kontrolleri modelin insiyatifine birakmadan deterministik hale getiririm. Subagent'i review, test veya debug gibi uzman ve ayri context isteyen islerde kullanirim. Kaliteyi prompt'a degil, test/lint/typecheck/CI ve gerekirse hook tabanli kalite kapisina baglarim.
