---
title: "21 - Gemini ve Gemma Ekosistemi"
description: "Gemini API, Google AI Studio, Vertex AI, Gemini Code Assist, Gemini CLI, Gemma open models ve Google tarafında AI-native geliştirme."
---

Google tarafında isimler karisabiliyor. En temel ayrım:

```text
Gemini = Google'in kapali/proprietary model ailesi ve urun ekosistemi
Gemma  = Google'in Gemini teknolojisinden tureyen open-weight model ailesi
```

Gemini'yi API, IDE, cloud ve consumer urun olarak gorursun. Gemma'yi ise indirip fine-tune/deploy edebilecegin open model ailesi olarak düşün.

## Harita

| Parça | Ne? | Ne zaman kullanılır? |
| --- | --- | --- |
| Gemini API | Google AI for Developers üzerinden Gemini modellerine API erisimi | Hızlı prototip, app backend, API key ile baslama |
| Google AI Studio | Browser playground + API key yonetimi | Prompt deneme, model test, API key alma |
| Vertex AI | Google Cloud enterprise ML/GenAI platformu | Production, IAM, service account, monitoring, MLOps, data residency |
| Gemini Code Assist | IDE içinde coding assistant | VS Code, JetBrains, Android Studio, Cloud Shell |
| Gemini CLI | Terminal tabanli open-source AI agent | ReAct loop, local tools, MCP, coding task |
| Gemma | Open-weight modeller | Local/self-host, fine-tuning, edge/mobile, veri kontrolü |
| Gemini Nano | Android/on-device Gemini ailesi | Mobil/on-device AI özellikleri |

## Gemini modelleri

Gemini API docs snapshot'inda ana model aileleri:

| Model | Ne için? | Not |
| --- | --- | --- |
| Gemini 3 Pro Preview | En güçlü reasoning, multimodal, agentic/vibe-coding | Preview; production'da dikkatli kullan. |
| Gemini 3 Flash Preview | Hız/olcek + frontier zeka dengesi | Preview; agent loop ve multimodal islerde dusunulur. |
| Gemini 2.5 Pro | GA, kompleks reasoning/coding/multimodal | 1M context, thinking, function calling, code execution. |
| Gemini 2.5 Flash | GA, fiyat/performans | Düşük latency, yüksek hacim, thinking budget. |
| Gemini 2.5 Flash-Lite | GA, en ucuz/hızlı işler | Extraction, classification, yüksek throughput. |
| Gemini 2.0 Flash / Flash-Lite | GA ama migration takvimine dikkat | Yeni projede 2.5/3 tarafina bak. |

Gemini 3 Pro / Flash tarafında preview ibaresi önemli. Google docs, model version pattern'lerini `stable`, `preview`, `latest`, `experimental` diye ayiriyor. Production'da mümkünse stable/specific model id kullan.

## Gemini API

Gemini API, Google AI for Developers üzerinden Gemini modellerini kullanmani sağlar.

API key:

```text
Google AI Studio -> API Keys
```

Ortam değişkenleri:

```bash
GEMINI_API_KEY=...
# veya
GOOGLE_API_KEY=...
```

Google docs'a göre ikisi de desteklenir; ikisi birden varsa `GOOGLE_API_KEY` oncelikli olabilir.

JavaScript örneği:

```ts
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const response = await ai.models.generateContent({
  model: "gemini-2.5-flash",
  contents: "Explain AI-native development in 3 bullets.",
});

console.log(response.text);
```

Gemini API endpoint mantığı:

- `generateContent`: Standart istek/cevap.
- `streamGenerateContent`: Streaming.
- Live API: Realtime/sesli veya interaktif deneyimler.
- Embeddings, function calling, structured output, code execution, search grounding gibi capabilities.

## Google AI Studio

Google AI Studio:

- Prompt deneme yeri.
- Model secip hızlı test etme aracı.
- Gemini API key yonetimi.
- Prototipten koda gecis noktası.

