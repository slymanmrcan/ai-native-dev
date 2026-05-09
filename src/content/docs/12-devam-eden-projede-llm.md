---
title: "12 - Devam Eden Projede LLM ile Çalışma"
description: "Mevcut ve yaşayan projelerde LLM/agent kullanımı, context, review, refactor, test, migration ve ekip standardı."
---

Devam eden projede LLM kullanmak, sifirdan proje baslatmaktan daha zordur. Çünkü burada sadece "kod çalışsın" yetmez; mevcut mimari, ekip aliskanliklari, production davranışı, testler, eski borclar ve kullanıcı beklentileri vardir.

Ana fikir:

> Devam eden projede LLM'i hizlandirici olarak kullanirsin, ama proje hafizasini, kalite kapilarini ve karar kontrolunu sistemlestirmezsen model hızlı şekilde borc ve risk üretir.

## En önemli fark

Sifir projede agent'a "kur" dersin. Devam eden projede önce "anla" demen gerekir.

Kötü başlangıç:

```text
Bu feature'i ekle.
```

Iyi başlangıç:

```text
Bu feature'in etkiledigi mevcut akislari bul. Kod yazma. Ilgili route, service, test, validation, auth ve error handling pattern'lerini ozetle. Sonra en kucuk degisiklik planini ver.
```

Devam eden projede ilk hedef implementasyon değil, etki alanini doğru bulmaktir.

## Devam eden projede temel riskler

| Risk | Ne olur? | Onlem |
| --- | --- | --- |
| Alakasız refactor | Diff buyur, review zorlasir, bug riski artar. | "Gereksiz refactor yok" siniri koy. |
| Pattern bozma | Kod çalışır ama ekip stilinden kopar. | Önce mevcut pattern'i agent'a buldur. |
| Test yanilsamasi | Test geciyor ama davranış bozuluyor. | Regression ve edge case testleri işte. |
| Context kirliligi | Model yanlışış dosya/logdan karar verir. | Context'i hedefe göre seç. |
| Production etkisi | Auth, payment, data migration gibi alanlarda risk buyur. | Küçük adim, dry-run, rollback. |
| Gizli dependency | Bir modul başka yerde kullaniliyordur. | Call site, import, route, schema aramasi yaptır. |
| Overconfidence | Model emin dille yanlışış yorum yapar. | Kanıt, test, dosya referansi işte. |

## Ilk adim: proje hafizasini oluştur

Devam eden projede agent'in her seferinde sifirdan ogrenmesi zaman kaybidir. Proje hafizasi dosyasi tut:

- Codex için `AGENTS.md`
- Claude Code için `CLAUDE.md`
- Ekip dokümanı için `docs/engineering/ai-workflow.md`

Bu dosyada sadece doğrulanmış bilgiler olmali.

Örnek:

```markdown
# Project Agent Notes

## Commands

- Lint: npm run lint
- Typecheck: npm run typecheck
- Unit tests: npm test
- API tests: npm run test:api

## Backend conventions

- Request validation zod schemas ile src/validation altinda yapilir.
- Route handler'lar business logic yazmaz; service katmanina delege eder.
- Error response formatı src/lib/http-error.ts ile ayni kalmali.

## Before final response

- Degisen dosyalari listele.
- Calisan test/lint/typecheck komutlarini yaz.
- Calistirilamayan kontrol varsa nedenini belirt.
```

Kötü proje hafizasi:

```markdown
Clean code yaz. Best practice uygula.
```

Bu kullanissizdir. Agent genel laf değil, repo-özel kural ister.

## Context stratejisi

LLM'e fazla context vermek her zaman iyi değil. Devam eden projede iyi context seçimi kritik.

### Minimum context paketi

Her task için:

```text
Hedef:
  ...

Kabul kriterleri:
  ...

Ilgili dosyalar:
  ...

Mevcut pattern:
  ...

Sinirlar:
  ...

Test komutlari:
  ...

Finalde istenen kanit:
  ...
```

### Context'e koyulacaklar

- Issue veya user story
- Kabul kriterleri
- Ilgili route/service/component
- Ilgili test dosyasi
- Hata logu veya stack trace
- Mevcut coding pattern
- API contract veya schema
- Degistirilmemesi gereken alanlar

### Context'e koyulmamalilar

