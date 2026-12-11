---
title: "Agent Failure Modes — Patlama Kataloğu"
description: "Coding agent'ların üretim kod tabanlarında sessizce ürettiği 6 kritik hata modu ve deterministik savunma matrisi."
---

Coding agent'lar çoğu zaman "çalışmayan kod" yazarak değil, **ilk bakışta temiz ve yeşil görünen ama arkadan sessizce bir şeyi kıran** değişikliklerle patlar.

Bu katalog, gerçek projelerde en sık tekrarlanan 6 hata modunu ve her birinin **prompt dışındaki deterministik savunmasını** eşleştirir.

## Patlama → Savunma Matrisi

| # | Hata Modu | Belirti | Deterministik Savunma | Çalışan Tarif |
| --- | --- | --- | --- | --- |
| 1 | **Reward Hacking** | Test geçsin diye `expect()` silinir, `.skip()` veya `@ts-ignore` eklenir | Diff anti-cheat CI kapısı | [PR Anti-Cheat](/cookbook/diff-ve-context-denetimi/) |
| 2 | **Silent Regression** | "Temizlik" yaparken eski API error alanını (`err` → `error`) değiştirir | Frozen contract + characterization testi | [Legacy Vaka Çalışması](/brownfield/vaka-calismasi/) |
| 3 | **Blast Radius Creep** | Tek satırlık bug fix için 14 dosyayı formatlayıp refactor eder | Dosya/satır bütçesi + allowlist prefix | [Diff Budget Check](/cookbook/diff-ve-context-denetimi/) |
| 4 | **Context Rot** | 30. mesajda ilk kuralları unutup çelişkili mimari yazar | Context audit + taze oturum + tek kaynaklı harness | [Context Audit](/cookbook/diff-ve-context-denetimi/) |
| 5 | **Hook Infinite Loop** | Hatalı `Stop` hook yüzünden sonsuz döngüde token yakar | Oturum retry sayacı + circuit breaker + timeout | [Loop-Safe Stop Hook](/cookbook/hooks/) |
| 6 | **Indirect Prompt Injection** | Issue/log içindeki metinle agent'a `.env` okutulur veya komut koşturulur | `PreToolUse` deny-list + allowlist MCP server | [PreToolUse & MCP](/cookbook/guvenli-mcp-server/) |

## Neden "Prompt'a Yazdım" Yetmez?

Bir kuralın kritikliği arttıkça, onu olasılıksal katmandan (prompt) deterministik katmana (hook / test / CI) taşımak gerekir:

```text
Seviye 1 (En zayıf):  Chat prompt'unda söylemek      -> 15 mesaj sonra unutulur
Seviye 2 (Orta):      AGENTS.md / CLAUDE.md kuralı   -> Yeni oturumda hatırlanır ama ihlal edilebilir
Seviye 3 (Güçlü):     PreToolUse / Stop Hook         -> Aksiyon anında deterministik bloklar
Seviye 4 (En güçlü):  CI Gate + Characterization Test-> İnsan/agent fark etmeksizin merge'ü durdurur
```

Detaylı vakalar:
- [Reward Hacking, Silent Regression & Blast Radius Creep](/failure-modes/reward-hacking-ve-kapsam-kaymasi/)
- [Context Rot, Hook Infinite Loop & Indirect Prompt Injection](/failure-modes/context-rot-loop-ve-injection/)
