---
title: "18 - Prompting: Claude, Codex ve Diger Modeller"
description: Claude, Codex, Qwen, DeepSeek, Gemini ve diger LLM/agent sistemlerinde etkili prompt yazma, task framing ve dogrulama yaklasimi.
---

Prompt, modele "ne istedigini" soylemekten ibaret degil. AI-native gelistirmede prompt; hedef, baglam, sinir, cikti formati, tool kullanim beklentisi ve dogrulama kriterini birlikte vermektir.

Prompt'u sisirmeden context'i verimli kullanmak icin [Context Hijyeni ve Maliyet](./19-context-hijyeni-maliyet/) sayfasini da oku.

Kisa formul:

```text
Hedef + Context + Sinirlar + Beklenen cikti + Dogrulama
```

## Kotu prompt vs iyi prompt

Kotu:

```text
Bu kodu duzelt.
```

Iyi:

```text
Users update endpoint'inde invalid email kabul ediliyor. Ilgili route, validation ve test dosyalarini incele. Kod yazmadan once mevcut pattern'i ve en kucuk fix planini ozetle. Gereksiz refactor yapma. Fix sonrasi regression test ekle ve ilgili test komutunu calistir. Finalde degisen dosyalar ve calisan kontrolleri yaz.
```

Fark:

- Hedef belli.
- Etki alani belli.
- Once analiz isteniyor.
- Gereksiz refactor yasak.
- Test bekleniyor.
- Final kanit bekleniyor.

## Prompt'un 5 parcasi

### 1. Hedef

Ne istiyorsun?

```text
Password reset endpoint'inde expired token icin 400 yerine 401 donuyor. Bunu mevcut API contract'a gore duzelt.
```

### 2. Context

Model neyi bilmeli?

```text
Ilgili dosyalar:
- src/routes/auth.ts
- src/services/password-reset.ts
- tests/auth/password-reset.test.ts

Mevcut error helper: src/lib/http-error.ts
```

### 3. Sinirlar

Ne yapmamali?

```text
Gereksiz refactor yapma. Public response shape'i degistirme. Sadece auth route ve ilgili testlere dokun.
```

### 4. Cikti formati

Ne dondursun?

```text
Once 5 maddelik plan ver. Implementasyondan sonra finalde degisen dosyalari, calisan komutlari ve kalan riski listele.
```

### 5. Dogrulama

Nasil kanitlayacak?

```text
npm run lint --if-present
npm test -- password-reset
```

## Genel LLM prompt'u

Chat modeline analiz yaptirirken:

```text
Rol: Senior backend engineer gibi dusun.

Hedef:
Bu production bug icin root cause hipotezleri ve ilk kontrol adimlarini cikar.

Context:
[log ozeti]
[ilgili endpoint]
[son deploy notu]

Sinir:
Kesin bilmedigin seyleri varsayim olarak ayir. Kod yazma.

Cikti:
1. Olası root cause'lar
2. Dogrulama adimlari
3. En hizli mitigation
4. Kalici fix icin test onerisi
```

Burada modelden implementasyon degil dusunce ve plan aliyoruz.

## Coding agent prompt'u

Codex, Claude Code, Cursor, Windsurf gibi agent'lara prompt yazarken daha operasyonel ol.

```text
Bu repoda read-only analiz yap. Kod yazma.

Hedef:
Invoice total rounding bug'inin hangi dosyalardan kaynaklanabilecegini bul.

Bakilacaklar:
- route/controller
- service/domain logic
- money/decimal helper
- testler

Cikti:
- ilgili dosyalar
- mevcut davranis
- root cause hipotezleri
- en kucuk fix plani
- calistirilacak testler
```

Sonraki prompt:

```text
Plani uygula. Sadece planladigin dosyalari degistir. Var olan money helper'i kullan; yeni decimal utility yazma. Regression test ekle. Sonra ilgili testleri calistir ve sonucu finalde bildir.
```

## Claude / Claude Code prompting

Claude genelde uzun talimatlari ve yazili gerekcelendirmeyi iyi takip eder. Claude Code'da prompt, `CLAUDE.md`, skills ve hooks ile birlikte dusunulur.

Claude Code icin iyi prompt:

```text
Bu Express API degisikligini uygula. Once mevcut validation ve error handling pattern'ini oku. Kod yazmadan once plan ver.

Sinirlar:
- Gereksiz refactor yok.
- Response shape degismeyecek.
- Sadece users route, validation ve ilgili test dosyasi.

Dogulama:
- npm run lint --if-present
- npm test -- users

Final:
- Degisen dosyalar
- Calisan komutlar
- Risk/geri uyumluluk notu
```

