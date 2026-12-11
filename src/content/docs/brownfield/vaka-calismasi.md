---
title: "Vaka Çalışması: Checkout API (Öncesi / Sonrası)"
description: "examples/legacy-app üzerinde gizli kontratı koruyarak negatif kupon, yuvarlama ve stack trace bug'larının güvenli çözümü."
---

Bu vaka çalışması soyut bir hikâye değil; repo içindeki `examples/legacy-app/` klasöründe iki sürüm yan yana durur ve aynı test dosyası her iki sürümü karşılaştırarak kanıtlar.

## `before/server.mjs` — Elimizdeki Eski Kod

Dosya: `examples/legacy-app/before/server.mjs`

Tipik bir legacy endpoint'in 4 gerçeği bir arada:
1. **Spagetti yapı:** HTTP body okuma, validasyon, fiyat hesabı ve kupon mantığı tek handler içinde.
2. **Negatif total bug'ı:** 30 TL'lik sepete `FLAT50` uygulanınca `total: -20` dönüyor.
3. **Floating-point drift:** `19.99 * 0.8` yuvarlanmadan `15.992000000000002` dönüyor.
4. **Güvenlik sızıntısı:** Bozuk JSON gelince `500` yanıtında `err.stack` doğrudan client'a basılıyor.
5. **Gizli legacy kontrat:** Eski mobil uygulama boş sepette `400` + `{ "err": "EMPTY_CART" }` ve başarılı yanıtta `{ "status": "ok", "subtotal", "discount", "total" }` bekliyor.

## `after/` — Protokol Uygulandıktan Sonra

Klasör: `examples/legacy-app/after/`

| Dosya | Rolü |
| --- | --- |
| `AGENTS.md` | Frozen contract'ı (`{ err: "EMPTY_CART" }`) ve dokunulabilecek dosyaları kilitler |
| `pricing.mjs` | Strangler seam: Fiyat ve kupon mantığı kuruş (`integer cents`) aritmetiğiyle saf modüle ayrıldı |
| `server.mjs` | Legacy response formatını birebir korur; `INVALID_JSON` için `400` döner, `stack` asla sızdırmaz |
| `checkout.characterization.test.mjs` | `before` ve `after` handler'larını aynı anda koşup kontratın korunduğunu ve bug'ların kapandığını kanıtlar |

## Test Çıktısı Neyi Kanıtlar?

```bash
node --test examples/legacy-app/after/checkout.characterization.test.mjs
```

Bu tek komut 4 şeyi deterministik doğrular:
1. **Characterization:** `before` da `after` da boş sepette `400` + `{ err: 'EMPTY_CART' }` döner (eski mobil uygulama kırılmadı).
2. **Negatif kupon kanıtı:** `before` sürümünde `FLAT50` ile `total === -20` çıktığı kanıtlanır; `after` sürümünde indirim sepet tutarına kırpılır ve `total === 0` olur.
3. **Yuvarlama kanıtı:** `19.99` + `SAVE20` işleminde `subtotal: 19.99`, `discount: 4`, `total: 15.99` çıkar.
4. **Güvenlik kanıtı:** Bozuk JSON'da `before` stack trace sızdırırken (`500`), `after` temiz `400` + `{ err: 'INVALID_JSON' }` döner ve `stack` alanı yoktur.

## Ana Çıkarım

Agent'ı legacy kodda güvenilir yapan şey "daha akıllı model" değil; **kırılmaması gereken kontratı teste kilitlemek** ve **en küçük saf modülü (seam) ayırıp sadece orayı değiştirmektir.**
