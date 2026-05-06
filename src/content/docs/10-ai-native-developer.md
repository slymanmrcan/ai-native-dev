---
title: 10 - AI-Native Developer Nedir?
description: AI-native developer kavrami, pratik is akisi, review yaklasimi ve agent ile yazilim gelistirme modeli.
---

AI-native developer, AI'yi arada bir kod tamamlama araci gibi kullanan kisi degil; yazilim gelistirme surecini AI agent'lar, tool'lar, context, test ve kalite kapilariyla yeniden tasarlayan gelistiricidir.

Kisa tanim:

> AI-native developer, niyeti ve kalite kriterini insanin belirledigi; analiz, implementasyon, test, refactor, dokumantasyon ve review islerinin bir kismini agent'larla hizlandirdigi ama dogrulamayi deterministik sistemlere bagladigi gelistiricidir.

## Yeni bir kavram mi?

Evet ve hayir.

Yeni olan:

- Agent'lar repo icinde dosya okuyup yazabiliyor.
- Tool/MCP ile dis sistemlere baglanabiliyor.
- Uzun context ile kod tabanini anlayabiliyor.
- Tek seferlik autocomplete yerine cok adimli is yapabiliyor.
- Skill, hook, subagent ve CI ile is akisina gomulebiliyor.

Yeni olmayan:

- Gereksinim anlamak hala gerekli.
- Kod review hala gerekli.
- Test hala gerekli.
- Mimari karar hala gerekli.
- Production riski hala ayni.

Yani AI-native developer "artık muhendislik yok" degil; muhendislik kararlarini daha iyi sistemlestiren gelistiricidir.

## AI-assisted vs AI-native

| Yaklasim | Davranis |
| --- | --- |
| AI-assisted | Chat'e kod parcasi sorar, gelen cevabi manuel kopyalar. |
| AI-augmented | Agent'a dosya okutur, diff urettirir, test calistirir. |
| AI-native | Repo kurallari, skills, hooks, MCP, CI ve review akisi AI kullanimina gore tasarlanir. |

AI-native olmak icin her seyi agent'a yaptirmak gerekmez. Asil fark, AI'nin workflow'un icinde kontrollu bir aktor olmasidir.

## Günlük is akisi nasil degisir?

Klasik akış:

```text
issue oku
  -> kodu bul
  -> implement et
  -> test yaz
  -> test calistir
  -> PR ac
  -> review bekle
```

AI-native akış:

```text
issue oku
  -> agent'a read-only analiz yaptir
  -> plan ve riskleri al
  -> kucuk diff urettir
  -> test/lint/typecheck calistir
  -> agent'a failure analiz ettir
  -> kendin mimari ve davranis review'u yap
  -> PR acarken agent'a ozet/test kaniti yazdir
```

Burada insanin rolu azalmaz; daha cok hedef, sinir, karar ve kalite tarafina kayar.

## AI-native developer neyi iyi yapar?

### 1. Isi parcalara ayirir

Kotu prompt:

```text
Bu modulu duzelt.
```

Iyi prompt:

```text
Users route'unda email update validasyonunu incele. Once mevcut davranisi ve ilgili testleri bul. Kod yazmadan once 5 maddelik plan ver. Sadece src/routes/users.ts ve ilgili test dosyasina dokun.
```

### 2. Context'i temiz verir

Agent'a tum repo yerine ilgili dosya, issue, test logu ve kurallari verir.

Context secimi:

- Gereksinim
- Ilgili dosyalar
- Mevcut pattern
- Test komutlari
- Kabul kriteri
- Yapilmamasi gerekenler

### 3. Tool yetkisini dar tutar

Agent'a her seye yazma yetkisi vermek yerine:

- Once read-only analiz
- Sonra sinirli dosya degisikligi
- Sonra test
- Sonra review

akisi kurar.

### 4. Kanit ister

AI-native final cevap boyle olmali:

```text
Degisen dosyalar:
- src/routes/users.ts
- tests/users.test.ts

Calisan kontroller:
- npm run lint
- npm test -- users.test.ts

Davranis:
- Email update artik invalid formatta 400 donuyor.
```

"Yaptim" yetmez; diff, test ve davranis kaniti gerekir.

### 5. Kaliteyi prompt'a birakmaz

Prompt:

```text
Lutfen kaliteli kod yaz.
```

tek basina zayiftir.

AI-native kalite:

- Unit/integration test
- Typecheck
- Lint
- Static analysis
- Hook
- CI required check
- Review checklist
- Eval

ile kurulur.

## Review etmek gerekir mi?

Evet. Ama review'un sekli degisir.

AI kodu review gerektirmez diye dusunmek yanlis. Tam tersi, AI hizli ve ikna edici sekilde yanlis kod yazabildigi icin review daha onemli hale gelir.

Ama her seyi satir satir okumak da verimsizdir. AI-native review su seviyelerde olur:

### 1. Davranis review'u

Kod istenen davranisi gercekten sagliyor mu?

- Edge case var mi?
- Hata status code'u dogru mu?
- Backward compatibility bozuldu mu?
- Security/auth etkisi var mi?

### 2. Diff review'u

Degisiklik kapsami makul mu?

