---
title: 21 - Gemini ve Gemma Ekosistemi
description: Gemini API, Google AI Studio, Vertex AI, Gemini Code Assist, Gemini CLI, Gemma open models ve Google tarafinda AI-native gelistirme.
---

Google tarafinda isimler karisabiliyor. En temel ayrim:

```text
Gemini = Google'in kapali/proprietary model ailesi ve urun ekosistemi
Gemma  = Google'in Gemini teknolojisinden tureyen open-weight model ailesi
```

Gemini'yi API, IDE, cloud ve consumer urun olarak gorursun. Gemma'yi ise indirip fine-tune/deploy edebilecegin open model ailesi olarak dusun.

## Harita

| Parca | Ne? | Ne zaman kullanilir? |
| --- | --- | --- |
| Gemini API | Google AI for Developers uzerinden Gemini modellerine API erisimi | Hizli prototip, app backend, API key ile baslama |
| Google AI Studio | Browser playground + API key yonetimi | Prompt deneme, model test, API key alma |
| Vertex AI | Google Cloud enterprise ML/GenAI platformu | Production, IAM, service account, monitoring, MLOps, data residency |
| Gemini Code Assist | IDE icinde coding assistant | VS Code, JetBrains, Android Studio, Cloud Shell |
| Gemini CLI | Terminal tabanli open-source AI agent | ReAct loop, local tools, MCP, coding task |
| Gemma | Open-weight modeller | Local/self-host, fine-tuning, edge/mobile, veri kontrolu |
| Gemini Nano | Android/on-device Gemini ailesi | Mobil/on-device AI ozellikleri |

## Gemini modelleri

Gemini API docs snapshot'inda ana model aileleri:

| Model | Ne icin? | Not |
| --- | --- | --- |
| Gemini 3 Pro Preview | En guclu reasoning, multimodal, agentic/vibe-coding | Preview; production'da dikkatli kullan. |
| Gemini 3 Flash Preview | Hiz/olcek + frontier zeka dengesi | Preview; agent loop ve multimodal islerde dusunulur. |
| Gemini 2.5 Pro | GA, kompleks reasoning/coding/multimodal | 1M context, thinking, function calling, code execution. |
| Gemini 2.5 Flash | GA, fiyat/performans | Dusuk latency, yuksek hacim, thinking budget. |
| Gemini 2.5 Flash-Lite | GA, en ucuz/hizli isler | Extraction, classification, yuksek throughput. |
| Gemini 2.0 Flash / Flash-Lite | GA ama migration takvimine dikkat | Yeni projede 2.5/3 tarafina bak. |

Gemini 3 Pro / Flash tarafinda preview ibaresi onemli. Google docs, model version pattern'lerini `stable`, `preview`, `latest`, `experimental` diye ayiriyor. Production'da mümkünse stable/specific model id kullan.

## Gemini API

Gemini API, Google AI for Developers uzerinden Gemini modellerini kullanmani saglar.

API key:

```text
Google AI Studio -> API Keys
```

Ortam degiskenleri:

```bash
GEMINI_API_KEY=...
# veya
GOOGLE_API_KEY=...
```

Google docs'a gore ikisi de desteklenir; ikisi birden varsa `GOOGLE_API_KEY` oncelikli olabilir.

JavaScript ornegi:

```ts
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const response = await ai.models.generateContent({
  model: "gemini-2.5-flash",
  contents: "Explain AI-native development in 3 bullets.",
});

console.log(response.text);
```

Gemini API endpoint mantigi:

- `generateContent`: Standart istek/cevap.
- `streamGenerateContent`: Streaming.
- Live API: Realtime/sesli veya interaktif deneyimler.
- Embeddings, function calling, structured output, code execution, search grounding gibi capabilities.

## Google AI Studio

Google AI Studio:

- Prompt deneme yeri.
- Model secip hizli test etme araci.
- Gemini API key yonetimi.
- Prototipten koda gecis noktasi.

