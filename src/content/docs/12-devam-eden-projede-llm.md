---
title: 12 - Devam Eden Projede LLM ile Calisma
description: Mevcut ve yasayan projelerde LLM/agent kullanimi, context, review, refactor, test, migration ve ekip standardi.
---

Devam eden projede LLM kullanmak, sifirdan proje baslatmaktan daha zordur. Cunku burada sadece "kod calissin" yetmez; mevcut mimari, ekip aliskanliklari, production davranisi, testler, eski borclar ve kullanici beklentileri vardir.

Ana fikir:

> Devam eden projede LLM'i hizlandirici olarak kullanirsin, ama proje hafizasini, kalite kapilarini ve karar kontrolunu sistemlestirmezsen model hizli sekilde borc ve risk uretir.

## En onemli fark

Sifir projede agent'a "kur" dersin. Devam eden projede once "anla" demen gerekir.

Kotu baslangic:

```text
Bu feature'i ekle.
```

Iyi baslangic:

```text
Bu feature'in etkiledigi mevcut akislari bul. Kod yazma. Ilgili route, service, test, validation, auth ve error handling pattern'lerini ozetle. Sonra en kucuk degisiklik planini ver.
```

Devam eden projede ilk hedef implementasyon degil, etki alanini dogru bulmaktir.

## Devam eden projede temel riskler

| Risk | Ne olur? | Onlem |
| --- | --- | --- |
| Alakasiz refactor | Diff buyur, review zorlasir, bug riski artar. | "Gereksiz refactor yok" siniri koy. |
| Pattern bozma | Kod calisir ama ekip stilinden kopar. | Once mevcut pattern'i agent'a buldur. |
| Test yanilsamasi | Test geciyor ama davranis bozuluyor. | Regression ve edge case testleri iste. |
| Context kirliligi | Model yanlis dosya/logdan karar verir. | Context'i hedefe gore sec. |
| Production etkisi | Auth, payment, data migration gibi alanlarda risk buyur. | Kucuk adim, dry-run, rollback. |
| Gizli dependency | Bir modul baska yerde kullaniliyordur. | Call site, import, route, schema aramasi yaptir. |
| Overconfidence | Model emin dille yanlis yorum yapar. | Kanit, test, dosya referansi iste. |

## Ilk adim: proje hafizasini olustur

Devam eden projede agent'in her seferinde sifirdan ogrenmesi zaman kaybidir. Proje hafizasi dosyasi tut:

- Codex icin `AGENTS.md`
- Claude Code icin `CLAUDE.md`
- Ekip dokumani icin `docs/engineering/ai-workflow.md`

Bu dosyada sadece dogrulanmis bilgiler olmali.

Ornek:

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

Kotu proje hafizasi:

```markdown
Clean code yaz. Best practice uygula.
```

Bu kullanissizdir. Agent genel laf degil, repo-ozel kural ister.

## Context stratejisi

LLM'e fazla context vermek her zaman iyi degil. Devam eden projede iyi context secimi kritik.

### Minimum context paketi

Her task icin:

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

- Alakasiz uzun loglar
- Tum repo dump'i
- Eski ve guncel olmayan dokuman
- Birbiriyle celisen talimatlar
- Secret, token, credential
- Modele karar verdirmemesi gereken business kararlar

## Task slicing: isi nasil bolmeli?

Devam eden projede LLM'e buyuk is vermek risklidir. Isi kucuk, dogrulanabilir parcalara bol.

Kotu:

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

## Devam eden proje icin standart workflow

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

Her adimda agent'in output'u farkli olmalı.

### 1. Read-only discovery

```text
Bu task icin ilgili dosyalari bul. Kod yazma. Route, service, model, test ve docs baglantilarini listele.
```

Beklenen cikti:

- Dosya listesi
- Mevcut davranis
- Test komutlari
- Bilinmeyenler

### 2. Impact analysis

```text
Bu degisiklik hangi call site'lari, API response'lari, auth kontrollerini ve testleri etkiler? Riskleri P0/P1/P2 gibi sirala.
```

Beklenen cikti:

- Risk listesi
- Backward compatibility notu
- Migration ihtiyaci
- Test kapsami

### 3. Small plan

```text
En kucuk diff ile uygulama planini ver. Gereksiz refactor yapma. Her adim icin hangi dosyanin degisecegini yaz.
```

Beklenen cikti:

- 3-6 adim
- Dosya bazli plan
- Test plani

### 4. Narrow implementation

```text
Plani uygula. Sadece planlanan dosyalari degistir. Yeni abstraction eklemeden once gerekcesini yaz.
```

Beklenen cikti:

- Kucuk diff
- Mevcut pattern'e uygun kod

### 5. Targeted tests

```text
Ilgili testleri calistir. Fail olursa once root cause'u acikla, sonra en kucuk fix'i yap.
```

Beklenen cikti:

- Komut
- Sonuc
- Hata varsa ozet

### 6. Agent self-review

```text
Kendi diff'ini review et. Bug, missing test, security, backward compatibility ve alakasiz degisiklik acisindan bulgu ara.
```

Beklenen cikti:

- Bulgu listesi
- Test eksigi
- Risk notu

## Feature gelistirme

Yeni feature'da LLM'i uc yerde kullan:

1. Mevcut pattern'i bulma
2. Implementasyon ve test
3. PR dokumani ve edge case review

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

Bug fix'te LLM'i en iyi kullanim:

- Log ve stack trace ozetletme
- Reproduction path bulma
- Ilgili test yazdirma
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

> Once bug'i yakalayan test, sonra fix.

## Refactor

Refactor, LLM'le en riskli ama en faydali alanlardan biri.

Kotu refactor prompt'u:

```text
Bu kodu temizle.
```

Iyi refactor prompt'u:

```text
Bu service icin davranis degistirmeden refactor plani ver. Public API, response formatlari ve test davranisi degismeyecek. Once characterization test eksigi var mi soyle.
```

Refactor akisi:

1. Mevcut davranisi testle sabitle.
2. Kucuk refactor yap.
3. Testleri calistir.
4. Diff'i davranis degisimi acisindan review et.
5. Gereksiz abstraction'i geri al.

LLM refactor'da su hatalari yapabilir:

- Davranisi "temizlerken" degistirir.
- Edge case'i siler.
- Error handling'i normalize ederken contract bozar.
- Performans hassasiyetini fark etmez.
- Dependency direction'i bozar.

Bu yuzden refactor'da test kapsami daha kritik.

## Legacy kod

Legacy kodda model "bu kotu, modernlestirelim" egiliminde olabilir. Bu tehlikelidir.

Legacy yaklasimi:

```text
Bu modulu modernlestirme. Once mevcut davranisi ve neden boyle yazilmis olabilecegini anlamaya calis. Kod yazma. Riskli kisimlari listele.
```

Legacy'de dikkat:

- Test yoksa once characterization test.
- Bir anda mimari degisim yapma.
- Eski edge case'leri dokumanla.
- Behavior-preserving refactor disina cikma.
- Kullanilmiyor sandigin kodu import/call graph ile kontrol et.

## Migration

Migration isleri LLM'le hizlanir ama production riski yuksektir.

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

Iyi kullanim:

- Log ozetleme
- Timeline cikarma
- Olası root cause listesi
- Rollback/mitigation secenekleri
- Postmortem taslagi

Kotu kullanim:

- Panikle production config degistirtmek
- DB'ye write yaptirmak
- Log icindeki secret'lari modele vermek
- Test edilmemis fix'i direkt deploy ettirmek

Prompt:

```text
Bu incident loglarini ozetle. Timeline, etkilenen endpoint'ler, olasi root cause'lar ve dogrulanmasi gereken hipotezleri listele. Degisiklik onermeden once hangi ek kanita ihtiyac oldugunu soyle.
```

## PR review sureci

Devam eden projede AI hem PR yazarken hem review ederken kullanilir.

### PR hazirlama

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
- Gercek davranis riski tasimali
- Test veya kod kaniti olmali

## Test stratejisi

LLM ile devam eden projede test stratejisi daha onemli hale gelir.

Test seviyeleri:

| Seviye | Ne icin? |
| --- | --- |
| Unit | Saf fonksiyon, service logic, validator. |
| Integration | API route + DB/mock provider. |
| E2E | Kritik kullanici akisi. |
| Contract | API response, event schema, provider payload. |
| Characterization | Legacy davranisi degistirmeden once sabitleme. |

LLM'e test yazdirirken:

```text
Implementation detail'a baglanmayan, davranisi test eden regression test yaz. Test mevcut bug'i fix oncesi yakalamali.
```

Kotu test:

- Sadece mock cagrildi mi diye bakar.
- Gercek davranisi kilitlemez.
- Snapshot'i anlamsiz buyutur.
- Test adinda davranis yazmaz.

## Security ve privacy

Devam eden projede LLM'e verilen context bazen hassastir.

Dikkat:

- Secret, token, API key verme.
- Kullanici PII loglarini maskele.
- Auth/permission kodunda agent diff'ini daha sert review et.
- SQL/query degisikliklerinde injection ve data leak dusun.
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
- Test kaniti zorunlulugu
- Alakasiz refactor yasagi
- Sensitive data kurallari
- Agent review checklist
- CI required checks
- Migration ve incident protokolu

Ornek ekip kuralı:

```markdown
AI ile uretilen her PR:

- Degisen dosyalari aciklar.
- En az bir ilgili test veya test gerekmedigine dair gerekce icerir.
- Lint/typecheck sonucunu belirtir.
- Alakasiz refactor icermez.
- Security/auth etkisi varsa ayrica not duser.
```

## Anti-pattern'ler

| Anti-pattern | Neden kotu? |
| --- | --- |
| "Tum projeyi modernlestir" | Kapsam patlar, review imkansiz olur. |
| Test fail iken devam etmek | Agent yanlis varsayimla ustune kod yazar. |
| AI diff'ini okumadan merge | Hata hizli production'a gider. |
| Her seyi prompt ile cozmek | Deterministik kalite kapisi yoktur. |
| Context'e tum loglari atmak | Gizlilik ve dikkat problemi. |
| Buyuk refactor + feature ayni PR | Davranis degisimi saklanir. |
| "Calisti" deyip komut gostermemek | Kanit yoktur. |

## Iyi prompt kutuphanesi

### Repo haritasi

```text
Bu task icin ilgili modulleri haritala. Kod yazma. Dosya, sorumluluk, test ve risk olarak tablo cikar.
```

### Etki analizi

```text
Bu degisiklik hangi API contract, DB schema, auth rule ve testleri etkileyebilir? Bilmedigin yerleri varsayma, "kontrol edilmeli" diye ayir.
```

### Kucuk diff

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

Bu sistemde LLM hiz verir, kaliteyi ise workflow tutar.

## Kisa oz

Devam eden projede LLM kullanirken:

- Once anla, sonra degistir.
- Buyuk isi kucuk diff'lere bol.
- Mevcut pattern'i koru.
- Test yoksa once davranisi sabitle.
- Kanitsiz final kabul etme.
- Agent review faydali ama tek basina yeterli degil.
- Refactor ve feature'i ayni PR'a karistirma.
- Security/auth/data alanlarinda daha sert kontrol uygula.
- Proje hafizasi ve ekip standardi olustur.