- Gereksiz refactor var mi?
- Alakasiz dosya degismis mi?
- Var olan pattern'e uyuyor mu?
- Abstraction fazla mi?

### 3. Test review'u

Test dogru davranisi kilitliyor mu?

- Sadece happy path mi?
- Regression test var mi?
- Test implementation detail'a mi bagli?
- Test gercekten fail olabilecek mi?

### 4. Evidence review'u

Agent'in iddiasini destekleyen kanit var mi?

- Hangi komutlar calisti?
- Hangi testler gecti?
- Hangi loglar incelendi?
- Hangi dosyalar degisti?

## Review gerektirmeyecek sekilde kullanmak mumkun mu?

Tamamen degil. Ama review maliyetini azaltacak sekilde kullanmak mumkun.

Review maliyetini azaltan pratikler:

- Kucuk diff uretmek.
- Tek issue, tek davranis degisikligi yapmak.
- Agent'a once plan yazdirmak.
- Degisiklik yapmadan once mevcut pattern'i buldurmak.
- Hook/CI ile lint/test'i otomatik zorlamak.
- Agent'a kendi diff'ini review ettirmek.
- Ayrica ikinci agent/subagent ile code review yaptirmak.
- Finalde test kaniti istemek.

Bu durumda insan review'u "her satiri yeniden yazma" degil, "riskli kararlar ve davranis dogru mu?" seviyesine iner.

## Agent'a review yaptirmak yeterli mi?

Tek basina yeterli degil, ama cok faydali.

Iyi pattern:

```text
Worker agent: implement eder.
Reviewer agent: diff'i inceler, bug ve test eksigi arar.
Human developer: karar verir, riskleri ve davranisi onaylar.
CI/hooks: deterministik kontrolleri zorunlu kilar.
```

Reviewer agent ozellikle su islerde iyi:

- Alakasiz diff bulma
- Missing test bulma
- Error handling eksigi bulma
- Race condition veya null edge case sorma
- Security checklist gecme

Ama urun karari, mimari tradeoff ve production riski hala insan muhendislik kararidir.

## Ne zaman AI kullanilir?

Iyi kullanim alanlari:

- Codebase exploration
- Test yazma
- Boilerplate
- Refactor planlama
- Hata logu analizi
- PR ozeti
- Dokumantasyon
- API contract kontrolu
- Migration hazirligi
- Alternatif cozum karsilastirma

Dikkatli kullanilacak alanlar:

- Auth/security kritik kod
- Payment/billing
- Data migration
- Production incident
- Legal/compliance
- Silme/guncelleme gibi geri donusu zor operasyonlar

Dikkatli kullanmak "kullanma" demek degil; daha kucuk adim, daha cok kanit ve daha guclu rollback demek.

## AI-native is akisi ornegi

Senaryo: Express API'de user update endpoint'ine yeni validation eklenecek.

1. Agent'a analiz yaptir:

```text
Users update endpoint'ini ve testlerini bul. Kod yazma. Mevcut validation pattern'ini, hata response formatini ve ilgili test komutunu ozetle.
```

2. Plan iste:

```text
Sadece gerekli dosyalari degistirecek 5 adimlik plan ver. Riskleri ve test kapsamını ekle.
```

3. Implement ettir:

```text
Plani uygula. Var olan validation pattern'ini koru. Gereksiz refactor yapma. Yeni behavior icin regression test ekle.
```

4. Dogrulat:

```text
Ilgili testleri, lint'i ve typecheck'i calistir. Fail varsa once root cause'u acikla, sonra en kucuk fix'i yap.
```

5. Review ettir:

```text
Kendi diff'ini review et. Bug, missing test, backwards compatibility ve security acisindan bulgu listele.
```

6. Final karar:

İnsan developer diff'i, davranisi ve test kanitini inceler.

## AI-native developer'in cikti standardi

Iyi cikti:

```text
Degisiklik:
- User update email validation eklendi.
- Invalid email artik 400 donuyor.
- Existing error response formati korundu.

Kanit:
- npm run lint
- npm test -- users

Risk:
- Auth behavior degismedi.
- Backward compatibility sadece invalid email input icin daha strict.
```

Kotu cikti:

```text
Kodlari duzelttim, artik calisiyor.
```

## AI-native olgunluk seviyeleri

| Seviye | Davranis |
| --- | --- |
| 0 | AI kullanmiyor. |
| 1 | Chat'ten kod parcasi aliyor. |
| 2 | Agent'a repo okutup kucuk diff yaptiriyor. |
| 3 | Test/lint/typecheck ile her AI diff'ini dogruluyor. |
| 4 | Skills, hooks, MCP, subagents ve CI ile workflow kuruyor. |
| 5 | Agent workflow'larini eval, telemetry ve kalite metrikleriyle iyilestiriyor. |

## Kisa oz

AI-native developer:

- Prompt yazan kisi degil, workflow tasarlayan kisidir.
- Agent'i hiz icin kullanir ama kaliteyi test/hook/CI ile baglar.
- Review'u kaldirmaz; review'u daha kanit odakli hale getirir.
- Tool yetkisini dar tutar.
- Context'i temiz verir.
- Diff'i kucuk tutar.
- "Yaptim" degil, "su kanitlarla yaptim" standardi ister.

