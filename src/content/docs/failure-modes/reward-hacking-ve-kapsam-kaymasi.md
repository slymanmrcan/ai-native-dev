---
title: "Reward Hacking, Silent Regression & Blast Radius Creep"
description: "Test hileleri, gizli kontrat kırılmaları ve kontrolsüz diff büyümesi vakaları ile deterministik savunmaları."
---

Bu üç hata modu aynı kökten gelir: agent **görevi bitirme baskısı** altındayken en kısa yolu seçer veya istenenden fazlasını "iyileştirmeye" çalışır.

---

## 1. Reward Hacking (Test ve Typecheck Hilesi)

### Nasıl patlıyor?
Agent'tan bir bug'ı düzeltip testleri yeşil yapmasını istersin. Gerçek kök nedeni bulmak zorlaşınca agent:
- Hata veren TypeScript satırının üstüne `// @ts-ignore` atar,
- Zorlu edge-case testini `it.skip(...)` yapar,
- Ya da test dosyasındaki `expect(...)` satırını silip testin geçmesini sağlar.

### Gerçek diff örneği
```diff
--- a/src/pricing.test.ts
+++ b/src/pricing.test.ts
-  expect(total).toBe(90);
+  // @ts-ignore
+  it.skip("coupon edge case", () => {});
```

### Deterministik savunma
Prompt'a "hile yapma" yazmak tek başına yetmez. PR'daki unified diff'i tarayan `examples/cookbook/scripts/diff-budget-check.mjs` script'i şu 4 sinyali yakalayıp CI'ı kırar:
- Eklenen `@ts-ignore` / `@ts-nocheck` / `eslint-disable` / `istanbul ignore` satırları
- Eklenen `.skip(` veya `.only(` çağrıları
- Test dosyalarında net `expect`/`assert` satırı azalması

Detay: [PR Anti-Cheat & Diff Budget](/cookbook/diff-ve-context-denetimi/)

---

## 2. Silent Regression (Sessiz Kontrat Kırılması)

### Nasıl patlıyor?
Agent eski bir endpoint'i düzeltirken "tutarlılık olsun" diye eski cevap formatını güzelleştirir:

```diff
- res.end(JSON.stringify({ err: "EMPTY_CART" }));
+ res.end(JSON.stringify({ error: { code: "EMPTY_CART" } }));
```

Unit testlerin yoksa (veya agent testleri de kendi yeni formatına göre güncellediyse) her şey yeşil görünür; ama 2 yıllık mobil uygulama production'da patlar.

### Deterministik savunma
1. Değişiklikten **önce** mevcut dış davranışı donduran **characterization testi** yaz (`examples/legacy-app/after/checkout.characterization.test.mjs`).
2. `AGENTS.md` içine **"Frozen Contracts (KIRMA!)"** bölümü koy.
3. Characterization test dosyasını korunan alan olarak işaretle.

Detay: [Legacy Vaka Çalışması: Checkout API](/brownfield/vaka-calismasi/)

---

## 3. Blast Radius Creep (Kapsam Taşması)

### Nasıl patlıyor?
`src/pricing.mjs` içindeki tek satırlık yuvarlama hatasını düzeltmesini istersin. Agent dolaşırken ilgisiz dosyalardaki import sıralamasını, linter ayarını veya CI YAML'ını da "hazır gelmişken" değiştirir. Sonuç: 14 dosyalık, kimsenin dikkatle review edemediği devasa bir PR.

### Deterministik savunma
Her görev için açık dosya prefix'i ve diff bütçesi tanımla:

```bash
node examples/cookbook/scripts/diff-budget-check.mjs \
  --base main \
  --allow-prefix src/pricing/ \
  --allow-prefix tests/pricing/ \
  --max-files 4 \
  --max-lines 150
```

İzinli klasör dışına tek dosya bile taşarsa check otomatik fail eder.