Ne zaman kullanilir?

- "Bu prompt Gemini 2.5 Flash'ta nasil davranir?"
- "Gemini 3 Pro Preview ile uzun context test edeyim."
- "API key alip lokal script yazayim."
- "Structured output/function calling deneyeyim."

Ne zaman yetmez?

- Enterprise IAM / service account lazimsa.
- Data residency, VPC, monitoring, audit, MLOps lazimsa.
- Production governance gerekiyorsa.

O durumda Vertex AI tarafina gecilir.

## Vertex AI

Vertex AI, Google Cloud'un production ML/GenAI platformudur.

Gemini API vs Vertex AI:

| Konu | Gemini API / AI Studio | Vertex AI |
| --- | --- | --- |
| Baslangic | Daha hizli, API key | Cloud project, billing, IAM |
| Auth | API key | Service account / Google Cloud auth |
| UI | Google AI Studio | Vertex AI Studio |
| Endpoint | `generativelanguage.googleapis.com` | `aiplatform.googleapis.com` |
| Enterprise controls | Daha sinirli | VPC, IAM, data residency, monitoring, MLOps |
| Uygunluk | Prototip, app gelistirme | Production, enterprise, regulated workloads |

Kisa karar:

```text
Hizli gelistirme/prototip:
  Gemini API + AI Studio

Kurumsal production:
  Vertex AI
```

Vertex AI ayrica Model Garden, model evaluation, monitoring, tuning/deployment ve enterprise operasyon tarafini da kapsar.

## Gemini Code Assist

Gemini Code Assist, Google'in IDE icindeki coding assistant urunudur.

Desteklenen ortamlar:

- VS Code
- JetBrains IDE'leri
- Android Studio
- Cloud Shell
- Cloud Workstations

Yetenekler:

- Inline code completion
- Chat in IDE
- Prompt ile code generation
- Smart actions
- Unit test generate etme
- Debug/anlama/dokumantasyon yardimi
- Diff view ile degisikligi kabul etme
- Source citation / recitation kontrolleri
- `.aiexclude` veya `.gitignore` ile context dislama

Edition'lar:

- Gemini Code Assist for individuals
- Standard
- Enterprise

Enterprise tarafinda code customization gibi org private codebase'e gore daha ozellestirilmis deneyimler gelir.

## Gemini Code Assist agent mode

Gemini Code Assist agent mode, VS Code icinde Gemini CLI'nin bir alt kumesini IDE chat'e tasir.

Google docs'a gore VS Code agent mode'da su Gemini CLI yeteneklerinin bir bolumu vardir:

- MCP servers
- `/memory`
- `/stats`
- `/tools`
- `/mcp`
- Yolo mode
- grep, terminal, file read/write gibi built-in tools
- Web search
- Web fetch

Bu, Cursor/Codex/Claude Code tarzina daha yakin agentik coding deneyimi demektir. Yine de IDE icindeki agent mode ile full terminal Gemini CLI birebir ayni olmak zorunda degil.

## Gemini CLI

Gemini CLI, terminalde calisan open-source AI agent'tir.

Ana ozellik:

```text
ReAct loop + built-in tools + local/remote MCP servers
```

Yani:

- Plan yapar.
- Tool kullanir.
- Sonucu gozlemler.
- Tekrar hareket eder.

Kullanim alanlari:

- Bug fix
- Feature implementation
- Test coverage arttirma
- Repo analizi
- Deep research
- Task management
- Yerel dosya/terminal isleri

Gemini CLI komutlari:

- `/memory`
- `/stats`
- `/tools`
- `/mcp`
- `/settings`

Config:

```text
~/.gemini/settings.json
<project>/.gemini/settings.json
GEMINI.md
.geminiignore
```

`GEMINI.md`, Claude'daki `CLAUDE.md` veya Codex'teki `AGENTS.md` gibi proje context/talimat dosyasi olarak dusunulebilir.

