---
title: "5 Adımlı Brownfield Protokolü"
description: "Testi olmayan, dağınık ve gizli kontratlı eski kod tabanlarında agent ile kırmadan değişiklik yapma yöntemi."
---

Sıfırdan uygulama yazdırmak (greenfield) kolaydır; çünkü kırılacak mevcut kullanıcı yoktur. Gerçek iş hayatının çoğunluğu ise **testi eksik, kuralları yazılmamış, tuhaf edge-case'lere bağımlı eski (brownfield) repolardır.**

Böyle bir repoya agent'ı doğrudan "şu bug'ı düzelt ve kodu temizle" diye salarsan genelde iki şey olur: ya [Silent Regression](/failure-modes/reward-hacking-ve-kapsam-kaymasi/) üretir ya da 15 dosyayı birbirine katar.

## 5 Adımlı Güvenli Protokol

```text
1. Read-Only Haritalama
   -> 2. Frozen Contract Tespiti
      -> 3. Characterization Test (mevcut davranışı dondur)
         -> 4. Strangler Seam (en küçük izole parça + bug fix)
            -> 5. Diff Budget & Regression Doğrulaması
```

### Adım 1: Read-Only Haritalama
İlk oturumda agent'a **hiçbir dosya değiştirme yetkisi verme**. Sadece şunları çıkar:
- Giriş noktaları (route, job, event listener)
- Dış bağımlılıklar (DB, kuyruk, 3. parti API)
- Mevcut response formatları ve HTTP status code'ları
- Çalışan (veya eksik) test/build komutları

### Adım 2: Frozen Contracts (`AGENTS.md`)
Eski sistemde "çirkin ama müşterinin bağımlı olduğu" davranışları açıkça kilitle:

```markdown
## Frozen Contracts (KIRMA!)
- Boş sepet cevabı `400` + `{ "err": "EMPTY_CART" }` olarak kalmalıdır.
- `err` alan adını `error` diye "güzelleştirme".
```

Agent'lar "temizlik" yapmayı sever. Açıkça yasaklamazsan eski JSON alan adlarını sessizce modernize edip production istemcilerini kırabilir.

### Adım 3: Characterization Test (Altın Davranış Testi)
Tek satır üretim kodu değiştirmeden önce mevcut sistemin **şu an ne yaptığını** belgeleyen testleri yaz ve yeşil olduğunu gör.

> **Sandbox notu:** Agent'ların çalıştığı izole ortamlarda (sandbox / CI container) localhost port bind etmek (`127.0.0.1`) izin hatası verebilir. HTTP handler fonksiyonunu (`handleRequest(req, res)`) server'dan ayırıp in-memory test edebilmek hem hızı 10x artırır hem de agent'ın kendi testini her ortamda koşabilmesini sağlar.

### Adım 4: Strangler Seam (En Küçük Ayırma)
Tüm dosyayı baştan yazma. Sadece değiştireceğin iş mantığını (ör. fiyat/kupon hesabı) saf bir fonksiyona/modüle çıkar, hata üreten bug için önce **failing regression testi** ekle, sonra en küçük fix'i uygula.

### Adım 5: Diff Budget + Karakterizasyon Doğrulaması
1. Characterization testleri hâlâ yeşil mi? (eski istemciler kırılmadı)
2. Yeni regression testleri yeşil mi? (bug kapandı)
3. [Diff Budget Check](/cookbook/diff-ve-context-denetimi/) temiz mi? (kapsam dışına taşılmadı, test hilesi yok)

Somut öncesi/sonrası kodu görmek için: [Vaka Çalışması: Checkout API](/brownfield/vaka-calismasi/)
