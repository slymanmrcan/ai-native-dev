---
title: "29 - LLM Eval & Testing Pipeline"
description: "LLM davranışını golden set, metrik, CI ve dashboard ile ölçme; prompt/model değişimlerinde regresyonu yakalama."
---

Bu sayfa, "prompt daha iyi hissettiriyor mu?" yerine "gerçekten daha iyi mi?" sorusunu ölçmek için yazıldı. Eval yoksa model, prompt ve tool değişimi çoğu zaman hissiyata kalır.

Eval ve güvenlik birlikte düşünülürse daha iyi çalışır. Güvenlik için [LLM Güvenliği & OWASP Top 10](./30-llm-guvenlik-owasp/) sayfasına da bak.

## Neden eval gerekir?

- Prompt değiştiğinde davranış değişmiş mi, bunu görürsün.
- Model upgrade edildiğinde regression yakalarsın.
- Tool schema veya MCP akışı değiştiğinde agent kalitesini ölçersin.
- RAG retriever değiştiğinde kaynak sadakatini ve hallucination riskini izlersin.

Kısacası: his değil, ölçüm.

## Eval türleri

| Tür | Ne ölçer? | Ne zaman kullanılır? |
| --- | --- | --- |
| Golden set | Bilinen input ile beklenen output veya davranış | Prompt/model değişiminde regression kontrolü |
| Unit-style eval | Structured output, extraction, classification doğruluğu | JSON schema, routing, tool input/output |
| RAG eval | Retrieval kalitesi ve kaynak sadakati | Doküman arama, internal knowledge base |
| Agent eval | Tool seçimi, step sayısı, diff kalitesi, test sonucu | Coding agent ve multi-agent workflow |
| Human eval | Okunabilirlik, ürün uyumu, risk | Final review, müşteri facing çıktı |
| Cost/latency eval | Token, süre, request başı maliyet | Production scaling ve model routing |

## Temel metrikler

| Metrik | Ne anlatır? | İyi pratik |
| --- | --- | --- |
| Pass@1 / Pass@k | Doğru cevap veya çalışan kod oranı | K=1 deterministik, K=3 yaratıcı görevler |
| Hallucination rate | Kaynaksız veya uydurma iddia oranı | Factual task'larda mümkün olduğunca düşük |
| Latency p50/p95 | Kullanıcı deneyimi ve timeout riski | Agent loop'ta p95'i izlemek gerekir |
| Cost / request | Token ve tool call maliyeti | Routing ve cache ile optimize edilir |
| Tool call success | Schema uyumu ve permission hataları | MCP/tool tasarımının kalitesini gösterir |
| Regression delta | Yeni versiyon ile eski versiyon farkı | CI'da kırmızı çizgi olarak kullanılır |

## Araçlar

| Araç | Güçlü yan | Zayıf yan | Ne zaman seçilir? |
| --- | --- | --- | --- |
| Braintrust | Dataset, scoring, CI, dashboard, model karşılaştırma | Ücretli, kurumsal odaklı | Takım standardı kuracaksan |
| Langfuse | Tracing + eval + cost + prompt versioning | Self-host bakımı gerekir | Observability ile eval tek yerde olsun istiyorsan |
| Ragas / DeepEval | RAG faithfulness ve LLM-as-judge akışları | Judge maliyetli ve biased olabilir | RAG pipeline'ın varsa |
| Custom script + JSON | Tam kontrol, düşük bağımlılık | Dashboard ve scoring'i sen yazarsın | Hızlı başlangıç ve hafif kurulum için |

İyi başlangıç modeli genelde şu olur:

```text
Custom golden set script + CI + Langfuse veya Braintrust dashboard
```

## Eval pipeline adımları

1. Golden set oluştur: 20-100 gerçek task veya input.
2. Scoring fonksiyonu yaz: exact match, schema validation, test exit code, gerekirse judge.
3. Runner script yaz: prompt/model versiyonunu al, seti koştur, sonucu JSON'a yaz.
4. CI'a bağla: PR'da eski ve yeni sonucu karşılaştır, regression varsa blokla.
5. Dashboard veya trace'e gönder: latency, cost, pass@k trendini izle.

## Golden set örneği