- Alakasız uzun loglar
- Tüm repo dump'i
- Eski ve güncel olmayan doküman
- Birbiriyle celisen talimatlar
- Secret, token, credential
- Modele karar verdirmemesi gereken business kararlar

## Task slicing: işi nasıl bolmeli?

Devam eden projede LLM'e büyük iş vermek risklidir. İşi küçük, doğrulanabilir parçalara böl.

Kötü:

```text
Billing sistemini yeniden yaz.
```

Iyi:

```text
Billing invoice create akisini read-only incele. Kod yazma. Sadece:
- Giris noktalarini
- DB tablolarini
- External provider cagrisini
- Test dosyalarini
- Riskleri
listele.
```

Sonraki adim:

```text
Sadece invoice amount rounding bug'ini duzelt. Public API davranisini degistirme. Ilgili regression test ekle.
```

## Devam eden proje için standart workflow

```text
1. Read-only discovery
2. Impact analysis
3. Small plan
4. Narrow implementation
5. Targeted tests
6. Agent self-review
7. Human behavior review
8. CI / quality gate
9. PR summary with evidence
```

Her adimda agent'in output'u farklı olmalı.

### 1. Read-only discovery

```text
Bu task icin ilgili dosyalari bul. Kod yazma. Route, service, model, test ve docs baglantilarini listele.
```

Beklenen çıktı:

- Dosya listesi
- Mevcut davranış
- Test komutlari
- Bilinmeyenler

### 2. Impact analysis

```text
Bu degisiklik hangi call site'lari, API response'lari, auth kontrollerini ve testleri etkiler? Riskleri P0/P1/P2 gibi sirala.
```

Beklenen çıktı:

- Risk listesi
- Backward compatibility notu
- Migration ihtiyaci
- Test kapsami

### 3. Small plan

```text
En kucuk diff ile uygulama planini ver. Gereksiz refactor yapma. Her adim icin hangi dosyanin degisecegini yaz.
```

Beklenen çıktı:

- 3-6 adim
- Dosya bazli plan
- Test plani

### 4. Narrow implementation

```text
Plani uygula. Sadece planlanan dosyalari degistir. Yeni abstraction eklemeden once gerekcesini yaz.
```

Beklenen çıktı:

- Küçük diff
- Mevcut pattern'e uygun kod

### 5. Targeted tests

```text
Ilgili testleri calistir. Fail olursa once root cause'u acikla, sonra en kucuk fix'i yap.
```

Beklenen çıktı:

- Komut
- Sonuc
- Hata varsa özet

### 6. Agent self-review

```text
Kendi diff'ini review et. Bug, missing test, security, backward compatibility ve alakasiz degisiklik acisindan bulgu ara.
```

Beklenen çıktı:

- Bulgu listesi
- Test eksigi
- Risk notu

## Feature geliştirme

Yeni feature'da LLM'i üç yerde kullan:

1. Mevcut pattern'i bulma
2. Implementasyon ve test
3. PR dokümanı ve edge case review

Prompt:

```text
Yeni team invite feature'i eklenecek. Once mevcut invite/user/team yapisini incele. Kod yazma. Var olan route/service/test pattern'ini ozetle ve en kucuk implementasyon planini ver.
```

Dikkat:

- Feature flag gerekiyor mu?
- DB migration var mi?
- API backward compatible mi?
- Auth/authorization etkisi var mi?
- Error response formatı tutarli mi?
- E2E veya integration test gerekir mi?

## Bug fix

Bug fix'te LLM'i en iyi kullanım:

- Log ve stack trace ozetletme
- Reproduction path bulma
- Ilgili test yazdırma
- Root cause alternatiflerini siralatma

Prompt:

```text
Bu hata logunu incele. Kod yazma. Olası root cause'lari, ilgili dosyalari ve once yazilmasi gereken regression test'i oner.
```

Sonra:

```text
Once failing regression test ekle. Testin mevcut kodda fail olmasi gerekir. Sonra en kucuk fix'i yap.
```

Bug fix'te altin kural:

> Önce bug'i yakalayan test, sonra fix.

## Refactor

Refactor, LLM'le en riskli ama en faydalı alanlardan biri.

Kötü refactor prompt'u:

```text
Bu kodu temizle.
```

Iyi refactor prompt'u:

```text
Bu service icin davranis degistirmeden refactor plani ver. Public API, response formatlari ve test davranisi degismeyecek. Once characterization test eksigi var mi soyle.
```

