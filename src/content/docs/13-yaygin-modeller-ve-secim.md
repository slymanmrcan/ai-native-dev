---
title: "13 - Yaygın Modeller ve Model Seçimi"
description: "AI-native geliştirmede yaygın model aileleri, hangi model hangi işe uygun, API/agent kullanımı ve seçim matrisi."
---

Bu sayfa 05 Mayis 2026 itibariyla resmi dokumanlardan kontrol edilmis bir snapshot'tir. Model isimleri, fiyatlar ve yetenekler hızlı değişir; bu yüzden asıl ezber model adi değil, model secme mantığı olmali.

Güncel model listesini okurken sunu unutma:

- `latest` alias'lari değişebilir.
- Provider dokümanları bolgeye ve hesaba göre farklı model gösterebilir.
- Production için snapshot/model id pinlemek gerekir.
- Coding agent kalitesi sadece modelle değil, tool/hook/test workflow'u ile ölçülür.

Ana fikir:

> AI-native geliştirmede tek model kullanmak yerine işi siniflandirirsin: derin muhakeme, agentic coding, hızlı rutin iş, embedding, rerank, vision, speech, local/open-weight. Sonra her sınıf için doğru model ailesini secersin.

## Model seciminde bakilacak kriterler

| Kriter | Neden önemli? |
| --- | --- |
| Reasoning kalitesi | Karmaşık planlama, bug analizi, refactor, mimari karar. |
| Coding/agent performansi | Repo içinde dosya okuma, patch uretme, test failure cozumleme. |
| Tool use | Function calling, MCP, web/file search, computer use gibi araclari kullanma. |
| Context window | Büyük repo, uzun log, çok doküman, RAG context'i. |
| Latency | Chatbot, autocomplete, real-time agent loop. |
| Maliyet | Yüksek hacimli islerde model maliyeti belirleyici olur. |
| Modalite | Text, image, audio, video input/output ihtiyaci. |
| Deployment | API, cloud provider, local/open-weight, enterprise region. |
| Stabilite | Production'da snapshot model mi alias mi kullanılacak? |

## Hangi iş hangi model tipine gider?

| İş tipi | Model tipi |
| --- | --- |
| Karmaşık mimari karar | Frontier reasoning model |
| Büyük refactor veya agentic coding | Coding/agent optimize model |
| Küçük bug fix, test yazma | Orta seviye coding modeli |
| Autocomplete / FIM | Code completion modeli |
| RAG arama | Embedding + rerank |
| Doküman siralama | Rerank modeli |
| Yüksek hacimli siniflandirma | Mini/flash/haiku/small model |
| Multimodal analiz | Vision/multimodal model |
| Voice agent | Realtime/audio model |
| Lokal / gizlilik / maliyet kontrolü | Open-weight model |

## OpenAI modelleri

OpenAI tarafında AI-native geliştirme için iki ana kategori düşün:

- Genel frontier modeller: karmaşık reasoning, coding, agent workflow.
- Codex modelleri: agentic coding ortamlarina optimize modeller.

Resmi docs snapshot'ina göre:

| Model ailesi | Nerede iyi? | Not |
| --- | --- | --- |
| `gpt-5.5` | En zor reasoning, coding, profesyonel işler | OpenAI docs "complex reasoning and coding" için başlangıç modeli olarak oneriyor. |
| `gpt-5.4` | Güçlü ama daha uygun genel coding/pro işleri | Frontier ama maliyet/performans dengesi daha iyi olabilir. |
| `gpt-5.4-mini` / `nano` | Hız, maliyet, yüksek hacimli işler | Subagent, siniflandirma, basit transform, rutin tool loop. |
| `gpt-5.3-codex` | Agentic coding | Codex veya benzer coding agent ortamlarinda uzun horizon kod işleri. |
| Embedding / image / realtime modeller | Özel modalite | RAG, image generation, speech-to-speech gibi ayrı modeller. |

OpenAI tarafında dikkat:

- API tarafında Responses API, tools, MCP, file search, web search, computer use gibi agent primitive'leri önemli.
- Codex modelini "chat modeli" gibi değil, coding agent modeli gibi düşün.
- Production'da mumkunse snapshot/stabil model id kullan; alias davranışı zamanla değişebilir.

Pratik secim:

```text
Repo icinde ciddi kod isi:
  gpt-5.3-codex veya gpt-5.5

Karmasik urun/mimari analizi:
  gpt-5.5

Ucuz subagent / rutin kontrol:
  gpt-5.4-mini

RAG:
  embedding modeli + gerekirse reranker
```

## Anthropic Claude modelleri

Claude tarafında AI-native geliştirme için asıl ekosistem Claude Code, MCP, Skills, Hooks ve Subagents ile birlikte dusunulur.

Resmi Anthropic model docs snapshot'ina göre:

| Model ailesi | Nerede iyi? | Not |
| --- | --- | --- |
| Claude Opus 4.1 | En yüksek zeka, karmaşık reasoning, multi-agent coding | En zor islerde başlangıç noktası. |
| Claude Sonnet 4 | Denge: coding, agent loop, hız/maliyet | Claude Code pratiğinde çok doğal default aday. |
| Claude 3.5 Haiku | Hızlı ve ucuz rutin işler | Extraction, basit destek, yüksek hacim. |
| Claude Sonnet 3.7 | Extended thinking erken nesil | Eski ama bazi kurulumlarda gorulebilir. |

Claude tarafında dikkat:

- Snapshot model ID'leri production stabilitesi için önemli.
- Claude Code'da model kadar hooks/skills/subagents kalitesi de belirleyici.
- Sonnet genelde "gunluk coding agent" dengesi; Opus daha pahali ama zor problemde iyi.

Pratik secim:

```text
Claude Code ile gunluk feature/bugfix:
  Claude Sonnet 4

Zor refactor / cok belirsiz mimari karar:
  Claude Opus 4.1

Yuksek hacimli basit agent task:
  Claude 3.5 Haiku
```

## Google Gemini modelleri

Gemini tarafında güçlü taraflar genelde multimodalite, uzun context ve Google Cloud/Vertex AI entegrasyonudur.

Google ekosisteminin tam haritasi için [Gemini ve Gemma Ekosistemi](./21-gemini-gemma-ekosistemi/) sayfasına bak.

Resmi Google docs snapshot'ina göre:

| Model ailesi | Nerede iyi? | Not |
| --- | --- | --- |
| Gemini 3 Pro | Preview: karmaşık multimodal, agentic workflow, coding | 1M context ve advanced reasoning vurgusu var. |
| Gemini 3 Flash | Preview: agentic/coding ve multimodal denge | Daha hızlı/uygun agent loop'lari için dusunulur. |
| Gemini 2.5 Pro | GA: karmaşık reasoning ve coding | 1M context ile büyük doküman/repo context'inde güçlü. |
| Gemini 2.5 Flash | GA: fiyat/performans dengesi | Genis uygulama ve hızlı agent loop. |
| Gemini 2.5 Flash-Lite | Yüksek throughput, ucuz işler | Siniflandirma, extraction, basit transform. |
| Gemini Live / Flash audio | Realtime voice | Sesli agent ve streaming deneyim. |

Gemini tarafında dikkat:

- Vertex AI ile enterprise/cloud entegrasyonu güçlü.
- Uzun context cazip ama context temizligi hala kritik.
- Preview modeller production için ekstra dikkat ister.

Pratik secim:

```text
Uzun dokuman + multimodal analiz:
  Gemini 2.5 Pro veya Gemini 3 Pro preview

Uygulama ici hizli agent:
  Gemini 2.5 Flash

Yuksek hacimli ucuz is:
  Gemini 2.5 Flash-Lite
```

## xAI Grok modelleri

xAI tarafında 2026 snapshot'inda Grok ailesi agentic tool calling, uzun context ve X/Web search entegrasyonlariyla dikkat ceker.

Resmi xAI docs snapshot'ina göre:

| Model ailesi | Nerede iyi? | Not |
| --- | --- | --- |
| Grok 4.20 | Flagship reasoning, agentic tool calling, uzun context | 2M context ve function calling / structured outputs vurgusu var. |
| Grok 4 Fast reasoning | Daha ucuz/hızlı reasoning | 2M context, reasoning odakli fast model. |
| Grok 4 Fast non-reasoning | Hızlı genel işler | Reasoning gerekmeyen rutin işler. |
| `grok-code-fast-1` | Kod odakli hızlı işler | Coding assistant / hızlı kod islemleri için. |
| Voice / Image / Video API | Multimodal urun deneyimleri | Sesli agent, TTS/STT, image/video generation taraflari ayrı. |

Grok tarafında dikkat:

- Realtime bilgi için Web Search / X Search gibi server-side search tool'lari aktif edilmelidir.
- Grok 4 reasoning model ailesinde bazi klasik sampling parametreleri desteklenmeyebilir.
- Tool pricing ve search pricing agent maliyetini buyutebilir; sadece token maliyetine bakma.

Pratik secim:

```text
Uzun context + tool kullanan agent:
  Grok 4.20

Ucuz/hizli reasoning:
  Grok 4 Fast reasoning

Kod odakli hizli is:
  grok-code-fast-1
```

## Mistral modelleri

Mistral tarafında önemli ayrım: genel modeller, coding modelleri ve agentic software engineering modelleri.

Resmi Mistral docs snapshot'ina göre:

| Model ailesi | Nerede iyi? | Not |
| --- | --- | --- |
| Mistral Small 4 | Instruct + reasoning + coding hibrit, verimli genel model | Daha yeni open hibrit sınıf. |
| Mistral Large 3 | Genel amaçlı multimodal, open-weight | Kontrol ve self-host opsiyonlari için ilginç. |
| Mistral Medium 3.1 | Frontier-class multimodal | Genel uygulama modeli. |
| Codestral | Code completion, FIM, code generation | IDE autocomplete/FIM ve test generation için doğal aday. |
| Devstral 2 | Software engineering agent modeli | Agentic tool use ve SWE task'lari için optimize. |
| Codestral Embed | Kod tabani semantic search | Coding assistant RAG tarafında kullanılır. |

Mistral tarafında dikkat:

- Codestral FIM endpoint'i autocomplete için özellikle faydalı.
- Devstral agentic SWE tarafi için daha doğru kategori.
- Open-weight secenekler self-host ve veri kontrolü için önemli.

Pratik secim:

```text
IDE autocomplete / FIM:
  Codestral

Agentic software engineering:
  Devstral 2

Self-host/open-weight genel model:
  Mistral Large 3 veya Mistral Small 4
```

## Cohere modelleri

Cohere'i coding agent'tan çok RAG, enterprise search, multilingual retrieval ve tool-use/RAG chat tarafında dusunmek daha doğru.

Resmi Cohere docs snapshot'ina göre:

| Model ailesi | Nerede iyi? | Not |
| --- | --- | --- |
| Command A | Tool use, agents, RAG, multilingual | 256K context ve Chat endpoint. |
| Command R7B | Küçük/hızlı RAG, tool use, agents | Daha hafif işler için. |
| Embed v4.0 | Text/image/mixed embedding | RAG ve semantic search. |
| Rerank v4.0 pro/fast | Arama sonuc siralama | RAG kalitesini ciddi iyilestirir. |
| Aya | Multilingual / vision | Dil kapsami için. |

Cohere tarafında dikkat:

- Rerank modelleri RAG pipeline'larinda çok değerli olabilir.
- Embed + Rerank, tek başına daha büyük LLM kullanmaktan daha iyi ROI verebilir.
- Coding agent ana odak değil; retrieval kalitesi ve enterprise RAG daha güçlü taraf.

Pratik secim:

```text
RAG pipeline:
  Embed v4.0 + Rerank v4.0

Enterprise multilingual RAG chat:
  Command A
```

## DeepSeek modelleri

DeepSeek tarafında önemli nokta fiyat/performans, OpenAI/Anthropic uyumlu API formatlari ve reasoning/non-reasoning mod ayrimidir.

Resmi DeepSeek API docs snapshot'ina göre:

| Model ailesi | Nerede iyi? | Not |
| --- | --- | --- |
| `deepseek-v4-flash` | Ucuz/hızlı genel işler, tool calls | Thinking/non-thinking destekler; 1M context. |
| `deepseek-v4-pro` | Daha güçlü reasoning/coding | Daha pahali ama daha güçlü kategori. |
| `deepseek-chat` / `deepseek-reasoner` | Legacy alias | 2026-07-24 deprecation notu var; v4-flash'e karşılık geliyor. |

DeepSeek tarafında dikkat:

- OpenAI format ve Anthropic format base URL destekleri pratik entegrasyon sağlar.
- Agent tool'lari ve coding assistant backend'i olarak kullanılabilir.
- Legacy model adlarina baglanma; yeni v4 adlarini takip et.

Pratik secim:

```text
Ucuz agent backend:
  deepseek-v4-flash

Daha zor reasoning/coding:
  deepseek-v4-pro
```