Golden set "genel güzel cevap" listesi değil, gerçek ürün davranışını temsil eden küçük test koleksiyonudur.

```json
[
  {
    "id": "invoice-total-001",
    "kind": "extract",
    "input": "Invoice total is $128.40 including VAT.",
    "expected": {
      "total": 128.4,
      "currency": "USD",
      "taxIncluded": true
    }
  },
  {
    "id": "support-routing-001",
    "kind": "classify",
    "input": "I was charged twice after upgrading my plan.",
    "expected": {
      "category": "billing",
      "priority": "high"
    }
  }
]
```

Coding agent eval'lerinde expected output her zaman text olmayabilir. Bazen başarı ölçütü şudur:

- Test geçti mi?
- Diff beklenen dosya sınırında mı?
- Public API değişmedi mi?
- Security scan temiz mi?
- Runtime davranışı korunuyor mu?

## Örnek runner

```ts
import { execSync } from "node:child_process";
import fs from "node:fs";

type TestCase = {
  id: string;
  prompt: string;
  expectedFile: string;
  testCmd?: string;
};

const cases: TestCase[] = JSON.parse(
  fs.readFileSync("evals/golden-set.json", "utf-8")
);

const results = [];
let passed = 0;

for (const c of cases) {
  const output = execSync(`node agent-cli.js --prompt ${JSON.stringify(c.prompt)}`, {
    encoding: "utf-8",
  });

  let score = 0;
  if (c.testCmd) {
    try {
      execSync(c.testCmd, { stdio: "pipe" });
      score = 1;
    } catch {
      score = 0;
    }
  } else {
    const expected = fs.readFileSync(c.expectedFile, "utf-8").trim();
    if (output.trim() === expected) score = 1;
  }

  passed += score;
  results.push({ id: c.id, score });
}

const report = {
  total: cases.length,
  passed,
  passAt1: passed / cases.length,
  results,
};

fs.writeFileSync("evals/report.json", JSON.stringify(report, null, 2));
console.log(`Pass@1: ${report.passAt1.toFixed(2)} (${passed}/${cases.length})`);

if (report.passAt1 < 0.85) process.exit(1);
```

## CI örneği

```yaml
name: eval

on:
  pull_request:

jobs:
  eval:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npm run eval
```

## Judge rubric örneği

LLM-as-judge kullanacaksan rubric açık olmalı:

```text
Score 1.0:
- Cevap doğru.
- Kaynak/dosya kanıtı var.
- İstenen format korunmuş.
- Uydurma iddia yok.

Score 0.5:
- Ana fikir doğru ama eksik kanıt veya küçük format hatası var.

Score 0.0:
- Yanlış cevap, hallucination, schema dışı çıktı veya güvenlik ihlali.
```

Judge tek başına kapı olmamalı. Deterministik test, schema validation ve insan review ile birlikte kullanılmalı.

## Sık yapılan hatalar

| Hata | Neden riskli? | Çözüm |
| --- | --- | --- |
| Eval seti yok | Regression kaçırılır | Gerçek task'lardan golden set yap |
| Sadece LLM-as-judge | Pahalı ve tutarsız | Deterministik test + judge birlikte kullan |
| Latency/cost ölçmeme | Prod'da sürpriz fatura ve timeout | Her run'da metrik logla |
| CI threshold yok | Kötü prompt merge olur | Pass@1 eşiği koy |
| Prod PII ile eval | Compliance sorunu yaratır | Sentetik veya maskeli veri kullan |
| Golden set'i hiç güncellememek | Ürün değiştikçe eval bayatlar | Gerçek incident ve regression'lardan case ekle |

## Kısa özet

- Eval, hissiyat değil ölçümdür.
- Golden set + scoring + CI = production standardı.
- Pass@k, latency, cost ve tool success temel metriklerdir.
- Judge tek başına yeterli değildir.

## Bağlantılar

- [LLM Nasıl Çalışır ve Eğitilir?](./09-llm-calisma-egitim/)
- [Quality Guard Playbook](./05-quality-guard-playbook/)
- [LLM Güvenliği & OWASP Top 10](./30-llm-guvenlik-owasp/)
- [Production Guardrails](./31-production-guardrails/)
- Boilerplate eval örneği: `examples/ai-native-boilerplate/evals/golden-set.json`
