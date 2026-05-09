---
title: "19 - Context Hijyeni ve Maliyet"
description: "LLM ve agent kullanırken context şişmesini, token maliyetini, eski mesaj kaybını ve gereksiz prompt tekrarını azaltma rehberi."
---

LLM ile çalışırken en kolay yapilan hata, her şeyi sohbete yigmaktir. Bu kısa vadede rahat gelir ama uzun vadede context siser, maliyet artar, modelin dikkati dagilir ve eski önemli bilgiler pencereden dusmeye baslar.

Ana fikir:

> Context window ortak ve sinirli bir çalışma alanidir. Gereksiz her token, modelin görev için kullanabilecegi alani ve dikkatini azaltir.

## Context dolunca ne olur?

Model cevap verirken sadece o istekte context window içinde olan bilgiyi görür. Sohbet uzadikca:

- Eski mesajlar tamamen dusurulebilir.
- Eski mesajlar ozetlenebilir.
- Tool ciktilari kısaltilabilir.
- Önemli detaylar kaybolabilir.
- Model önceki kararlari hatırlıyor gibi gorunup yanlışış hatirlayabilir.

Bu yüzden "sohbette yazmistik" her zaman garanti değildir. Bilgi context'e tekrar girmediyse model onu gormuyor olabilir.

## Context neden maliyet?

Token maliyeti iki tarafta olur:

| Tur | Ne demek? |
| --- | --- |
| Input token | Modele verdigin prompt, gecmis mesaj, dosya, tool sonucu, RAG context'i. |
| Output token | Modelin urettigi cevap. |

Uzun sohbetlerde her yeni cevapta sistem prompt'u, talimatlar, konuşma ozetleri ve ilgili context tekrar modele gider. Yani gereksiz uzunluk sadece bir kere değil, devam eden her adimda maliyet üretir.

Agentic coding'de ek maliyet:

- Dosya okuma ciktilari
- Test loglari
- Build loglari
- Tool sonuclari
- Diff'ler
- Ara planlar
- Subagent raporlari

Bu yüzden context hijyeni sadece para değil, kalite meselesidir.

## Context sismesinin belirtileri

- Model önce konustugun bir karari unutuyor.
- Gereksiz eski detaylara takiliyor.
- Cevaplar genel ve daginik hale geliyor.
- Token limit veya "context too long" hatasi geliyor.
- Tool/log ciktilari yuzunden asıl task kayboluyor.
- Agent yanlışış dosyayi veya eski talimati takip ediyor.
- Her prompt'ta aynı uzun açıklamayı tekrar yaziyorsun.

## Her şeyi prompt'a koyma

Prompt'a koy:

- Bu task'in hedefi
- Kabul kriterleri
- Ilgili dosyalar veya kısa özet
- Degistirilmeyecek sinirlar
- Çalıştırılacak test/komut
- Beklenen final formati

Prompt'a koyma:

- Tüm repo dump'i
- Tüm test logu
- Tüm eski sohbet
- Alakasız dokümanlar
- Genel tavsiyeler
- Tekrar tekrar aynı proje kuralları
- Secret/token/credential

## Bilgi nereye konmali?

| Bilgi tipi | En iyi yer |
| --- | --- |
| Repo genel kuralları | `AGENTS.md` / `CLAUDE.md` |
| Tekrarlanan workflow | Skill |
| Detaylı ama nadiren gereken bilgi | Skill `references/` dosyasi |
| Deterministik kontrol | Script / hook / CI |
| Büyük doküman arama | RAG / docs index |
| Tek task hedefi | Prompt |
| Tool sonucu | Kısa özet + gerektiğinde dosya/log referansi |
| Karar kaydi | ADR / docs / issue comment |
| Kişisel tercih | Memory, ama kısa ve doğrulanmış |

## AGENTS.md / CLAUDE.md neden faydalı?

Her prompt'ta sunlari tekrar yazmak kötü:

```text
Bu projede npm run lint kullan.
Typecheck npm run typecheck.
Error helper src/lib/http-error.ts.
Validation zod ile.
Finalde test sonucunu soyle.
```

Bunlar repo kuraliysa dosyaya koy:

```markdown
# Agent Instructions

## Commands

- Lint: npm run lint
- Typecheck: npm run typecheck
- Test: npm test

## Backend conventions

- Validation zod schemas ile yapilir.
- Error response formatı src/lib/http-error.ts ile ayni kalmali.

## Before final

- Degisen dosyalari listele.
- Calisan kontrolleri yaz.
```

Sonra prompt kisalir:

```text
AGENTS.md kurallarina uyarak users email validation bug'ini en kucuk diff ile duzelt.
```

## Skill ne zaman context tasarrufu sağlar?

Skill, tekrar eden proseduru prompt'tan ayırır.

Kötü:

```text
Her Express route degisikliginde validation, auth, status code, error response, tests, lint, typecheck, security, backward compatibility kontrol et...
```

Iyi:

```text
Use $express-api-quality-guard for this route change.
```

Skill avantajlari:

- Metadata kısa kalir.
- Full skill sadece gerekince yuklenir.
- Detaylı checklist `references/` altinda durur.
- Script varsa uzun komut/logic tekrar yazilmaz.

## Reference dosyasi ne zaman lazim?

`SKILL.md` çok uzuyorsa veya her task'ta gerekmeyen detay varsa reference dosyasina ayır.

Örnek:

```text
express-api-quality-guard/
  SKILL.md
  references/
    auth-patterns.md
    error-handling.md
    testing-checklist.md
```

`SKILL.md` sadece soyle der:

```text
Auth degisikligi varsa references/auth-patterns.md dosyasini oku.
Error response degisikligi varsa references/error-handling.md dosyasini oku.
```

Buna progressive disclosure denir: önce kısa bilgi, sonra ihtiyac olursa detay.

## Uzun log nasıl verilir?

Kötü:

```text
[5000 satir log paste]
Bu ne?
```

Iyi:

```text
Bu production hatasinin son 80 satir logu asagida.
Hedef:
- timeline cikar
- root cause hipotezleri listele
- hangi ek kanita ihtiyac var soyle

Log:
...
```

Daha iyi:

1. Logu dosyada tut.
2. `rg` ile ilgili hata satirlarini bul.
3. Sadece ilgili kisimlari modele ver.
4. Secret/PII temizle.

Prompt:

```text
Logun tamamini okuma. Sadece ERROR ve requestId=abc123 satirlarini incele. Gereksiz stack tekrarlarini ozetle.
```

## Dosya mi paste mi?

Paste et:

- Kısa snippet
- Tek fonksiyon
- Tek hata mesaji
- Kısa config

Dosyada tut:

- Uzun doküman
- Büyük log
- API spec
- Tekrarlanan talimat
- Skill reference
- Test çıktı arşivi

Agent aynı workspace'te dosya okuyabiliyorsa uzun içeriği sohbete yapistirma. Dosya yolunu ver:

```text
Bu dosyayi incele: docs/api/openapi.yaml
Sadece users endpoint'leriyle ilgili kisimlari kullan.
```

## Özetleme stratejisi

Uzun bir çalışma sonunda devam edeceksen araya "state summary" koy:

```text
Su ana kadarki durumu 10 maddede ozetle:
- kararlar
- degisen dosyalar
- calisan komutlar
- kalan riskler
- sonraki adim
```

Sonra yeni prompt'ta bu ozeti kullan:

```text
Asagidaki state summary'ye gore devam et. Eski sohbet detaylarini varsayma.
```

Iyi state summary:

- Kısa
- Dosya referansli
- Karar odakli
- Test kanitli
- Bilinmeyenleri ayırır

Kötü state summary:

- Uzun sohbet tekrari
- Duygu/yorum dolu
- Dosya/komut kanıtı yok
- Varsayimlari gerçek gibi yazar

## Context budget nasıl dusunulur?

Her task için token butcesini zihinsel olarak böl:

```text
20% task ve talimat
40% ilgili kod/dokuman
20% tool/test sonucu
20% modelin cevap alani
```

Bu oran sabit değil ama fikir su: input'u sisirirsen modelin cevap ve reasoning alani da baskilanir.

## Agentic coding için context hijyeni

Iyi workflow:

```text
1. Read-only discovery
2. Ilgili dosya listesi
3. Kisa plan
4. Dar kapsamli edit
5. Hedefli test
6. Kisa final kanit
```

Kötü workflow:

```text
Tum repo oku
Tum testleri kos
Tum loglari paste et
Her seyi ozetle
Sonra kod yaz
```