Claude Code'da daha iyi seviye:

- `CLAUDE.md` ile kalici proje kurali.
- Skill ile tekrar eden prosedur.
- Hook ile test/lint zorunlulugu.
- Subagent ile review/debug ayrimi.

Yani her seyi tek prompt'a yigmak yerine:

```text
CLAUDE.md = repo kurallari
Skill = workflow bilgisi
Hook = zorunlu kontrol
Prompt = bu task'in hedefi
```

## Codex prompting

Codex tarafinda prompt daha cok "muhendislik gorevi + dosya/scope + verification" formatinda calismali.

Iyi Codex prompt:

```text
Bu projede users email update validation bug'ini duzelt.

Once:
- ilgili route/validation/test dosyalarini bul
- mevcut pattern'i ozetle
- kod yazmadan once plan ver

Uygularken:
- diff'i kucuk tut
- alakasiz refactor yapma
- yeni test ekle

Finalden once:
- npm run lint --if-present
- npm test -- users

Finalde:
- degisen dosyalar
- calisan komutlar
- davranis degisikligi
- kalan risk
```

Codex icin `AGENTS.md` varsa prompt daha kisa olabilir:

```text
AGENTS.md kurallarina uyarak users email validation bug'ini en kucuk diff ile duzelt. Once plan ver, sonra test kanitiyla finalle.
```

Codex skill kullanacaksan:

```text
Use $express-api-quality-guard to review this Express API change and run the relevant quality checks.
```

## Qwen / DeepSeek / open-weight modellerde prompting

Qwen, DeepSeek, Llama, Mistral gibi open veya API-compatible modellerde prompt daha explicit olmali. Bazi modeller tool use veya instruction takipte frontier modellere gore daha hassas olabilir.

Iyi pratik:

- Cikti formatini net ver.
- Uzun belirsiz talimat yerine maddeler kullan.
- "Bilmiyorsan varsayim diye ayir" de.
- Tool schema ve JSON formatini net ver.
- Multi-step islerde once plan, sonra uygulama iste.
- Daha kucuk context ver, alakasiz dosya/log yigma.

Ornek:

```text
Task: Review this API diff.

Focus only on:
1. correctness bugs
2. missing tests
3. security/auth issues
4. backward compatibility

Do not comment on style unless it creates a real maintenance risk.

Output JSON:
{
  "findings": [
    {
      "severity": "P0|P1|P2|P3",
      "file": "...",
      "line": 0,
      "issue": "...",
      "why_it_matters": "...",
      "suggested_fix": "..."
    }
  ],
  "summary": "..."
}
```

Open-weight modellerde ozellikle:

- Prompt template runtime'a gore degisebilir.
- Thinking/non-thinking mod varsa task'a uygun sec.
- JSON cikti istiyorsan schema basit tut.
- Tool call'u uygulama katmaninda validasyondan gecir.

## Gemini prompting

Gemini tarafinda uzun context ve multimodal input guclu olabilir. Ama uzun context verirken gorev odakli isaretleme yap.

Ornek:

```text
Bu tasarim screenshot'i ve component kodunu karsilastir.

Bakilacaklar:
- layout farklari
- spacing
- renk/token uyumu
- responsive riskler

Kod yazmadan once bulgulari tablo halinde ver.
Sonra sadece component CSS'inde gerekli minimal degisikligi oner.
```

Uzun dokuman verirken:

```text
Sadece "API authentication" ve "rate limits" bolumlerini kullan. Diger bolumleri karar verirken kullanma.
```

## Prompting pattern'leri

### Read-only first

```text
Kod yazma. Once ilgili dosyalari, mevcut davranisi, riskleri ve testleri ozetle.
```

Ne zaman?

- Mevcut proje
- Belirsiz task
- Riskli alan

### Plan then act

```text
Once 5 maddelik plan ver. Ben onaylamadan kod degistirme.
```

Ne zaman?

- Buyuk refactor
- Migration
- Production etkisi

### Small diff

```text
En kucuk davranis degisikligiyle uygula. Alakasiz refactor yapma.
```

Ne zaman?

- Bug fix
- PR review maliyetini dusurmek

### Evidence required

```text
Finalde degisen dosyalar, calisan test komutlari ve kalan riskleri yaz. Test calistiramadiysan nedenini belirt.
```

Ne zaman?

