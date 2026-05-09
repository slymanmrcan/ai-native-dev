---
title: "10 - AI-Native Developer Nedir?"
description: "AI-native developer kavramı, pratik iş akışı, review yaklaşımı ve agent ile yazılım geliştirme modeli."
---

AI-native developer, AI'yi arada bir kod tamamlama aracı gibi kullanan kişi değil; yazılım geliştirme sürecini AI agent'lar, tool'lar, context, test ve kalite kapılarıyla yeniden tasarlayan geliştiricidir.

Kısa tanım:

> AI-native developer, niyeti ve kalite kriterini insanın belirlediği; analiz, implementasyon, test, refactor, dokümantasyon ve review işlerinin bir kısmını agent'larla hızlandırdığı ama doğrulamayı deterministik sistemlere bağladığı geliştiricidir.

## Yeni bir kavram mi?

Evet ve hayır.

Yeni olan:

- Agent'lar repo içinde dosya okuyup yazabiliyor.
- Tool/MCP ile dış sistemlere bağlanabiliyor.
- Uzun context ile kod tabanını anlayabiliyor.
- Tek seferlik autocomplete yerine çok adimli iş yapabiliyor.
- Skill, hook, subagent ve CI ile iş akışına gömülebiliyor.

Yeni olmayan:

- Gereksinim anlamak hala gerekli.
- Kod review hala gerekli.
- Test hala gerekli.
- Mimari karar hala gerekli.
- Production riski hala aynı.

Yani AI-native developer "artık mühendislik yok" değil; mühendislik kararlarini daha iyi sistemleştiren geliştiricidir.

## AI-assisted vs AI-native

| Yaklasim | Davranışış |
| --- | --- |
| AI-assisted | Chat'e kod parçası sorar, gelen cevabı manuel kopyalar. |
| AI-augmented | Agent'a dosya okutur, diff urettirir, test çalıştırır. |
| AI-native | Repo kuralları, skills, hooks, MCP, CI ve review akışı AI kullanımına göre tasarlanir. |

AI-native olmak için her şeyi agent'a yaptırmak gerekmez. Asıl fark, AI'nin workflow'un içinde kontrollü bir aktör olmasidir.

## Günlük iş akışı nasıl değişir?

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

Burada insanın rolu azalmaz; daha çok hedef, sinir, karar ve kalite tarafina kayar.

## AI-native developer neyi iyi yapar?

### 1. İşi parçalara ayırır

Kötü prompt:

```text
Bu modulu duzelt.
```

Iyi prompt:

```text
Users route'unda email update validasyonunu incele. Once mevcut davranisi ve ilgili testleri bul. Kod yazmadan once 5 maddelik plan ver. Sadece src/routes/users.ts ve ilgili test dosyasina dokun.
```

### 2. Context'i temiz verir

Agent'a tüm repo yerine ilgili dosya, issue, test logu ve kuralları verir.

Context seçimi:

- Gereksinim
- Ilgili dosyalar
- Mevcut pattern
- Test komutlari
- Kabul kriteri
- Yapilmamasi gerekenler

### 3. Tool yetkisini dar tutar

Agent'a her seye yazma yetkisi vermek yerine:

- Önce read-only analiz
- Sonra sinirli dosya değişikliği
- Sonra test
- Sonra review

akışı kurar.

### 4. Kanıt ister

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

"Yaptim" yetmez; diff, test ve davranış kanıtı gerekir.

### 5. Kaliteyi prompt'a birakmaz

Prompt:

```text
Lutfen kaliteli kod yaz.
```

tek başına zayiftir.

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

Evet. Ama review'un şekli değişir.

AI kodu review gerektirmez diye dusunmek yanlışış. Tam tersi, AI hızlı ve ikna edici şekilde yanlışış kod yazabildigi için review daha önemli hale gelir.

Ama her şeyi satir satir okumak da verimsizdir. AI-native review su seviyelerde olur:

### 1. Davranışış review'u

Kod istenen davranışı gerçekten sagliyor mu?

- Edge case var mi?
- Hata status code'u doğru mu?
- Backward compatibility bozuldu mu?
- Security/auth etkisi var mi?

### 2. Diff review'u

Değişiklik kapsami makul mu?

- Gereksiz refactor var mi?
- Alakasız dosya değişmiş mi?
- Var olan pattern'e uyuyor mu?
- Abstraction fazla mi?

### 3. Test review'u

Test doğru davranışı kilitliyor mu?

