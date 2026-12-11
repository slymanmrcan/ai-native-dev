# AI-Native Field Guide & Harness

Genel "AI 101" teorisi ve çabuk bayatlayan model listeleri yerine, **coding agent'ların gerçek projelerde nasıl patladığına** ve bunları **deterministik kod/hook/CI kapılarıyla nasıl durduracağınıza** odaklanan saha rehberi ve çalışan araç seti.

## Repoda ne var?

1. **Agent Failure Modes (`src/content/docs/failure-modes/`)**: Reward hacking, silent regression, blast-radius creep, context rot, hook infinite loop ve indirect prompt injection vakaları.
2. **Guardrail & Hook Cookbook (`examples/cookbook/`)**: Sıfır bağımlılıklı çalışan `PreToolUse` guard, circuit-breaker'lı `Stop` kalite kapısı, PR anti-cheat/diff budget denetçisi, context token audit script'i ve allowlist'li stdio MCP server.
3. **Legacy / Brownfield Örneği (`examples/legacy-app/`)**: Testi olmayan dağınık bir checkout API'sinin (`before/`) legacy HTTP kontratı bozulmadan characterization testleri ve strangler seam ile güvenli düzeltilmesi (`after/`).
4. **Multi-Tool Repo Harness CLI (`tools/harness-sync/`)**: Tek bir `.agent-harness/` kaynağından `AGENTS.md`, `CLAUDE.md`, `.claude/settings.json`, `.cursor/rules/*.mdc`, `GEMINI.md` ve `.geminiignore` üreten ve CI'da drift yakalayan CLI.

## Hızlı çalıştırma

```bash
npm ci
npm test                 # Cookbook, Harness CLI ve Legacy App testleri (sıfır dış servis)
npm run harness:check    # Multi-tool config senkron/drift kontrolü
npm run audit:context    # Repo context token ve ignore denetimi
npm run dev              # Starlight doküman sitesi (yerel önizleme)
npm run build            # Statik üretim derlemesi (dist/)
```