Ne zaman kullanılır?

- "Bu prompt Gemini 2.5 Flash'ta nasıl davranir?"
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
| Başlangıç | Daha hızlı, API key | Cloud project, billing, IAM |
| Auth | API key | Service account / Google Cloud auth |
| UI | Google AI Studio | Vertex AI Studio |
| Endpoint | `generativelanguage.googleapis.com` | `aiplatform.googleapis.com` |
| Enterprise controls | Daha sinirli | VPC, IAM, data residency, monitoring, MLOps |
| Uygunluk | Prototip, app geliştirme | Production, enterprise, regulated workloads |

Kısa karar:

```text
Hizli gelistirme/prototip:
  Gemini API + AI Studio

Kurumsal production:
  Vertex AI
```

Vertex AI ayrıca Model Garden, model evaluation, monitoring, tuning/deployment ve enterprise operasyon tarafını da kapsar.

## Gemini Code Assist

Gemini Code Assist, Google'in IDE içindeki coding assistant urunudur.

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
- Debug/anlama/dokümantasyon yardimi
- Diff view ile değişikliği kabul etme
- Source citation / recitation kontrolleri
- `.aiexclude` veya `.gitignore` ile context dislama

Edition'lar:

- Gemini Code Assist for individuals
- Standard
- Enterprise

Enterprise tarafında code customization gibi org private codebase'e göre daha ozellestirilmis deneyimler gelir.

## Gemini Code Assist agent mode

Gemini Code Assist agent mode, VS Code içinde Gemini CLI'nin bir alt kumesini IDE chat'e tasir.

Google docs'a göre VS Code agent mode'da su Gemini CLI yeteneklerinin bir bolumu vardir:

- MCP servers
- `/memory`
- `/stats`
- `/tools`
- `/mcp`
- Yolo mode
- grep, terminal, file read/write gibi built-in tools
- Web search
- Web fetch

Bu, Cursor/Codex/Claude Code tarzina daha yakin agentik coding deneyimi demektir. Yine de IDE içindeki agent mode ile full terminal Gemini CLI birebir aynı olmak zorunda değil.

## Gemini CLI

Gemini CLI, terminalde çalışan open-source AI agent'tir.

Ana özellik:

```text
ReAct loop + built-in tools + local/remote MCP servers
```

Yani:

- Plan yapar.
- Tool kullanir.
- Sonucu gozlemler.
- Tekrar hareket eder.

Kullanım alanlari:

- Bug fix
- Feature implementation
- Test coverage arttirma
- Repo analizi
- Deep research
- Task management
- Yerel dosya/terminal işleri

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

## Gemini CLI ruleset örneği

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

Gemma, Google'in open-weight model ailesidir. Gemini gibi kapali API modeli değil; indirip kendi ortaminda çalıştırabileceğin, fine-tune edebilecegin, deploy edebilecegin modellerdir.

Gemma docs snapshot'ina göre:

| Aile | Ne için? |
| --- | --- |
| Gemma 3 | Text + image input, 128K context, 140+ dil, function calling, 270M/1B/4B/12B/27B gibi boyutlar |
| Gemma 3n | Phone/laptop/tablet gibi cihazlar için optimize, audio + vision + text, 32K context, MatFormer/PLE optimizasyonlari |
| CodeGemma | Coding odakli hafif model ailesi |
| PaliGemma 2 | Vision-language / image processing fine-tuning |
| ShieldGemma 2 | Safety evaluation / policy classifier |
| EmbeddingGemma | Embedding/retrieval işleri |

Gemma iyi olduğu yerler:

- Local/self-host inference
- Edge/mobile/on-device
- Fine-tuning
- Veri kontrolü
- Ucuz batch işler
- Özel domain model denemeleri

Gemma zayif kalabilecegi yerler:

- En zor frontier reasoning
- Çok uzun agentic coding workflow
- Google servisleriyle hazır production integration
- Managed enterprise controls