Agent'a sunu de:

```text
Ilgili olmayan dosyalari okuma. Yeni dosya okumadan once neden gerekli oldugunu belirt. Test logu cok uzunsa sadece fail olan kisimlari ozetle.
```

## Multi-agent context riski

Multi-agent sistemlerde context daha hızlı siser:

- Planner raporu
- Worker raporu
- Reviewer raporu
- Tester logu
- Orchestrator ozeti

Onlem:

- Her agent'a dar input ver.
- Her agent'tan structured ve kısa output işte.
- Shared state'i temiz tut.
- Raw log yerine özet + dosya yolu kullan.
- Review bulgularini dosya/satir ve riskle sinirla.

## RAG context'i de sisirebilir

RAG "ilgili bilgi getirir" ama yanlışış ayarlanirsa context coplugu olur.

Dikkat:

- Top-k çok yüksek olursa gereksiz doküman gelir.
- Chunk çok buyukse context dolar.
- Rerank yoksa alakasız parçalar ustte kalabilir.
- Eski dokümanlar yanlışış karar urettirebilir.

RAG prompt'u:

```text
Sadece verilen kaynaklari kullan. Kaynaklarda olmayan bilgi icin "kaynaklarda yok" de. Cevapta kullanilan kaynak id'lerini belirt.
```

## Maliyet azaltma pratikleri

- Basit islerde küçük/ucuz model kullan.
- Önce read-only analiz, sonra hedefli edit yap.
- Uzun loglari özetle veya filtrele.
- Tekrarlanan talimatlari `AGENTS.md`, `CLAUDE.md` veya skill'e tasi.
- Detaylı dokümanları RAG/reference dosyasi yap.
- Tool output'unu kisalt.
- Her task'ta tüm testleri kosma; önce hedefli test, sonra gerekirse full suite.
- Subagent sayisini gereksiz artirma.
- Final cevap formatini kısa tut.

## Kaliteyi bozmadan kisaltma

Kısa prompt kötü prompt değildir. Belirsiz prompt kotudur.

Kısa ama iyi:

```text
AGENTS.md kurallarina uyarak users email validation bug'ini duzelt. Once ilgili route/validation/test dosyalarini bul ve 5 maddelik plan ver. En kucuk diff ile uygula. Finalde test kaniti yaz.
```

Uzun ama kötü:

```text
Sen cok iyi bir muhendissin, temiz kod yaz, guvenli olsun, scalable olsun, best practice yap, her seyi dusun...
```

Genel kalite sifatlari token harcar ama davranışı netlestirmez.

## Prompt tekrarini azaltma

Tekrar eden prompt parçası:

```text
Finalde degisen dosyalar, calisan komutlar, riskler...
```

Bunu repo talimatina koy:

```markdown
## Final response format

- Changed files
- Checks run
- Behavior change
- Residual risk
```

Sonra prompt'ta:

```text
Final format icin AGENTS.md'ye uy.
```

## Context hijyeni checklist

Task basinda:

- Hedef net mi?
- Kabul kriteri var mi?
- Sadece ilgili dosyalar mi verildi?
- Gereksiz eski sohbeti tasiyor muyum?
- Secret/PII var mi?

Task sirasinda:

- Tool output'u çok uzun mu?
- Loglar filtrelendi mi?
- Agent alakasız dosya okuyor mu?
- Test ciktilari sadece gerekli kisimlariyla mi donuyor?

Task sonunda:

- Kısa state summary var mi?
- Kararlar dosyada/issue'da kalici hale geldi mi?
- Tekrarlanan bilgi skill/AGENTS.md/reference dosyasina tasinmali mi?

## Kısa cevap formulu

Context sismesini anlatman gerekirse:

```text
LLM sadece context window icindeki bilgiyi gorur. Sohbet uzadikca eski mesajlar dusurulebilir veya ozetlenebilir. Gereksiz uzun prompt, log ve dosya icerigi hem maliyeti artirir hem de modelin dikkatini dagitir. Bu yuzden kalici proje kurallarini AGENTS.md/CLAUDE.md'ye, tekrar eden workflow'lari skill'e, detayli referanslari dosyaya veya RAG'e koyarim. Prompt'ta sadece mevcut task icin gerekli hedef, sinir, context ve dogrulama kriterini tutarim.
```