## Gemini CLI ruleset ornegi

```text
GEMINI.md
.gemini/settings.json
.geminiignore
```

`GEMINI.md`:

```markdown
# Gemini Project Context

## Commands

- Lint: npm run lint --if-present
- Typecheck: npm run typecheck --if-present
- Test: npm test

## Rules

- Keep diffs small.
- Preserve existing API response format.
- Run relevant checks before final response.
```

`.gemini/settings.json`:

```json
{
  "context": {
    "fileName": ["AGENTS.md", "GEMINI.md"],
    "fileFiltering": {
      "respectGitIgnore": true,
      "respectGeminiIgnore": true
    }
  },
  "tools": {
    "truncateToolOutputThreshold": 40000
  }
}
```

`.geminiignore`:

```text
.env
.env.*
secrets/**
node_modules/**
dist/**
```

## Gemma nedir?

Gemma, Google'in open-weight model ailesidir. Gemini gibi kapali API modeli degil; indirip kendi ortaminda calistirabilecegin, fine-tune edebilecegin, deploy edebilecegin modellerdir.

Gemma docs snapshot'ina gore:

| Aile | Ne icin? |
| --- | --- |
| Gemma 3 | Text + image input, 128K context, 140+ dil, function calling, 270M/1B/4B/12B/27B gibi boyutlar |
| Gemma 3n | Phone/laptop/tablet gibi cihazlar icin optimize, audio + vision + text, 32K context, MatFormer/PLE optimizasyonlari |
| CodeGemma | Coding odakli hafif model ailesi |
| PaliGemma 2 | Vision-language / image processing fine-tuning |
| ShieldGemma 2 | Safety evaluation / policy classifier |
| EmbeddingGemma | Embedding/retrieval isleri |

Gemma iyi oldugu yerler:

- Local/self-host inference
- Edge/mobile/on-device
- Fine-tuning
- Veri kontrolu
- Ucuz batch isler
- Ozel domain model denemeleri

Gemma zayif kalabilecegi yerler:

- En zor frontier reasoning
- Çok uzun agentic coding workflow
- Google servisleriyle hazir production integration
- Managed enterprise controls

Bu islerde Gemini API veya Vertex AI daha uygun olabilir.

## Gemini vs Gemma

| Konu | Gemini | Gemma |
| --- | --- | --- |
| Model tipi | Proprietary / API veya Google urunleri | Open-weight |
| Nerede calisir? | Google API, AI Studio, Vertex AI, Google urunleri | Local, self-host, Kaggle, Hugging Face, Vertex Model Garden |
| En iyi oldugu yer | Frontier multimodal/reasoning, production API, Google ecosystem | Local deployment, customization, edge, research |
| Fine-tune | API/Vertex capabilities'e gore | Kendin tune/deploy edebilirsin |
| Kontrol | Daha az model ici kontrol, daha cok managed servis | Daha cok deployment/model kontrolu |
| Operasyon | Google yonetir | Sen veya hosting provider yonetir |

Kisa:

```text
Gemini = kullan, API ile hizli guclu model al.
Gemma = indir/host et, kontrol ve ozellestirme kazan.
```

## Gemini Nano

Gemini Nano, Android/on-device deneyimler icin dusunulur. Gemma gibi "indirip her yerde kullan" modelinden ziyade Android ekosistemi icindeki on-device Gemini kapasitesi olarak bakmak daha dogru.

Ne zaman dusunulur?

- Mobil cihazda offline/low-latency AI.
- Privacy-sensitive local inference.
- Android uygulama ozellikleri.

Gemma 3n de cihaz ustu AI icin onemli ama kategorileri farkli:

```text
Gemini Nano = Android/Gemini on-device urun yolu
Gemma 3n    = open-weight, mobile/edge optimize model
```

## Google tarafinda AI-native stack nasil secilir?

### Hizli prototip

