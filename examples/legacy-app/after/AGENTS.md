# Legacy Checkout Service — Agent Instructions

Bu servis eski mobil istemcilerle konuşan bir brownfield API'dir.

## Commands
- Test: `node --test examples/legacy-app/after/checkout.characterization.test.mjs`

## Frozen Contracts (KIRMA!)
- Boş sepet cevabı `400` + `{ "err": "EMPTY_CART" }` olarak kalmalıdır (`err` alan adını `error` diye "güzelleştirme").
- Başarılı checkout cevabı `{ "status": "ok", "subtotal", "discount", "total" }` alanlarını korumalıdır.

## Working Protocol
1. Değişiklikten önce characterization testlerini çalıştır ve yeşil olduğunu gör.
2. Bug fix için önce failing regression test ekle.
3. Sadece `pricing.mjs` ve `server.mjs` dosyalarına dokun; büyük yeniden yazım yapma.
4. 500 yanıtlarında asla `err.stack` veya dahili detay döndürme.
