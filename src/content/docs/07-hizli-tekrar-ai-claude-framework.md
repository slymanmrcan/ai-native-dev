---
title: "07 - Hizli Tekrar: AI, Claude Modelleri, Framework Bilgisi"
description: Coktan secmeli test oncesi AI temelleri, Claude modelleri ve framework bilgisi tekrari.
---

Bu sayfa coktan secmeli test oncesi hizli kavram tekrari icindir.

## AI temelleri

Detayli mekanik icin once [LLM Nasil Calisir ve Egitilir?](./09-llm-calisma-egitim/) sayfasini oku. Burasi sadece hizli tekrar.

### LLM

Large Language Model, token dizileri uzerinden sonraki token'i tahmin ederek dil, kod ve akil yurutme davranisi ureten model ailesidir. LLM "gercegi bilen veritabani" degildir; context, egitim verisi, tool sonucu ve prompt'a gore cevap uretir.

### Token

Modelin metni isledigi parcalar. Maliyet, context window ve output limiti token uzerinden dusunulur. Uzun repo, uzun log ve buyuk dokumanlar context butcesini tuketir.

### Context window

Modelin ayni istekte gorebildigi toplam token alanidir. Uzun context daha cok bilgi tasir ama:

- Daha pahali olabilir.
- Alakasiz bilgi dikkat dagitir.
- "Needle in haystack" sorunlari olabilir.
- Iyi context secimi uzun context'ten daha onemlidir.

### Prompt engineering

Modele hedef, baglam, kisit, cikti formati ve karar kriteri verme isidir. Agentik gelistirmede iyi prompt:

- Basarili cikis kriterini soyler.
- Yetki sinirlarini soyler.
- Kanit ister: test sonucu, diff, dosya referansi.
- Gereksiz genis is istemez.

### RAG

Retrieval-Augmented Generation. Model cevabi uretmeden once dis kaynaklardan ilgili context getirilir. RAG, modelin egitim verisini guncellemez; sadece istege ek bilgi koyar.

### Fine-tuning

Model agirliklarini belirli veriyle ayarlama yaklasimi. Agentik yazilim gelistirmede cogunlukla ilk tercih fine-tuning degildir; once prompt, tool, RAG, skill, eval ve workflow tasarimi denenir.

### Function calling / tool use

Modelin structured input ile dis fonksiyonlari cagirabilmesidir. Tool call icin kritik sey schema ve permission'dir. Model tool'u secse bile sistem tool'u calistirmadan once izin ve guvenlik kontrolu uygulayabilir.

### Structured output

Modelden JSON gibi belirli schema'ya uyan cikti istemektir. Agent workflow'larinda ara kararlar, test sonuclari, hata ozetleri ve tool input'lari icin kullanilir.

### Eval

AI sisteminin performansini olcmek icin test seti ve kriterler. AI-native ekiplerde "prompt iyi mi?" sorusu hissiyatla degil eval ile yanitlanir.

## Claude model ailesi

OpenAI, Claude, Gemini, Mistral, Cohere, DeepSeek ve Llama tarafini daha genis karsilastirmak icin [Yaygin Modeller ve Model Secimi](./13-yaygin-modeller-ve-secim/) sayfasina bak.

Claude model isimleri zamanla degisebilir; resmi dokumanda model secimi genel olarak kapasite, hiz ve maliyet dengesiyle anlatilir.

Genel mantik:

- `Opus`: En yuksek akil yurutme ve karmasik isler; daha pahali/yavas olabilir.
- `Sonnet`: Kodlama ve agentik islerde guclu denge; cogunlukla varsayilan pratik secim.
- `Haiku`: Hizli ve ucuz; basit, yuksek hacimli isler.

Claude modellerinde dikkat edilecek kavramlar:

- Snapshot model ID: Uretimde stabil davranis icin spesifik tarihli model kullanmak daha guvenlidir.
- Alias: Gelistirmede pratik ama zamanla yeni snapshot'a kayabilir.
- Context window: Claude ailesinde uzun context onemli avantajlardan biridir.
- Extended thinking: Bazi modellerde daha derin akil yurutme modu.
- Vision: Claude modelleri image input destekleyebilir.

Mulakat cumlesi:

```text
Model secimini "en guclu model her zaman en iyi" diye yapmam. Gorevin riskine, latency ihtiyacina, maliyete ve eval sonucuna gore Opus/Sonnet/Haiku veya GPT tarafinda muadil modeli secerim.
```

## Claude Code kavramlari hizli tekrar

- `CLAUDE.md`: Repo talimatlari ve proje hafizasi.
- MCP: Dis tool/resource/prompt baglantisi.
- Skill: Agent'a domain proseduru ogreten `SKILL.md` paketi.
- Hook: Belirli event'te shell komutu calistiran deterministik otomasyon.
- Subagent: Uzman alt agent, ayri context ve tool izinleri.
- Slash command: Markdown prompt komutlari.
- Permissions: Tool kullanimini sinirlama/onaylama modeli.

## Framework bilgisi

Buradaki "framework" iki anlama gelebilir: web framework'leri ve agent framework'leri.

### Express

Node.js HTTP API framework'u. Dikkat noktalar:

- Middleware sirasi onemlidir.
- Request validation genelde route seviyesinde yapilir.
- Async error handling tutarli olmali.
- Security icin auth, rate limit, CORS, helmet, input validation dusunulur.
- Testlerde route behavior ve error response'lar kapsanir.

### Agent framework mantigi

Agent framework'u genelde sunlari yonetir:

- Model cagrisi
- Tool registry
- Tool permission
- State/memory
- Planning loop
- Handoff/subagent
- Tracing/evals
- Error handling

Framework bilirken ezberden cok sorulacak sey su olabilir:

> Bir agent sonsuz donguye girerse, yanlis tool secerse veya riskli aksiyon yapmak isterse nasil kontrol edersin?

Yaniti:

- Max turn/step limiti.
- Tool allowlist.
- Human approval.
- Structured state.
- Observability/tracing.
- Eval ve test.
- Idempotent, dar kapsamli tool tasarimi.

## Agent mimarisi hizli tekrar

AI-native developer is akisi icin detayli sayfa: [AI-Native Developer Nedir?](./10-ai-native-developer/)

Basit agent loop:

```text
User goal
  -> context gather
  -> plan
  -> tool call
  -> observe result
  -> revise plan
  -> verify
  -> final answer
```

Kaliteli agent loop:

```text
Goal
  -> scope and risk analysis
  -> least-privilege tools
  -> small change
  -> deterministic checks
  -> evidence-based final
```

## Sik karistirilanlar

| Kavram | Karistirilan sey | Dogru ayrim |
| --- | --- | --- |
| RAG | Fine-tuning | RAG context getirir, fine-tuning modeli egitir. |
| Skill | Tool | Skill talimat/prosedur, tool aksiyon. |
| Hook | Prompt | Hook deterministik komut, prompt model davranisi. |
| Agent | Chatbot | Agent tool kullanip hedefe ilerler. |
| MCP | API wrapper | MCP sadece wrapper degil, standart client-server protokolu. |
| Eval | Unit test | Eval AI davranisini olcer; unit test kod davranisini olcer. |
| Pretraining | Fine-tuning | Pretraining temel model egitimi; fine-tuning ozel davranis ayari. |
| Inference | Training | Inference cevap uretme; training model agirliklarini guncelleme. |

## Kaynaklar

- Claude models overview: https://docs.anthropic.com/en/docs/about-claude/models/overview
- Choosing the right Claude model: https://docs.anthropic.com/en/docs/about-claude/models/choosing-a-model
- OpenAI models: https://developers.openai.com/api/docs/models