Refactor akışı:

1. Mevcut davranışı testle sabitle.
2. Küçük refactor yap.
3. Testleri çalıştır.
4. Diff'i davranış degisimi açısından review et.
5. Gereksiz abstraction'i geri al.

LLM refactor'da su hatalari yapabilir:

- Davranışışı "temizlerken" degistirir.
- Edge case'i siler.
- Error handling'i normalize ederken contract bozar.
- Performans hassasiyetini fark etmez.
- Dependency direction'i bozar.

Bu yüzden refactor'da test kapsami daha kritik.

## Legacy kod

Legacy kodda model "bu kötü, modernlestirelim" egiliminde olabilir. Bu tehlikelidir.

Legacy yaklasimi:

```text
Bu modulu modernlestirme. Once mevcut davranisi ve neden boyle yazilmis olabilecegini anlamaya calis. Kod yazma. Riskli kisimlari listele.
```

Legacy'de dikkat:

- Test yoksa önce characterization test.
- Bir anda mimari değişim yapma.
- Eski edge case'leri dokumanla.
- Behavior-preserving refactor disina cikma.
- Kullanilmiyor sandigin kodu import/call graph ile kontrol et.

## Migration

Migration işleri LLM'le hizlanir ama production riski yuksektir.

Migration turleri:

- Framework upgrade
- DB schema migration
- API version migration
- Package upgrade
- JS -> TS donusumu
- Monolith -> module ayrimi

Iyi migration workflow:

```text
1. Inventory cikar
2. Riskleri sinifla
3. Otomatik codemod varsa kullan
4. Kucuk PR'lara bol
5. Her PR'da test/CI
6. Rollback planini yaz
7. Prod monitoring metriklerini belirle
```

Prompt:

```text
Express 4'ten Express 5'e gecis icin bu repoda risk envanteri cikar. Kod yazma. Breaking change etkileyebilecek middleware, async error handling, route pattern ve testleri listele.
```

Migration'da agent'a tek seferde "upgrade et" deme.

## Incident / production bug

Incident sirasinda LLM yararli olabilir ama kontrolsuz agent tehlikelidir.

Iyi kullanım:

- Log özetleme
- Timeline cikarma
- Olası root cause listesi
- Rollback/mitigation secenekleri
- Postmortem taslağı

Kötü kullanım:

- Panikle production config degistirtmek
- DB'ye write yaptırmak
- Log içindeki secret'lari modele vermek
- Test edilmemis fix'i direkt deploy ettirmek

Prompt:

```text
Bu incident loglarini ozetle. Timeline, etkilenen endpoint'ler, olasi root cause'lar ve dogrulanmasi gereken hipotezleri listele. Degisiklik onermeden once hangi ek kanita ihtiyac oldugunu soyle.
```

## PR review süreci

Devam eden projede AI hem PR yazarken hem review ederken kullanılır.

### PR hazırlama

```text
Bu diff icin PR aciklamasi hazirla:
- Degisiklik ozeti
- Test kaniti
- Riskler
- Rollback notu
- Reviewer'in ozellikle bakmasi gereken yerler
```

### PR review

```text
Bu diff'i review et. Oncelik: correctness, security, backward compatibility, missing tests. Stil yorumlarini sadece davranisi etkiliyorsa yaz.
```

Review'da agent'in bulgularini direkt kabul etme. Her bulgu:

- Dosya/satir ile desteklenmeli
- Gerçek davranış riski tasimali
- Test veya kod kanıtı olmali

## Test stratejisi

LLM ile devam eden projede test stratejisi daha önemli hale gelir.

Test seviyeleri:

| Seviye | Ne için? |
| --- | --- |
| Unit | Saf fonksiyon, service logic, validator. |
| Integration | API route + DB/mock provider. |
| E2E | Kritik kullanıcı akışı. |
| Contract | API response, event schema, provider payload. |
| Characterization | Legacy davranışı degistirmeden önce sabitleme. |

LLM'e test yazdirirken:

```text
Implementation detail'a baglanmayan, davranisi test eden regression test yaz. Test mevcut bug'i fix oncesi yakalamali.
```

Kötü test:

- Sadece mock cagrildi mi diye bakar.
- Gerçek davranışı kilitlemez.
- Snapshot'i anlamsiz buyutur.
- Test adinda davranış yazmaz.

