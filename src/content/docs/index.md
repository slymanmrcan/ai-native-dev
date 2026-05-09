---
title: "AI-Native Development Study Guide"
description: "AI-native yazılım geliştirme değerlendirmesi için Starlight çalışma rehberi."
---

Bu site, AI-native yazılım geliştirmeyi pratik şekilde öğrenmek için hazırlandı. Hedef sadece terimleri ezberlemek değil; Claude Code, MCP, Skills, Hooks ve agent mimarisini gerçek projede nasıl kullanacağını anlamak.

## En hızlı rota

Hızlı öğrenme sırası:

1. Önce [Kavram Haritasi](./01-kavram-haritasi/)
2. LLM'in temel mekaniğini anlamak için [LLM Nasıl Çalışır ve Eğitilir?](./09-llm-calisma-egitim/)
3. Context sismesini ve maliyeti anlamak için [Context Hijyeni ve Maliyet](./19-context-hijyeni-maliyet/)
4. AI ile geliştirme iş akışını anlamak için [AI-Native Developer](./10-ai-native-developer/)
5. Prompt yazma mantığı için [Prompting: Claude, Codex ve Diğer Modeller](./18-prompting-agent-ai/)
6. Birden fazla agent ve orkestrasyon için [Multi-Agent ve Orchestration](./16-multi-agent-orchestration/)
7. Framework ezberine düşmeden seçim yapmak için [Framework Haritası](./35-framework-haritasi/)
8. Hangi model neye uygun anlamak için [Yaygin Modeller ve Model Seçimi](./13-yaygin-modeller-ve-secim/)
9. Google tarafını anlamak için [Gemini ve Gemma Ekosistemi](./21-gemini-gemma-ekosistemi/)
10. Araçla pratik başlamak için [Agent ile Projeye Başlama](./11-agent-ile-projeye-baslama/)
11. Yaşayan projede AI kullanımı için [Devam Eden Projede LLM ile Çalışma](./12-devam-eden-projede-llm/)
12. Tool ruleset/config dosyaları için [Tool Rulesets ve Config Folderlari](./20-tool-rulesets-config-folders/)
13. Kopyala-çalıştır başlangıç için `examples/ai-native-boilerplate/`
14. Hazır entegrasyonlar için [Hazır MCP ve Skills Ekosistemi](./14-hazir-mcp-skills-ekosistemi/)
15. Kendi MCP server'ını host etmek için [MCP Server Host Etme](./22-mcp-server-hosting/)
16. Terminal agent araçlarını karşılaştırmak için [Terminal Agent Araçları](./23-terminal-agent-araclari/)
17. IDE-first araçları karşılaştırmak için [IDE-First Araçlar](./24-ide-first-araclari/)
18. Local terminal araçlarını detaylandırmak için [Local Terminal Araçları](./25-local-terminal-araclari/)
19. Cloud-first terminal akışları için [Cloud-First Terminal Akışları](./26-cloud-first-terminal-araclari/)
20. Vendor IDE araçları için [Vendor IDE Araçları](./27-vendor-ide-araclari/)
21. Plugin tabanlı IDE araçları için [Plugin Tabanlı IDE Araçları](./28-plugin-tabanli-ide-araclari/)
22. Somut skill örneği için [Codex Skill Örneği](./17-codex-skill-ornegi/)
23. Çoktan seçmeli için [Hızlı Tekrar](./07-hizli-tekrar-ai-claude-framework/)
24. Claude tarafını anlamak için [Claude Code](./02-claude-code-mcp-skills-hooks-agents/)
25. "GPT'de bunun karşılığı ne?" için [OpenAI/Codex Karşılıkları](./03-openai-codex-karsiliklari/)
26. IDE görevi için [Quality Guard Playbook](./05-quality-guard-playbook/)
27. Eval ve test pipeline için [LLM Eval & Testing Pipeline](./29-llm-eval-testing/)
28. LLM güvenliği için [LLM Güvenliği & OWASP Top 10](./30-llm-guvenlik-owasp/)
29. Production Guardrails için [Production Guardrails](./31-production-guardrails/)
30. Observability ve tracing için [Observability & Tracing](./32-observability-tracing/)
31. CI/CD ve Git entegrasyonu için [CI/CD & Git Entegrasyonu](./33-ci-cd-git-entegrasyonu/)
32. Model routing ve cost optimization için [Model Routing & Cost Optimization](./34-model-routing-cost-optimization/)
33. Yazılı senaryolar için [Senaryo Cevap Şablonları](./06-senaryo-cevap-sablonlari/)
34. Gerçek soru pratiği için [Soru Cevap Pratik Seti](./15-soru-cevap-pratik-seti/)
35. Süreli prova için [Mülakat Simülasyonu](./36-mulakat-simulasyonu/)
36. Son tekrar için [Sinav Günü Checklist](./08-sinav-gunu-checklist/)

## Neye odaklan?

Bu konuları öğrenirken asıl sinyal şu:

- AI aracini sadece kod yazdırma aracı gibi değil, agent runtime gibi düşünüyor musun?
- MCP, skill, hook ve subagent'i doğru yerde ayırabiliyor musun?
- Kaliteyi "model iyi yapsin" diye şansa bırakmak yerine test, lint, typecheck, hook ve CI ile zorluyor musun?
- Riskli islerde yetki, rollback ve audit düşünüyor musun?
- Claude terminolojisini biliyor ama vendor'a kilitlenmeden mimari konusabiliyor musun?

## Tek cumlelik ana fikir

> AI-native geliştirme, modele kod yazdırmak değil; modeli context, tool, skill, hook, izin ve deterministik kalite kontrolleriyle güvenilir bir yazılım iş akışına yerleştirmektir.

## Kopyala-çalıştır başlangıç

Yeni repo için hazır başlangıç klasörü:

```text
examples/ai-native-boilerplate/
```

İçinde `AGENTS.md`, `.claude/`, `.cursor/rules/`, `.github/workflows/`, `evals/` ve `scripts/` hazır gelir. Önce bunu kopyala, sonra komutları ve eval case'lerini kendi repoya göre daralt.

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
