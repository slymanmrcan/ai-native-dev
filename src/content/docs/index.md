---
title: AI-Native Development Study Guide
description: AI-native yazilim gelistirme degerlendirmesi icin Starlight calisma rehberi.
---

Bu site, AI-native yazilim gelistirmeyi pratik sekilde ogrenmek icin hazirlandi. Hedef sadece terimleri ezberlemek degil; Claude Code, MCP, Skills, Hooks ve agent mimarisini gercek projede nasil kullanacagini anlamak.

## En hizli rota

Hizli ogrenme sirasi:

1. Once [Kavram Haritasi](./01-kavram-haritasi/)
2. LLM'in temel mekanigini anlamak icin [LLM Nasil Calisir ve Egitilir?](./09-llm-calisma-egitim/)
3. Context sismesini ve maliyeti anlamak icin [Context Hijyeni ve Maliyet](./19-context-hijyeni-maliyet/)
4. AI ile gelistirme is akisini anlamak icin [AI-Native Developer](./10-ai-native-developer/)
5. Prompt yazma mantigi icin [Prompting: Claude, Codex ve Diger Modeller](./18-prompting-agent-ai/)
6. Birden fazla agent ve orkestrasyon icin [Multi-Agent ve Orchestration](./16-multi-agent-orchestration/)
7. Hangi model neye uygun anlamak icin [Yaygin Modeller ve Model Secimi](./13-yaygin-modeller-ve-secim/)
8. Google tarafini anlamak icin [Gemini ve Gemma Ekosistemi](./21-gemini-gemma-ekosistemi/)
9. Aracla pratik baslamak icin [Agent ile Projeye Baslama](./11-agent-ile-projeye-baslama/)
10. Yasayan projede AI kullanimi icin [Devam Eden Projede LLM ile Calisma](./12-devam-eden-projede-llm/)
11. Tool ruleset/config dosyalari icin [Tool Rulesets ve Config Folderlari](./20-tool-rulesets-config-folders/)
12. Hazir entegrasyonlar icin [Hazir MCP ve Skills Ekosistemi](./14-hazir-mcp-skills-ekosistemi/)
13. Somut skill ornegi icin [Codex Skill Ornegi](./17-codex-skill-ornegi/)
14. Coktan secmeli icin [Hizli Tekrar](./07-hizli-tekrar-ai-claude-framework/)
15. Claude tarafini anlamak icin [Claude Code](./02-claude-code-mcp-skills-hooks-agents/)
16. "GPT'de bunun karsiligi ne?" icin [OpenAI/Codex Karsiliklari](./03-openai-codex-karsiliklari/)
17. IDE gorevi icin [Quality Guard Playbook](./05-quality-guard-playbook/)
18. Yazili senaryolar icin [Senaryo Cevap Sablonlari](./06-senaryo-cevap-sablonlari/)
19. Gercek soru pratigi icin [Soru Cevap Pratik Seti](./15-soru-cevap-pratik-seti/)
20. Son tekrar icin [Sinav Gunu Checklist](./08-sinav-gunu-checklist/)

## Neye odaklan?

Bu konulari ogrenirken asil sinyal su:

- AI aracini sadece kod yazdirma araci gibi degil, agent runtime gibi dusunuyor musun?
- MCP, skill, hook ve subagent'i dogru yerde ayirabiliyor musun?
- Kaliteyi "model iyi yapsin" diye sansa birakmak yerine test, lint, typecheck, hook ve CI ile zorluyor musun?
- Riskli islerde yetki, rollback ve audit dusunuyor musun?
- Claude terminolojisini biliyor ama vendor'a kilitlenmeden mimari konusabiliyor musun?

## Tek cumlelik ana fikir

> AI-native gelistirme, modele kod yazdirmak degil; modeli context, tool, skill, hook, izin ve deterministik kalite kontrolleriyle guvenilir bir yazilim is akisina yerlestirmektir.

## Kaynaklar

Ana kaynaklar resmi dokumanlardir:

- Anthropic Claude Code overview: https://docs.anthropic.com/en/docs/claude-code/overview
- Anthropic Claude Code MCP: https://docs.anthropic.com/en/docs/claude-code/mcp
- Anthropic Claude Code hooks: https://docs.anthropic.com/en/docs/claude-code/hooks
- Anthropic Claude Code subagents: https://docs.anthropic.com/en/docs/claude-code/sub-agents
- Anthropic Agent Skills: https://docs.claude.com/en/docs/agents-and-tools/agent-skills
- Anthropic Claude models: https://docs.anthropic.com/en/docs/about-claude/models/overview
- MCP official SDK docs: https://modelcontextprotocol.io/docs/sdk
- OpenAI developer docs: https://developers.openai.com/
- OpenAI Codex use cases: https://developers.openai.com/codex/use-cases
