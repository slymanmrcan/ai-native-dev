---
title: "01 - Kavram Haritası"
description: "AI-native yazılım geliştirmede model, agent, tool, MCP, skill, hook ve subagent ayrımı."
---

## AI-native yazılım geliştirme nedir?

AI-native geliştirme, AI'yi sadece "kod yazan chatbot" olarak kullanmak değil, yazılım yaşam döngüsünün içine agent, tool, guardrail, context ve otomasyon katmanlariyla yerleştirmektir.

Klasik kullanım:

- Prompt yazarsın.
- Model cevap verir.
- Sen manuel uygularsin.

AI-native kullanım:

- Agent repo ve tool'larla çalışır.
- Context kaynaklari standardize edilir.
- Tekrarlanan işler skill/command/hook olarak paketlenir.
- Riskli islemler izin, test, lint, policy ve review kapilarindan gecer.
- İnsan hedefi, sınırları ve onayı belirler.

## Temel kavramlar

### Model

Dil modelinin kendisi. Claude Sonnet/Opus veya GPT/Codex modelleri gibi. Model akıl yürütür, plan yapar, tool seçimi önerir, kod yazar.

Model tek başına sistem değildir. Başarılı agentik geliştirme su parçaların kombinasyonudur:

- Model
- Prompt/system instruction
- Context
- Tools
- Memory
- Permission sistemi
- Test/verification loop
- Guardrail

### Agent

Agent, modelin hedefe ulaşmak için tool kullanabildiği çalışma biçimidir. Bir agent sadece cevap üretmez; dosya okur, komut çalıştırır, test koşar, browser kullanır, API çağırır ve sonucu tekrar değerlendirir.

İyi agent tasarımı:

- Hedef net.
- Yetkiler sınırlı.
- Context kaynakları temiz.
- Tool'lar iyi adlandırılmış.
- Çıkış kriteri ölçülebilir.
- Gerekirse riskli adımı durdurur, kanıt ve rollback planı ister.

### Tool

Modelin dış dünyada iş yapmasını sağlayan fonksiyon. Örnekler:

- Dosya okuma/yazma
- Terminal komutu çalıştırma
- GitHub issue çekme
- DB sorgulama
- Browser otomasyonu
- Linter/test çalıştırma

Tool tasarımında en önemli şey: dar kapsam, iyi input schema, güvenli hata mesajı, idempotency ve permission.

### MCP

MCP, Model Context Protocol demektir. Farklı AI uygulamalarının aynı dış kaynaklara standart şekilde bağlanmasını sağlar. Bir MCP server; tool, resource ve prompt expose edebilir. Claude Code, Codex, IDE veya başka bir client bu server'a bağlanıp o yetenekleri kullanabilir.

Zihinsel model:

- MCP server: "Ben GitHub/DB/Figma/log sistemiyle nasıl konuşulacağını biliyorum."
- MCP client: "Ben bir agent çalıştırıyorum, bu server'daki tool'ları modele sunuyorum."
- Model: "Bu görev için su tool'u cagirayim."

### Skill

Skill, agent'a belirli bir işi daha iyi yapmayı öğreten paketlenmiş talimat ve kaynak setidir. Genelde bir klasör ve `SKILL.md` dosyasından oluşur. İçindeki script, template ve referans dosyalarıyla agent'a domain bilgisi verir.

Skill ile tool aynı şey değildir:

- Tool iş yapar.
- Skill agent'a nasıl düşüneceğini ve hangi adımları izleyeceğini öğretir.

### Hook

Hook, agent'in yaşam döngüsündeki belirli olaylarda deterministik komut çalıştırma mekanizmasıdır. Claude Code'da dosya editinden önce/sonra, prompt submit edilince, agent durmadan önce gibi noktalarda hook çalışabilir.

Skill "model bunu bilsin" der.
Hook "bu olay olunca şu komut kesin çalışsın" der.

### Subagent

Subagent, belirli bir uzmanlık için ayrı prompt, ayrı context ve sınırlı tool setiyle çalışan alt agent'tir. Örnekler:

- code-reviewer
- test-runner
- debugger
- security-auditor

Subagent kullanımının amacı ana context'i kirletmeden uzman işleri ayrı bir bağlamda çözmek ve yetkileri daraltmaktır.

## Kısa karşılaştırma

| Kavram | Ne işe yarar? | Ne zaman kullanılır? |
| --- | --- | --- |
| MCP | Dış sistemleri standart bağlar | GitHub, DB, Figma, Slack, özel API |
| Tool | Somut aksiyon yapar | "Issue getir", "test kos", "dosya yaz" |
| Skill | Agent'a prosedur öğretir | Tekrarlanan iş akışı, domain standardi |
| Hook | Olaylara deterministik tepki verir | Lint, test, policy, audit, format |
| Subagent | Uzman alt işleri ayırır | Review, debug, test, security |
| Slash command | Tekrarlanan prompt'u paketler | `/review`, `/fix-issue`, `/release-notes` |

Birden fazla agent'in birlikte çalışması için detaylı sayfa: [Multi-Agent ve Orchestration](./16-multi-agent-orchestration/)

## Testte beklenen dusunce

Bu değerlendirme muhtemelen şunları ölçmek ister:

- AI aracinin ne yaptığını ve ne yapmadığını ayırt edebiliyor musun?
- Agent'a sınırsız yetki vermek yerine guardrail koyuyor musun?
- MCP, skill, hook ve subagent'i doğru yerde kullanıyor musun?
- Kod kalitesini sadece modele bırakmayıp test/lint/typecheck ile doğruluyor musun?
- Senaryolarda hız, güvenlik, doğruluk ve rollback dengesini kurabiliyor musun?