- Her coding agent task'i.

### Critic / reviewer

```text
Bu diff'i correctness, missing tests, security ve backward compatibility acisindan review et. Stil yorumu yapma.
```

Ne zaman?

- PR review
- AI-generated diff review

### Compare options

```text
Bu problemi cozen 3 alternatif yaklasimi karsilastir: en kucuk fix, orta vadeli refactor, uzun vadeli mimari cozum. Her biri icin risk, maliyet ve test ihtiyacini yaz.
```

Ne zaman?

- Mimari karar
- Teknik borc

## Tool/function calling icin prompt

Tool kullanan agent'a:

```text
Gerekli bilgiyi almak icin read-only tools kullanabilirsin. Write tool kullanmadan once plan ver. Tool sonucunda hata alirsan varsayim yapma; hatayi ozetle ve alternatif adim oner.
```

Tool schema kullanan app'te:

```text
If you need data, call exactly one of the available tools.
Do not invent IDs.
If required parameters are missing, ask for them.
Return final answer only after tool result is observed.
```

## RAG prompt'u

RAG'de modelin kaynaktan sapmasini engelle:

```text
Sadece verilen kaynaklara dayanarak cevap ver. Kaynaklarda olmayan bilgi icin "kaynaklarda yok" de. Cevapta hangi kaynak parcasini kullandigini belirt.
```

RAG review prompt'u:

```text
Bu cevabi kaynaklara gore denetle. Her iddia icin kaynak var mi yok mu isaretle. Kaynaksiz iddialari listele.
```

## Prompt debug checklist

Model kotu cevap veriyorsa once sunlara bak:

| Problem | Muhtemel sebep | Cozum |
| --- | --- | --- |
| Alakasiz kod degistirdi | Scope belirsiz | Dosya/modul siniri ver. |
| Test calistirmadi | Verification istenmedi | Finalden once komutlari zorunlu yaz. |
| Uydurdu | Kaynak/context eksik | Read-only analiz ve kaynak iste. |
| Cok genel cevap verdi | Output formati yok | Basliklar veya JSON schema ver. |
| Fazla refactor yapti | "Clean code" gibi belirsiz hedef | "Gereksiz refactor yok, smallest diff" de. |
| Tool'u yanlis kullandi | Tool amaci belirsiz | Tool selection kriteri ve parametre kurali yaz. |

## Provider'a gore kisa notlar

| Sistem | Prompt tarzi |
| --- | --- |
| Claude / Claude Code | Uzun talimat, plan, reasoning ve proje kurallarini iyi takip eder; `CLAUDE.md`, skill, hook ile tamamla. |
| Codex | Repo task'i, dosya kapsamı, diff, test ve final kanit formatini net ver; `AGENTS.md` ve skills ile destekle. |
| Qwen / DeepSeek | Daha explicit, maddeli ve schema odakli prompt yaz; output formatini netlestir. |
| Gemini | Uzun/multimodal context'te ilgili bolumleri isaretle; cok context veriyorsan gorev odagini koru. |
| Mistral / Codestral | Coding/FIM ve agent task'inda dosya kapsamı ve beklenen patch formatini net ver. |
| Llama/open-weight | Runtime prompt template ve model varyantina dikkat et; daha kucuk, net, validate edilebilir promptlar kullan. |

## Kopyalanabilir coding prompt template

```text
Hedef:
  ...

Context:
  - Ilgili dosyalar:
  - Mevcut davranis:
  - Kabul kriterleri:

Sinirlar:
  - Kod yazmadan once plan ver.
  - Gereksiz refactor yapma.
  - Sadece su alanlara dokun:

Uygulama:
  - Mevcut pattern'i koru.
  - Gerekirse test ekle/guncelle.

Dogulama:
  - npm run lint --if-present
  - npm run typecheck --if-present
  - npm test -- <target>

Final:
  - Degisen dosyalar
  - Calisan komutlar
  - Davranis degisikligi
  - Kalan riskler veya calistirilamayan kontroller
```

## Kisa oz

- Prompt = hedef + context + sinir + output + dogrulama.
- Coding agent'a "hata var mi" deme; spesifik risk alanlari ver.
- Mevcut projede once read-only analiz, sonra plan, sonra small diff.
- Claude/Codex gibi agent araclarinda prompt'u repo talimati, skill ve hook ile destekle.
- Qwen/DeepSeek/open-weight modellerde daha explicit ve schema odakli ol.
- Finalde her zaman kanit iste: dosya, komut, test, risk.
