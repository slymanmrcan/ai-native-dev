---
title: 01 - Kavram Haritasi
description: AI-native yazilim gelistirmede model, agent, tool, MCP, skill, hook ve subagent ayrimi.
---

## AI-native yazilim gelistirme nedir?

AI-native gelistirme, AI'yi sadece "kod yazan chatbot" olarak kullanmak degil, yazilim yasam dongusunun icine agent, tool, guardrail, context ve otomasyon katmanlariyla yerlestirmektir.

Klasik kullanim:

- Prompt yazarsin.
- Model cevap verir.
- Sen manuel uygularsin.

AI-native kullanim:

- Agent repo ve tool'larla calisir.
- Context kaynaklari standardize edilir.
- Tekrarlanan isler skill/command/hook olarak paketlenir.
- Riskli islemler izin, test, lint, policy ve review kapilarindan gecer.
- Insan hedefi, sinirlari ve onayi belirler.

## Temel kavramlar

### Model

Dil modelinin kendisi. Claude Sonnet/Opus veya GPT/Codex modelleri gibi. Model akil yurutur, plan yapar, tool secimi onerir, kod yazar.

Model tek basina sistem degildir. Basarili agentik gelistirme su parcalarin kombinasyonudur:

- Model
- Prompt/system instruction
- Context
- Tools
- Memory
- Permission sistemi
- Test/verification loop
- Guardrail

### Agent

Agent, modelin hedefe ulasmak icin tool kullanabildigi calisma bicimidir. Bir agent sadece cevap uretmez; dosya okur, komut calistirir, test kosar, browser kullanir, API cagirir ve sonucu tekrar degerlendirir.

Iyi agent tasarimi:

- Hedef net.
- Yetkiler sinirli.
- Context kaynaklari temiz.
- Tool'lar iyi adlandirilmis.
- Cikis kriteri olculebilir.
- Gerekirse riskli adimi durdurur, kanit ve rollback plani ister.

### Tool

Modelin dis dunyada is yapmasini saglayan fonksiyon. Ornekler:

- Dosya okuma/yazma
- Terminal komutu calistirma
- GitHub issue cekme
- DB sorgulama
- Browser otomasyonu
- Linter/test calistirma

Tool tasariminda en onemli sey: dar kapsam, iyi input schema, guvenli hata mesaji, idempotency ve permission.

### MCP

MCP, Model Context Protocol demektir. Farkli AI uygulamalarinin ayni dis kaynaklara standart sekilde baglanmasini saglar. Bir MCP server; tool, resource ve prompt expose edebilir. Claude Code, Codex, IDE veya baska bir client bu server'a baglanip o yetenekleri kullanabilir.

Zihinsel model:

- MCP server: "Ben GitHub/DB/Figma/log sistemiyle nasil konusulacagini biliyorum."
- MCP client: "Ben bir agent calistiriyorum, bu server'daki tool'lari modele sunuyorum."
- Model: "Bu gorev icin su tool'u cagirayim."

### Skill

Skill, agent'a belirli bir isi daha iyi yapmayi ogreten paketlenmis talimat ve kaynak setidir. Genelde bir klasor ve `SKILL.md` dosyasindan olusur. Icindeki script, template ve referans dosyalariyla agent'a domain bilgisi verir.

Skill ile tool ayni sey degildir:

- Tool is yapar.
- Skill agent'a nasil dusunecegini ve hangi adimlari izleyecegini ogretir.

### Hook

Hook, agent'in yasam dongusundeki belirli olaylarda deterministik komut calistirma mekanizmasidir. Claude Code'da dosya editinden once/sonra, prompt submit edilince, agent durmadan once gibi noktalarda hook calisabilir.

Skill "model bunu bilsin" der.
Hook "bu olay olunca su komut kesin calissin" der.

### Subagent

Subagent, belirli bir uzmanlik icin ayri prompt, ayri context ve sinirli tool setiyle calisan alt agent'tir. Ornekler:

- code-reviewer
- test-runner
- debugger
- security-auditor

Subagent kullaniminin amaci ana context'i kirletmeden uzman isleri ayri bir baglamda cozmek ve yetkileri daraltmaktir.

## Kisa karsilastirma

| Kavram | Ne ise yarar? | Ne zaman kullanilir? |
| --- | --- | --- |
| MCP | Dis sistemleri standart baglar | GitHub, DB, Figma, Slack, ozel API |
| Tool | Somut aksiyon yapar | "Issue getir", "test kos", "dosya yaz" |
| Skill | Agent'a prosedur ogretir | Tekrarlanan is akisi, domain standardi |
| Hook | Olaylara deterministik tepki verir | Lint, test, policy, audit, format |
| Subagent | Uzman alt isleri ayirir | Review, debug, test, security |
| Slash command | Tekrarlanan prompt'u paketler | `/review`, `/fix-issue`, `/release-notes` |

Birden fazla agent'in birlikte calismasi icin detayli sayfa: [Multi-Agent ve Orchestration](./16-multi-agent-orchestration/)

## Testte beklenen dusunce

Bu degerlendirme muhtemelen sunu olcmek ister:

- AI aracinin ne yaptigini ve ne yapmadigini ayirt edebiliyor musun?
- Agent'a sinirsiz yetki vermek yerine guardrail koyuyor musun?
- MCP, skill, hook ve subagent'i dogru yerde kullaniyor musun?
- Kod kalitesini sadece modele birakmayip test/lint/typecheck ile dogruluyor musun?
- Senaryolarda hiz, guvenlik, dogruluk ve rollback dengesini kurabiliyor musun?