## Qwen modelleri

Qwen tarafını önceki surumde eksik birakmistim. 2026 itibariyla Qwen, open-weight ve agent/coding tarafında ciddi takip edilmesi gereken ailelerden biri.

Resmi Qwen GitHub/docs snapshot'ina göre:

| Model ailesi | Nerede iyi? | Not |
| --- | --- | --- |
| Qwen3.6-35B-A3B | Güncel open-weight genel model | 2026-04 release; Hugging Face ve ModelScope üzerinden. |
| Qwen3.5-397B-A17B / 122B-A10B / 35B-A3B | Büyük MoE open-weight aile | 2026 Qwen3.5 release dalgasi. |
| Qwen3-Instruct-2507 | Non-thinking / genel chat ve tool use | 235B-A22B, 30B-A3B, 4B varyantlari; 256K context, 1M'e uzatilabilir modeller. |
| Qwen3-Thinking-2507 | Reasoning, math, science, coding | Düşünme modunda daha derin reasoning. |
| Qwen3-Coder | Kod odakli Qwen ailesi | Coding agent / kod uretimi için takip edilir. |
| Qwen3-VL / Omni / ASR | Multimodal ve speech | Vision-language, omni-modal, speech recognition aileleri. |

Qwen tarafında dikkat:

- Open-weight olduğu için vLLM, SGLang, Ollama, LM Studio, llama.cpp gibi runtime'larla calistirilir.
- Bazi modeller thinking/non-thinking ayrimini net yapiyor; task'a göre doğru varyanti seç.
- Alibaba Cloud Model Studio / DashScope, Hugging Face ve ModelScope ekosistemi üzerinden kullanılır.
- Local/self-host için güçlü ama serving maliyeti ve GPU ihtiyaci model boyutuna göre ciddi değişir.

Pratik secim:

```text
Open-weight reasoning:
  Qwen3-Thinking-2507 veya Qwen3.5/3.6 buyuk MoE

Genel open-weight chat/tool use:
  Qwen3-Instruct-2507 veya Qwen3.6

Kod:
  Qwen3-Coder

Local/edge:
  Daha kucuk Qwen3/Qwen3.5 varyantlari
```

## Meta Llama ve open-weight taraf

Llama ailesi open-weight ekosistemi için çok yaygin. Burada asıl avantaj API modelinden çok kontrol, self-host, fine-tuning, distillation ve edge/local deployment tarafidir.

Meta tarafını önceki surumde fazla 3.x agirlikli birakmistim. Güncel pratikte Llama 4 Scout/Maverick ve Llama API de konusuluyor; bazi resmi model sayfalari bölge/oturum gerektirebildigi için production seciminde kendi hosting provider dokumanini da kontrol etmek gerekir.

Resmi ve erisilebilir Meta kaynaklarina göre Llama 3.1:

- 405B ile frontier seviyeye yakin open model iddiasi tasidi.
- 8B/70B varyantlari daha pratik deployment için kullanildi.
- 128K context, multilingual, tool use ve coding assistant use case'leri vurgulandi.

Llama 3.2:

- 1B/3B edge/mobile text modelleri.
- 11B/90B vision modelleri.
- Local/edge ve vision tarafında kullanisli.

Llama 4 pratik notu:

- Scout/Maverick adlari LlamaCon, Llama API ve partner provider ekosisteminde goruluyor.
- Bu aileleri degerlendirirken sadece Meta blog'una değil; Groq, Together, Fireworks, Bedrock, Azure, Vertex, Databricks gibi kullandığın provider'in model kartina bak.
- Open-weight dünyada "model adi" kadar quantization, context config, serving runtime ve prompt template de performansi etkiler.

Pratik secim:

```text
Self-host / veri kontrolu:
  Llama, Qwen veya Mistral open-weight ailesi

Edge/mobile:
  Kucuk Llama/Qwen/Gemma/Ministral sinifi modeller

Fine-tuning/distillation:
  Open-weight model ailesi
```

## Agent ve API ekosistemi açısından secim