## Security ve privacy

Devam eden projede LLM'e verilen context bazen hassastir.

Dikkat:

- Secret, token, API key verme.
- Kullanıcı PII loglarini maskele.
- Auth/permission kodunda agent diff'ini daha sert review et.
- SQL/query değişikliklerinde injection ve data leak düşün.
- Error response'larda stack trace veya internal bilgi sizmasin.
- MCP tool'larini least privilege ayarla.

Security prompt:

```text
Bu degisikligi security acisindan review et. Auth bypass, data leak, injection, privilege escalation ve error disclosure risklerine bak. Sadece somut bulgu yaz.
```

## Ekip standardi

Tek kisinin iyi prompt yazmasi yetmez. Devam eden projede ekip standardi lazim.

Olmasi gerekenler:

- Ortak `AGENTS.md` / `CLAUDE.md`
- AI ile PR acma standardi
- Test kanıtı zorunlulugu
- Alakasız refactor yasagi
- Sensitive data kuralları
- Agent review checklist
- CI required checks
- Migration ve incident protokolu

Örnek ekip kuralı:

```markdown
AI ile uretilen her PR:

- Degisen dosyalari aciklar.
- En az bir ilgili test veya test gerekmedigine dair gerekce icerir.
- Lint/typecheck sonucunu belirtir.
- Alakasiz refactor icermez.
- Security/auth etkisi varsa ayrica not duser.
```

## Anti-pattern'ler

| Anti-pattern | Neden kötü? |
| --- | --- |
| "Tüm projeyi modernlestir" | Kapsam patlar, review imkansiz olur. |
| Test fail iken devam etmek | Agent yanlışış varsayimla ustune kod yazar. |
| AI diff'ini okumadan merge | Hata hızlı production'a gider. |
| Her şeyi prompt ile çözmek | Deterministik kalite kapisi yoktur. |
| Context'e tüm loglari atmak | Gizlilik ve dikkat problemi. |
| Büyük refactor + feature aynı PR | Davranışış degisimi saklanir. |
| "Çalıştı" deyip komut gostermemek | Kanıt yoktur. |

## Iyi prompt kutuphanesi

### Repo haritasi

```text
Bu task icin ilgili modulleri haritala. Kod yazma. Dosya, sorumluluk, test ve risk olarak tablo cikar.
```

### Etki analizi

```text
Bu degisiklik hangi API contract, DB schema, auth rule ve testleri etkileyebilir? Bilmedigin yerleri varsayma, "kontrol edilmeli" diye ayir.
```

### Küçük diff

```text
En kucuk davranis degisikligiyle uygula. Alakasiz refactor yapma. Yeni helper/abstraction eklemeden once neden gerekli oldugunu acikla.
```

### Test odakli fix

```text
Once bug'i yakalayan failing regression test ekle. Sonra fix yap. Testin fix oncesi neden fail olmasi gerektigini acikla.
```

### Review

```text
Diff'i correctness, missing test, security ve backward compatibility acisindan review et. Stil yorumlarini es gec. Her bulgu dosya/satir ve davranis riski icersin.
```

### PR ozeti

```text
Bu degisiklik icin PR ozeti yaz:
- Ne degisti
- Neden degisti
- Nasil test edildi
- Risk/rollback
- Reviewer notlari
```

## Devam eden projede ideal kalite sistemi

```text
AGENTS.md / CLAUDE.md
  -> agent repo kurallarini bilir

Skills
  -> domain/prosedur bilgisi paketlenir

Hooks / local scripts
  -> edit veya final oncesi kalite kontrolleri calisir

CI
  -> merge oncesi zorunlu kontroller

Agent review
  -> hizli ikinci bakis

Human review
  -> davranis, mimari, urun ve risk karari
```

Bu sistemde LLM hız verir, kaliteyi ise workflow tutar.

## Kısa oz

Devam eden projede LLM kullanirken:

- Önce anla, sonra değiştir.
- Büyük işi küçük diff'lere böl.
- Mevcut pattern'i koru.
- Test yoksa önce davranışı sabitle.
- Kanitsiz final kabul etme.
- Agent review faydalı ama tek başına yeterli değil.
- Refactor ve feature'i aynı PR'a karistirma.
- Security/auth/data alanlarinda daha sert kontrol uygula.
- Proje hafizasi ve ekip standardi oluştur.

