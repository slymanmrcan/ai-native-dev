---
title: 06 - Senaryo Cevap Sablonlari
description: Senaryo bazli mulakatta cevap kurmak icin kisa karar ve risk sablonlari.
---

Bu sayfa senaryo bazli dusunmeyi hizlandirmak icin. Amac her durumda ayni omurgayi kurmak: risk, aksiyon, dogrulama, rollback.

Gercek soru varyasyonlari ve ornek cevaplar icin [Soru Cevap Pratik Seti](./15-soru-cevap-pratik-seti/) sayfasina bak.

## Genel cevap formati

Senaryo bazli mulakatta iyi cevap genelde su yapida olur:

1. Durumu netlestir.
2. Riskleri sirala.
3. Ilk aksiyonu soyle.
4. AI agent'i nasil kullanacagini acikla.
5. Dogrulama/rollback planini ekle.
6. Insan onayi gerekip gerekmedigini belirt.

Kisa sablon:

```text
Once etki alanini ve riski netlestiririm. Degisiklik prod/veri/guvenlik etkiliyorsa agent'a dogrudan genis write yetkisi vermem; once read-only analiz, plan ve diff isterim. Sonra dar kapsamli implementasyon yaptirir, lint/test/typecheck ve ilgili manuel kontrolle dogrularim. Riskli adimlarda rollback plani olmadan deploy etmem.
```

## Senaryo: Agent yanlis dosyalari degistiriyor

Vurgulanacaklar:

- Durdur.
- Diff'i incele.
- Scope'u daralt.
- Gerekirse sadece belirli dosyalara izin ver.
- Prompt'u hedef/dosya/test odakli tekrar yaz.
- Unrelated change'leri geri alma konusunda dikkatli ol; kullanici degisikligi olabilir.

## Senaryo: Testler fail ama agent "bitti" diyor

Vurgulanacaklar:

- Final kabul edilmez.
- Fail logunu minimal parcalara ayir.
- Root cause bul.
- Sadece ilgili fix.
- Test tekrar.
- Bunun tekrari icin hook/CI kalite kapisi.

## Senaryo: Hizli teslim gerekiyor

Vurgulanacaklar:

- En riskli yeri once belirle.
- Smallest viable fix.
- Kapsami bilincli daralt.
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

## Senaryo: AI-generated kod guzel ama anlasilmiyor

Vurgulanacaklar:

- Basitlestirme isterim.
- Var olan pattern'e uydururum.
- Gereksiz abstraction'i kaldiririm.
- Test davranisi kilitler.
- Review'da readability ve maintainability onceliklidir.

## Senaryo: Agent dis API veya DB yazacak

Vurgulanacaklar:

- Dry-run.
- Read-only analiz.
- Explicit confirmation.
- Idempotency.
- Rate limit.
- Rollback.
- Audit trail.

## Senaryo: Buyuk refactor

Vurgulanacaklar:

- Once characterization tests.
- Kucuk adimlar.
- Her adimda test.
- Public API contract korunur.
- Agent'a tum repo yerine moduller halinde is verilir.
- Kritik davranislar icin snapshot veya integration test.

## Mulakatta iyi duran cumleler

- "AI'nin hizini deterministik kontrollerle dengelerim."
- "Tool yetkisini least privilege mantigiyla veririm."
- "Prompt'a guvenmek yerine test, lint, typecheck ve hook/CI ile kaliteyi zorunlu kilarim."
- "Once read-only analiz, sonra dar kapsamli diff isterim."
- "Agent'in cikisini dogru kabul etmem; evidence isterim."
- "MCP dis sistemi baglar, skill prosedur ogretir, hook kurali zorunlu uygulatir."