```text
Google AI Studio
  -> Gemini API key
  -> Gemini 2.5 Flash / Gemini 3 Pro Preview
  -> small app or script
```

### Production SaaS backend

```text
Vertex AI
  -> service account
  -> Gemini model
  -> monitoring/eval/logging
  -> IAM and data controls
```

### IDE coding

```text
Gemini Code Assist
  -> VS Code / JetBrains / Android Studio
  -> completions, chat, smart actions
  -> agent mode where available
```

### Terminal agent

```text
Gemini CLI
  -> ReAct loop
  -> built-in tools
  -> MCP servers
  -> GEMINI.md / .gemini/settings.json
```

### Local/open model

```text
Gemma
  -> Hugging Face / Kaggle / local runtime
  -> fine-tune or quantize
  -> deploy on own infra or device
```

## Gemini tarafinda prompt ve context notlari

Gemini modelleri uzun context ve multimodal input tarafinda guclu olabilir. Ama uzun context coplugu ayni problem.

Iyi prompt:

```text
Bu repo icin read-only analiz yap. Kod yazma.

Hedef:
Invoice rounding bug'inin etkiledigi dosyalari bul.

Bak:
- route/controller
- service/domain logic
- money helper
- testler

Cikti:
- ilgili dosyalar
- root cause hipotezleri
- en kucuk fix plani
- calistirilacak testler
```

Gemini 3 Pro ve sonrasi icin Google migration docs temperature default degerinin korunmasini oneriyor. Yani eski modellerdeki "temperature'i dusur, daha deterministik olsun" refleksi her zaman dogru olmayabilir. Model ailesine gore docs'u kontrol et.

## Dikkat edilecekler

- AI Studio hizli baslangic icin iyi ama production governance icin Vertex AI dusun.
- Gemini Code Assist IDE assistant; Gemini CLI terminal agent.
- Gemini CLI MCP destekler, yani Claude/Codex tarafindaki MCP mantigina benzer entegrasyonlar kurulabilir.
- Gemma open-weight; Gemini API ile ayni sey degil.
- Gemma factual assistant gibi kullanilacaksa hallucination ve source grounding yine gerekir.
- Code Assist output'u yine review/test ister; Google docs da hatali output riskini belirtir.
- `.aiexclude`, `.gitignore`, `.geminiignore` ve context settings ile hassas dosyalari disla.

## Kisa oz

- Gemini API: Google modellerine hizli API erisimi.
- Google AI Studio: prompt playground + API key yonetimi.
- Vertex AI: enterprise production/MLOps/governance.
- Gemini Code Assist: IDE coding assistant.
- Gemini CLI: terminal agent, ReAct + tools + MCP.
- Gemma: open-weight model ailesi, local/self-host/fine-tune.
- Gemini Nano: Android/on-device Gemini yolu.

## Kaynaklar

- Gemini models: https://ai.google.dev/gemini-api/docs/models
- Gemini API keys / AI Studio: https://ai.google.dev/gemini-api/docs/api-key
- Gemini API reference: https://ai.google.dev/api
- Migrate from Google AI Studio to Vertex AI: https://cloud.google.com/vertex-ai/generative-ai/docs/migrate/migrate-google-ai
- Vertex AI models: https://docs.cloud.google.com/vertex-ai/docs/generative-ai/learn/models
- Gemini Code Assist overview: https://developers.google.com/gemini-code-assist/docs/overview
- Gemini Code Assist code features: https://developers.google.com/gemini-code-assist/docs/code-overview
- Gemini Code Assist supported IDEs: https://developers.google.com/gemini-code-assist/docs/supported-languages
- Gemini CLI: https://developers.google.com/gemini-code-assist/docs/gemini-cli
- Gemini CLI settings: https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/settings.md
- Gemma models overview: https://ai.google.dev/gemma/docs
- Gemma 3: https://ai.google.dev/gemma/docs/core
- Gemma 3n: https://ai.google.dev/gemma/docs/gemma-3n

