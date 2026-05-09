---
title: "07 - Hızlı Tekrar: AI, Claude Modelleri, Framework Bilgisi"
description: "Çoktan seçmeli test öncesi AI temelleri, Claude modelleri ve framework bilgisi tekrarı."
---

Bu sayfa çoktan seçmeli test öncesi hızlı kavram tekrari icindir.

## AI temelleri

Detaylı mekanik için önce [LLM Nasıl Çalışır ve Eğitilir?](./09-llm-calisma-egitim/) sayfasını oku. Burasi sadece hızlı tekrar.

### LLM

Large Language Model, token dizileri üzerinden sonraki token'i tahmin ederek dil, kod ve akıl yürütme davranışı üreten model ailesidir. LLM "gercegi bilen veritabanı" değildir; context, eğitim verisi, tool sonucu ve prompt'a göre cevap üretir.

### Token

Modelin metni isledigi parçalar. Maliyet, context window ve output limiti token üzerinden dusunulur. Uzun repo, uzun log ve büyük dokümanlar context butcesini tuketir.

### Context window

Modelin aynı istekte gorebildigi toplam token alanidir. Uzun context daha çok bilgi tasir ama:

- Daha pahali olabilir.
- Alakasız bilgi dikkat dagitir.
- "Needle in haystack" sorunlari olabilir.
- Iyi context seçimi uzun context'ten daha önemlidir.

### Prompt engineering

Modele hedef, bağlam, kisit, çıktı formati ve karar kriteri verme isidir. Agentik geliştirmede iyi prompt:

- Başarılı çıkış kriterini soyler.
- Yetki sinirlarini soyler.
- Kanıt ister: test sonucu, diff, dosya referansi.
- Gereksiz genis iş istemez.

### RAG

Retrieval-Augmented Generation. Model cevabı uretmeden önce dış kaynaklardan ilgili context getirilir. RAG, modelin eğitim verisini guncellemez; sadece istege ek bilgi koyar.

### Fine-tuning

Model ağırlıklarını belirli veriyle ayarlama yaklasimi. Agentik yazılım geliştirmede çoğunlukla ilk tercih fine-tuning değildir; önce prompt, tool, RAG, skill, eval ve workflow tasarımı denenir.

### Function calling / tool use

Modelin structured input ile dış fonksiyonları çağırabilmesidir. Tool call için kritik sey schema ve permission'dir. Model tool'u secse bile sistem tool'u çalıştırmadan önce izin ve güvenlik kontrolü uygulayabilir.

### Structured output

Modelden JSON gibi belirli schema'ya uyan çıktı istemektir. Agent workflow'larinda ara kararlar, test sonuclari, hata ozetleri ve tool input'lari için kullanılır.

### Eval

AI sisteminin performansini ölçmek için test seti ve kriterler. AI-native ekiplerde "prompt iyi mi?" sorusu hissiyatla değil eval ile yanitlanir.

## Claude model ailesi

OpenAI, Claude, Gemini, Mistral, Cohere, DeepSeek ve Llama tarafını daha genis karşılaştırmak için [Yaygin Modeller ve Model Seçimi](./13-yaygin-modeller-ve-secim/) sayfasına bak.

Claude model isimleri zamanla değişebilir; resmi dokümanda model seçimi genel olarak kapasite, hız ve maliyet dengesiyle anlatilir.

Genel mantık:

- `Opus`: En yüksek akıl yürütme ve karmaşık işler; daha pahali/yavaş olabilir.
- `Sonnet`: Kodlama ve agentik islerde güçlü denge; çoğunlukla varsayilan pratik secim.
- `Haiku`: Hızlı ve ucuz; basit, yüksek hacimli işler.

Claude modellerinde dikkat edilecek kavramlar:

- Snapshot model ID: Uretimde stabil davranış için spesifik tarihli model kullanmak daha guvenlidir.
- Alias: Geliştirmede pratik ama zamanla yeni snapshot'a kayabilir.
- Context window: Claude ailesinde uzun context önemli avantajlardan biridir.
- Extended thinking: Bazi modellerde daha derin akıl yürütme modu.
- Vision: Claude modelleri image input destekleyebilir.

Mulakat cumlesi:

```text
Model secimini "en guclu model her zaman en iyi" diye yapmam. Gorevin riskine, latency ihtiyacina, maliyete ve eval sonucuna gore Opus/Sonnet/Haiku veya GPT tarafinda muadil modeli secerim.
```

## Claude Code kavramlari hızlı tekrar

- `CLAUDE.md`: Repo talimatlari ve proje hafizasi.
- MCP: Dış tool/resource/prompt bağlantısı.
- Skill: Agent'a domain proseduru öğreten `SKILL.md` paketi.
- Hook: Belirli event'te shell komutu çalıştıran deterministik otomasyon.
- Subagent: Uzman alt agent, ayrı context ve tool izinleri.
- Slash command: Markdown prompt komutlari.
- Permissions: Tool kullanimini sinirlama/onaylama modeli.

## Framework bilgisi

Buradaki "framework" iki anlama gelebilir: web framework'leri ve agent framework'leri.

### Express

Node.js HTTP API framework'u. Dikkat noktalar:

- Middleware sırası önemlidir.
- Request validation genelde route seviyesinde yapilir.
- Async error handling tutarli olmali.
- Security için auth, rate limit, CORS, helmet, input validation dusunulur.
- Testlerde route behavior ve error response'lar kapsanir.

### Agent framework mantığı

Agent framework'u genelde sunlari yönetir:

- Model cagrisi
- Tool registry
- Tool permission
- State/memory
- Planning loop
- Handoff/subagent
- Tracing/evals
- Error handling

Framework bilirken ezberden çok sorulacak sey su olabilir:

> Bir agent sonsuz donguye girerse, yanlışış tool secerse veya riskli aksiyon yapmak isterse nasıl kontrol edersin?

Yaniti:

- Max turn/step limiti.
- Tool allowlist.
- Human approval.
- Structured state.
- Observability/tracing.
- Eval ve test.
- Idempotent, dar kapsamlı tool tasarımı.

## Agent mimarisi hızlı tekrar

AI-native developer iş akışı için detaylı sayfa: [AI-Native Developer Nedir?](./10-ai-native-developer/)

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

## Sık karistirilanlar

| Kavram | Karistirilan sey | Doğru ayrım |
| --- | --- | --- |
| RAG | Fine-tuning | RAG context getirir, fine-tuning modeli egitir. |
| Skill | Tool | Skill talimat/prosedur, tool aksiyon. |
| Hook | Prompt | Hook deterministik komut, prompt model davranışı. |
| Agent | Chatbot | Agent tool kullanip hedefe ilerler. |
| MCP | API wrapper | MCP sadece wrapper değil, standart client-server protokolu. |
| Eval | Unit test | Eval AI davranışını olcer; unit test kod davranışını olcer. |
| Pretraining | Fine-tuning | Pretraining temel model eğitimi; fine-tuning özel davranış ayari. |
| Inference | Training | Inference cevap uretme; training model ağırlıklarını güncelleme. |

## Kaynaklar

- Claude models overview: https://docs.anthropic.com/en/docs/about-claude/models/overview
- Choosing the right Claude model: https://docs.anthropic.com/en/docs/about-claude/models/choosing-a-model
- OpenAI models: https://developers.openai.com/api/docs/models
