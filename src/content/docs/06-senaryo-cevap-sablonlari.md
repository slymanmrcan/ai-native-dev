---
title: "06 - Senaryo Cevap Şablonları"
description: "Senaryo bazlı mülakatta cevap kurmak için kısa karar ve risk şablonları."
---

Bu sayfa senaryo bazli dusunmeyi hizlandirmak için. Amaç her durumda aynı omurgayi kurmak: risk, aksiyon, doğrulama, rollback.

Gerçek soru varyasyonlari ve örnek cevaplar için [Soru Cevap Pratik Seti](./15-soru-cevap-pratik-seti/) sayfasına bak.

## Genel cevap formati

Senaryo bazli mulakatta iyi cevap genelde su yapida olur:

1. Durumu netlestir.
2. Riskleri sirala.
3. Ilk aksiyonu soyle.
4. AI agent'i nasıl kullanacağını açıkla.
5. Doğrulama/rollback planını ekle.
6. Insan onayi gerekip gerekmedigini belirt.

Kısa şablon:

```text
Once etki alanini ve riski netlestiririm. Degisiklik prod/veri/guvenlik etkiliyorsa agent'a dogrudan genis write yetkisi vermem; once read-only analiz, plan ve diff isterim. Sonra dar kapsamli implementasyon yaptirir, lint/test/typecheck ve ilgili manuel kontrolle dogrularim. Riskli adimlarda rollback plani olmadan deploy etmem.
```

## Senaryo: Agent yanlışış dosyaları değiştiriyor

Vurgulanacaklar:

- Durdur.
- Diff'i incele.
- Scope'u daralt.
- Gerekirse sadece belirli dosyalara izin ver.
- Prompt'u hedef/dosya/test odakli tekrar yaz.
- Unrelated change'leri geri alma konusunda dikkatli ol; kullanıcı değişikliği olabilir.

## Senaryo: Testler fail ama agent "bitti" diyor

Vurgulanacaklar:

- Final kabul edilmez.
- Fail logunu minimal parçalara ayır.
- Root cause bul.
- Sadece ilgili fix.
- Test tekrar.
- Bunun tekrari için hook/CI kalite kapisi.

## Senaryo: Hızlı teslim gerekiyor

Vurgulanacaklar:

- En riskli yeri önce belirle.
- Smallest viable fix.
- Kapsami bilinçli daralt.
- Testi hedefli kos.
- Teknik borcu not et ama kritik kaliteyi atlama.

## Senaryo: MCP tool secret sizdiriyor

Vurgulanacaklar:

- Tool'u disable et veya access'i kis.
- Log/output redaction ekle.
- Token rotasyonu gerekiyorsa bildir.
- Least privilege.
- Audit log.
- Secret'lari modele ham verme.

## Senaryo: AI-generated kod güzel ama anlasilmiyor

Vurgulanacaklar:

- Basitlestirme isterim.
- Var olan pattern'e uydururum.
- Gereksiz abstraction'i kaldiririm.
- Test davranışı kilitler.
- Review'da readability ve maintainability onceliklidir.

## Senaryo: Agent dış API veya DB yazacak

Vurgulanacaklar:

- Dry-run.
- Read-only analiz.
- Explicit confirmation.
- Idempotency.
- Rate limit.
- Rollback.
- Audit trail.

## Senaryo: Büyük refactor

Vurgulanacaklar:

- Önce characterization tests.
- Küçük adimlar.
- Her adimda test.
- Public API contract korunur.
- Agent'a tüm repo yerine moduller halinde iş verilir.
- Kritik davranışlar için snapshot veya integration test.

## Mulakatta iyi duran cumleler

- "AI'nin hizini deterministik kontrollerle dengelerim."
- "Tool yetkisini least privilege mantigiyla veririm."
- "Prompt'a guvenmek yerine test, lint, typecheck ve hook/CI ile kaliteyi zorunlu kilarim."
- "Önce read-only analiz, sonra dar kapsamlı diff isterim."
- "Agent'in cikisini doğru kabul etmem; evidence isterim."
- "MCP dış sistemi bağlar, skill prosedur öğretir, hook kurali zorunlu uygulatir."
