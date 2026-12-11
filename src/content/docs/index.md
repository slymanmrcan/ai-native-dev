---
title: "AI-Native Field Guide & Harness"
description: "Coding agent patlama senaryoları, çalışan guardrail tarifleri, legacy refactor protokolü ve multi-tool config sync CLI."
---

Bu repo genel bir "LLM 101" ansiklopedisi değil. Model isimleri her ay değişir; ama **agent'ların kod tabanında nasıl hata yaptığı** ve bu hataların **deterministik mühendislik kapılarıyla nasıl engellendiği** kalıcıdır.

Buradaki her rehber, repo içinde doğrudan çalıştırabileceğin testli bir script veya örnek uygulama ile eşleşir.

## 4 Ana Modül

| Modül | Çözdüğü Gerçek Problem | Çalışan Kod |
| --- | --- | --- |
| **[1. Agent Failure Modes](/failure-modes/)** | Agent'ların sessizce test silmesi, kontrat kırması, sonsuz döngüye girmesi ve secret sızdırması | Her vaka savunma tarifine bağlanır |
| **[2. Guardrail Cookbook](/cookbook/hooks/)** | "Prompt'a yazdım ama yine de yaptı" sorununa karşı deterministik hook, CI ve MCP kapıları | `examples/cookbook/` |
| **[3. Legacy / Brownfield](/brownfield/protokol/)** | Sıfırdan todo app değil; testsiz, dağınık, gizli kontratlı eski projede güvenli agent çalışması | `examples/legacy-app/` |
| **[4. Multi-Tool Harness](/harness/mimari/)** | Ekipte Claude Code, Codex, Cursor ve Gemini CLI config'lerinin birbirinden kopup çürümesi | `tools/harness-sync/` |

## 30 Saniyede Dene

Tüm örnekler sıfır dış bağımlılıkla (yalnızca Node.js) çalışır:

```bash
# Tüm cookbook, harness CLI ve legacy characterization testlerini çalıştır
npm test

# Tek kaynaktan üretilen multi-tool config'lerde drift var mı kontrol et
npm run harness:check

# Bu reponun agent context ağırlığını ve ignore açıklarını tara
npm run audit:context
```

## Temel İlke

> Prompt bir **tavsiye**dir; hook, schema, allowlist, characterization testi ve CI check ise **sözleşme**dir. Agent'a güvendiğin kadar değil, doğrulayabildiğin kadar yetki ver.