- Sadece happy path mi?
- Regression test var mi?
- Test implementation detail'a mi bağlı?
- Test gerçekten fail olabilecek mi?

### 4. Evidence review'u

Agent'in iddiasini destekleyen kanıt var mi?

- Hangi komutlar çalıştı?
- Hangi testler gecti?
- Hangi loglar incelendi?
- Hangi dosyalar değişti?

## Review gerektirmeyecek şekilde kullanmak mumkun mu?

Tamamen değil. Ama review maliyetini azaltacak şekilde kullanmak mumkun.

Review maliyetini azaltan pratikler:

- Küçük diff uretmek.
- Tek issue, tek davranış değişikliği yapmak.
- Agent'a önce plan yazdırmak.
- Değişiklik yapmadan önce mevcut pattern'i buldurmak.
- Hook/CI ile lint/test'i otomatik zorlamak.
- Agent'a kendi diff'ini review ettirmek.
- Ayrıca ikinci agent/subagent ile code review yaptırmak.
- Finalde test kanıtı istemek.

Bu durumda insan review'u "her satiri yeniden yazma" değil, "riskli kararlar ve davranış doğru mu?" seviyesine iner.

## Agent'a review yaptırmak yeterli mi?

Tek başına yeterli değil, ama çok faydalı.

Iyi pattern:

```text
Worker agent: implement eder.
Reviewer agent: diff'i inceler, bug ve test eksigi arar.
Human developer: karar verir, riskleri ve davranisi onaylar.
CI/hooks: deterministik kontrolleri zorunlu kilar.
```

Reviewer agent özellikle su islerde iyi:

- Alakasız diff bulma
- Missing test bulma
- Error handling eksigi bulma
- Race condition veya null edge case sorma
- Security checklist gecme

Ama urun karari, mimari tradeoff ve production riski hala insan mühendislik kararidir.

## Ne zaman AI kullanılır?

Iyi kullanım alanlari:

- Codebase exploration
- Test yazma
- Boilerplate
- Refactor planlama
- Hata logu analizi
- PR ozeti
- Dokümantasyon
- API contract kontrolü
- Migration hazırlığı
- Alternatif çözüm karşılaştırma

Dikkatli kullanılacak alanlar:

- Auth/security kritik kod
- Payment/billing
- Data migration
- Production incident
- Legal/compliance
- Silme/güncelleme gibi geri donusu zor operasyonlar

Dikkatli kullanmak "kullanma" demek değil; daha küçük adim, daha çok kanıt ve daha güçlü rollback demek.

## AI-native iş akışı örneği

Senaryo: Express API'de user update endpoint'ine yeni validation eklenecek.

1. Agent'a analiz yaptır:

```text
Users update endpoint'ini ve testlerini bul. Kod yazma. Mevcut validation pattern'ini, hata response formatini ve ilgili test komutunu ozetle.
```

2. Plan işte:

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

İnsan developer diff'i, davranışı ve test kanıtını inceler.

## AI-native developer'in çıktı standardi

Iyi çıktı:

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

Kötü çıktı:

```text
Kodlari duzelttim, artik calisiyor.
```

## AI-native olgunluk seviyeleri

| Seviye | Davranışış |
| --- | --- |
| 0 | AI kullanmiyor. |
| 1 | Chat'ten kod parçası aliyor. |
| 2 | Agent'a repo okutup küçük diff yaptiriyor. |
| 3 | Test/lint/typecheck ile her AI diff'ini doğruluyor. |
| 4 | Skills, hooks, MCP, subagents ve CI ile workflow kuruyor. |
| 5 | Agent workflow'larini eval, telemetry ve kalite metrikleriyle iyilestiriyor. |

## Kısa oz

AI-native developer:

- Prompt yazan kişi değil, workflow tasarlayan kisidir.
- Agent'i hız için kullanir ama kaliteyi test/hook/CI ile bağlar.
- Review'u kaldirmaz; review'u daha kanıt odakli hale getirir.
- Tool yetkisini dar tutar.
- Context'i temiz verir.
- Diff'i küçük tutar.
- "Yaptim" değil, "su kanitlarla yaptim" standardi ister.

## İlgili pratik

- [Quality Guard Playbook](./05-quality-guard-playbook/)
- [CI/CD & Git Entegrasyonu](./33-ci-cd-git-entegrasyonu/)
- [Tool Rulesets ve Config Folderları](./20-tool-rulesets-config-folders/)
- Boilerplate başlangıç klasörü: `examples/ai-native-boilerplate/`
