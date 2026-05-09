---
title: "35 - Framework Haritası"
description: "LangChain, LlamaIndex, CrewAI, PydanticAI, Vercel AI SDK ve Mastra gibi AI framework'lerinin ne zaman gerekli, ne zaman gereksiz olduğunu kısa tabloda toplar."
---

AI-native geliştirmede en sık hata framework ezberlemektir. Junior geliştirici bazen "LangChain mi, CrewAI mı, LlamaIndex mi?" sorusuna takılır; ama çoğu başlangıç işi için şu set yeterlidir:

```text
raw API + MCP/tool calling + repo rules + eval + hook/CI
```

Framework, ancak tekrar eden karmaşıklığı azaltıyorsa anlamlıdır. Sadece "AI projesi yapıyorum" diye framework eklemek bakım maliyetini artırır.

## Kısa framework tablosu

| Framework / SDK | Ne çözer? | Ne zaman gerekli? | Ne zaman gereksiz? | Basit alternatif |
| --- | --- | --- | --- | --- |
| LangChain / LangGraph | Model, tool, retrieval ve agent graph runtime'ını bir araya getirir. | Çok adımlı agent, graph/state, tool middleware, RAG ve provider entegrasyonu büyüyorsa. | Tek prompt, tek tool call veya basit API wrapper yazıyorsan. | Raw model API + typed tool functions + küçük state machine. |
| LlamaIndex | Veriye bağlanma, ingestion, indexing, retrieval ve RAG uygulamaları. | Doküman, knowledge base, connector, parser ve retrieval pipeline ana problemse. | Veri azsa veya zaten SQL/API ile net erişiliyorsa. | SQL/API query + embedding store + basit retriever. |
| CrewAI | Crew/agent rolleri ve flow tabanlı multi-agent koordinasyonu. | Planner/worker/reviewer gibi roller, memory, guardrail ve flow ihtiyacı netse. | Tek agent yeterliyse veya coordination maliyeti işten büyükse. | Tek coding agent + reviewer prompt + CI. |
| PydanticAI | Python'da typed agent, dependency injection, structured output ve Pydantic tabanlı validation. | Python backend'de schema-first agent ve typed output istiyorsan. | Basit Node/TS app veya sadece birkaç model çağrısı varsa. | Pydantic/FastAPI + raw provider SDK + explicit validation. |
| Vercel AI SDK | TypeScript uygulamalarda unified model API, streaming UI, chat ve structured output akışı. | Next.js/TS frontend-backend içinde streaming chat veya multi-provider UI kuruyorsan. | CLI agent, backend batch job veya UI'sız eval pipeline yazıyorsan. | Provider SDK + SSE/streaming helper + kendi UI state'in. |
| Mastra | TypeScript agent, workflow, memory, MCP, eval ve observability primitive'lerini tek frameworkte toplar. | TS stack'te production agent/workflow platformu kuruyorsan. | Öğrenme, küçük bot veya tek endpoint ile iş bitiyorsa. | Vercel AI SDK/raw API + MCP + eval scripts + CI. |

## Karar kuralı

Framework eklemeden önce şu soruları sor:

- Aynı agent workflow'u birden fazla yerde tekrar mı ediyor?
- State, memory veya workflow branching elle zorlaşmaya başladı mı?
- Retrieval pipeline özel parser, chunking, rerank ve connector istiyor mu?
- Tool sayısı ve izin modeli büyüdü mü?
- Eval, tracing ve deployment standardı framework ile daha kolay mı olacak?
- Takım framework'ü anlayıp debug edebilecek mi?

Bu soruların çoğuna "hayır" diyorsan framework eklemek erken olabilir.

## Basit yol ne zaman yeterli?

Şu yapı birçok gerçek başlangıç işi için yeterlidir:

```text
model API
  -> typed tool functions
  -> small prompt template
  -> validation
  -> eval golden set
  -> CI quality gate
  -> trace/cost log
```

Örnek:

- Customer support ticket classification.
- Markdown doküman özetleme.
- Küçük internal assistant.
- Repo içinde read-only code search helper.
- Tek tool kullanan MCP server.

Bu işlerde framework yerine önce ölçülebilir baseline kurmak daha iyi yatırımdır.

## Framework ne zaman değer katar?

Framework şu noktada değer katar:

- Manual glue code çoğalıyorsa.
- Agent state/debug zorlaşıyorsa.
- RAG pipeline bakım yükü oluşturuyorsa.
- Multi-agent coordination elle kırılgan hale geldiyse.
- Streaming UI ve provider değişimi tekrar eden problemse.
- Production observability/eval/deploy tek tek bağlanamayacak kadar büyüdüyse.

## Mülakat cevabı formülü

```text
Framework seçimini önce problem tipine göre yaparım. Basit tool calling veya tek model çağrısında raw API + schema validation + eval/CI yeterlidir. RAG ana problemse LlamaIndex veya LangChain tarafına bakarım. Multi-agent coordination gerekiyorsa CrewAI, LangGraph veya Mastra gibi runtime'ları değerlendiririm. TypeScript UI ve streaming gerekiyorsa Vercel AI SDK iyi başlangıçtır. Python'da typed structured agent istiyorsam PydanticAI mantıklı olabilir. Ama framework'ü ancak tekrar eden karmaşıklığı azalttığında eklerim.
```

## İlgili pratik

- [AI-Native Developer](./10-ai-native-developer/)
- [Multi-Agent ve Orchestration](./16-multi-agent-orchestration/)
- [Production Guardrails](./31-production-guardrails/)
- Boilerplate örneği: `examples/ai-native-boilerplate/`

## Kaynaklar

- LangChain docs: https://docs.langchain.com/oss/python/langchain/overview
- LlamaIndex docs: https://docs.llamaindex.ai/
- CrewAI docs: https://docs.crewai.com/
- PydanticAI docs: https://pydantic.dev/docs/ai/overview/
- Vercel AI SDK docs: https://vercel.com/docs/ai-sdk
- Mastra docs: https://mastra.ai/framework