| Ihtiyac | Daha doğal ekosistem |
| --- | --- |
| Terminal coding agent + hooks/skills | Claude Code + Claude modelleri |
| Repo içinde agentic coding + patch/test loop | Codex + GPT/Codex modelleri |
| Google Cloud / Vertex AI / multimodal uzun context | Gemini |
| IDE autocomplete/FIM | Codestral, Copilot, model-specific IDE providers |
| RAG kalite artisi | Cohere Embed/Rerank, OpenAI embeddings, Gemini embeddings |
| Ucuz OpenAI-compatible backend | DeepSeek, Mistral, Qwen/Llama hostingleri |
| Uzun context + web/X search agent | Grok |
| Self-host / veri kontrolü | Llama, Qwen, Mistral, Gemma gibi open modeller |

## Model routing nasıl kurulur?

Gerçek AI-native sistemde tek model yerine routing kullanılır.

Örnek:

```text
User request
  -> task classifier
  -> simple extraction: small/flash model
  -> coding task: coding agent model
  -> hard reasoning: frontier model
  -> search: embedding + rerank
  -> final answer: balanced model
```

Kod tarafında routing:

```text
Autocomplete:
  code completion/FIM model

Small bugfix:
  coding model medium effort

Large refactor:
  frontier/codex model high effort

Review:
  farkli model veya subagent

Docs/summary:
  ucuz fast model
```

## Model seçimi için pratik karar agaci

```text
Is coding agent mi?
  Evet -> Codex / Claude Sonnet-Opus / Devstral / DeepSeek Pro / Qwen Coder / Grok code
  Hayir -> devam

Is RAG/search mi?
  Evet -> embedding + rerank sec
  Hayir -> devam

Multimodal/uzun context gerekiyor mu?
  Evet -> Gemini / Grok / Claude / GPT frontier
  Hayir -> devam

Yuksek hacim ve maliyet onemli mi?
  Evet -> mini/flash/haiku/small
  Hayir -> frontier modelle basla, eval ile optimize et
```

## Yanlışış model seçimi belirtileri

- Model sürekli tool call schema'sini bozuyor.
- Kod patch'leri büyük ve alakasız.
- Basit islerde gereksiz yavaş ve pahali.
- Uzun context'te kritik detayi kaciriyor.
- RAG'de kaynak disi uyduruyor.
- Review'da stil yorumu çok, davranış bulgusu az.
- Test failure logundan root cause bulamiyor.

Bu durumda model degistirmek tek çözüm değil. Önce:

1. Prompt'u netlestir.
2. Context'i temizle.
3. Tool schema'larini daralt.
4. Eval/test seti kur.
5. Sonra model karşılaştır.

## Kısa oz

- Coding agent için: GPT/Codex, Claude Sonnet/Opus, Devstral, DeepSeek Pro, Qwen Coder, Grok code gibi agent/coding güçlü modeller.
- Gunluk hız/maliyet için: mini, flash, haiku, small sinifi.
- RAG için: sadece chat modeli yetmez; embedding + rerank düşün.
- Local/self-host için: Llama/Qwen/Mistral/Gemma open-weight ekosistemi.
- Production'da: snapshot/stabil model ID, eval, latency, maliyet ve fallback plan.
- En iyi model seçimi benchmark ezberi değil, kendi task setinde eval sonucudur.

## Kaynaklar

- OpenAI Models: https://developers.openai.com/api/docs/models
- OpenAI GPT-5.3-Codex: https://developers.openai.com/api/docs/models/gpt-5.3-codex
- Anthropic Models Overview: https://docs.anthropic.com/en/docs/about-claude/models/overview
- Anthropic Choosing a Model: https://docs.anthropic.com/en/docs/about-claude/models/choosing-a-model
- Google Vertex AI Models: https://docs.cloud.google.com/vertex-ai/generative-ai/docs/models
- xAI Models: https://docs.x.ai/docs/models
- Mistral Models: https://docs.mistral.ai/models/overview
- Mistral Coding: https://docs.mistral.ai/capabilities/code_generation/
- Cohere Models: https://docs.cohere.com/v2/docs/models
- Cohere Embed: https://docs.cohere.com/docs/cohere-embed
- Cohere Rerank: https://docs.cohere.com/docs/rerank-2
- DeepSeek Models & Pricing: https://api-docs.deepseek.com/quick_start/pricing
- DeepSeek First API Call: https://api-docs.deepseek.com/
- Qwen3: https://github.com/QwenLM/Qwen3
- Qwen3.6: https://github.com/QwenLM/Qwen3.6
- Meta Llama 3.1: https://ai.meta.com/blog/meta-llama-3-1/
- Meta Llama 3.2: https://ai.meta.com/blog/llama-3-2-connect-2024-vision-edge-mobile-devices/