Bu islerde Gemini API veya Vertex AI daha uygun olabilir.

## Gemini vs Gemma

| Konu | Gemini | Gemma |
| --- | --- | --- |
| Model tipi | Proprietary / API veya Google urunleri | Open-weight |
| Nerede çalışır? | Google API, AI Studio, Vertex AI, Google urunleri | Local, self-host, Kaggle, Hugging Face, Vertex Model Garden |
| En iyi olduğu yer | Frontier multimodal/reasoning, production API, Google ecosystem | Local deployment, customization, edge, research |
| Fine-tune | API/Vertex capabilities'e göre | Kendin tune/deploy edebilirsin |
| Kontrol | Daha az model ici kontrol, daha çok managed servis | Daha çok deployment/model kontrolü |
| Operasyon | Google yönetir | Sen veya hosting provider yönetir |

Kısa:

```text
Gemini = kullan, API ile hizli guclu model al.
Gemma = indir/host et, kontrol ve ozellestirme kazan.
```

## Gemini Nano

Gemini Nano, Android/on-device deneyimler için dusunulur. Gemma gibi "indirip her yerde kullan" modelinden ziyade Android ekosistemi içindeki on-device Gemini kapasitesi olarak bakmak daha doğru.

Ne zaman dusunulur?

- Mobil cihazda offline/low-latency AI.
- Privacy-sensitive local inference.
- Android uygulama özellikleri.

Gemma 3n de cihaz ustu AI için önemli ama kategorileri farklı:

```text
Gemini Nano = Android/Gemini on-device urun yolu
Gemma 3n    = open-weight, mobile/edge optimize model
```

## Google tarafında AI-native stack nasıl seçilir?

### Hızlı prototip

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

## Gemini tarafında prompt ve context notlari

Gemini modelleri uzun context ve multimodal input tarafında güçlü olabilir. Ama uzun context coplugu aynı problem.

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

Gemini 3 Pro ve sonrasi için Google migration docs temperature default degerinin korunmasini oneriyor. Yani eski modellerdeki "temperature'i dusur, daha deterministik olsun" refleksi her zaman doğru olmayabilir. Model ailesine göre docs'u kontrol et.

## Dikkat edilecekler

- AI Studio hızlı başlangıç için iyi ama production governance için Vertex AI düşün.
- Gemini Code Assist IDE assistant; Gemini CLI terminal agent.
- Gemini CLI MCP destekler, yani Claude/Codex tarafindaki MCP mantigina benzer entegrasyonlar kurulabilir.
- Gemma open-weight; Gemini API ile aynı sey değil.
- Gemma factual assistant gibi kullanilacaksa hallucination ve source grounding yine gerekir.
- Code Assist output'u yine review/test ister; Google docs da hatali output riskini belirtir.
- `.aiexclude`, `.gitignore`, `.geminiignore` ve context settings ile hassas dosyaları disla.

## Kısa oz

- Gemini API: Google modellerine hızlı API erisimi.
- Google AI Studio: prompt playground + API key yonetimi.
- Vertex AI: enterprise production/MLOps/governance.
- Gemini Code Assist: IDE coding assistant.
- Gemini CLI: terminal agent, ReAct + tools + MCP.
- Gemma: open-weight model ailesi, local/self-host/fine-tune.
- Gemini Nano: Android/on-device Gemini yolu.

Eğer Gemini CLI veya benzer bir agent aracı için local MCP kullanıyorsan, bir sonraki adım çoğu zaman bu tool'u remote erişime açmak olur. O noktada [MCP Server Host Etme](./22-mcp-server-hosting/) sayfasındaki Streamable HTTP ve deploy notları devreye girer.

Terminalde çalışan agent araçlarının daha geniş kıyasını istiyorsan [Terminal Agent Araçları](./23-terminal-agent-araclari/) sayfasına geç. Editör merkezli araçlar için ise [IDE-First Araçlar](./24-ide-first-araclari/) sayfasına bak.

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
