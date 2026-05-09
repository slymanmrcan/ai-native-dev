---
title: "18 - Prompting: Claude, Codex ve Diğer Modeller"
description: "Claude, Codex, Qwen, DeepSeek, Gemini ve diğer LLM/agent sistemlerinde etkili prompt yazma, task framing ve doğrulama yaklaşımı."
---

Prompt, modele "ne istedigini" soylemekten ibaret değil. AI-native geliştirmede prompt; hedef, bağlam, sinir, çıktı formati, tool kullanım beklentisi ve doğrulama kriterini birlikte vermektir.

Prompt'u sisirmeden context'i verimli kullanmak için [Context Hijyeni ve Maliyet](./19-context-hijyeni-maliyet/) sayfasını da oku.

Kısa formul:

```text
Hedef + Context + Sinirlar + Beklenen cikti + Dogrulama
```

## Kötü prompt vs iyi prompt

Kötü:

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
- Önce analiz isteniyor.
- Gereksiz refactor yasak.
- Test bekleniyor.
- Final kanıt bekleniyor.

## Prompt'un 5 parçası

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

### 4. Çıktı formati

Ne dondursun?

```text
Once 5 maddelik plan ver. Implementasyondan sonra finalde degisen dosyalari, calisan komutlari ve kalan riski listele.
```

### 5. Doğrulama

Nasıl kanitlayacak?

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

Burada modelden implementasyon değil dusunce ve plan aliyoruz.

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

Claude genelde uzun talimatlari ve yazılı gerekcelendirmeyi iyi takip eder. Claude Code'da prompt, `CLAUDE.md`, skills ve hooks ile birlikte dusunulur.

Claude Code için iyi prompt:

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

Yani her şeyi tek prompt'a yigmak yerine:

```text
CLAUDE.md = repo kurallari
Skill = workflow bilgisi
Hook = zorunlu kontrol
Prompt = bu task'in hedefi
```

## Codex prompting

Codex tarafında prompt daha çok "mühendislik görevi + dosya/scope + verification" formatinda calismali.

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

Codex için `AGENTS.md` varsa prompt daha kısa olabilir:

```text
AGENTS.md kurallarina uyarak users email validation bug'ini en kucuk diff ile duzelt. Once plan ver, sonra test kanitiyla finalle.
```

Codex skill kullanacaksan:

```text
Use $express-api-quality-guard to review this Express API change and run the relevant quality checks.
```

## Qwen / DeepSeek / open-weight modellerde prompting

Qwen, DeepSeek, Llama, Mistral gibi open veya API-compatible modellerde prompt daha explicit olmali. Bazi modeller tool use veya instruction takipte frontier modellere göre daha hassas olabilir.

Iyi pratik:

- Çıktı formatini net ver.
- Uzun belirsiz talimat yerine maddeler kullan.
- "Bilmiyorsan varsayim diye ayır" de.
- Tool schema ve JSON formatini net ver.
- Multi-step islerde önce plan, sonra uygulama işte.
- Daha küçük context ver, alakasız dosya/log yigma.

Örnek:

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

Open-weight modellerde özellikle:

- Prompt template runtime'a göre değişebilir.
- Thinking/non-thinking mod varsa task'a uygun seç.
- JSON çıktı istiyorsan schema basit tut.
- Tool call'u uygulama katmaninda validasyondan gecir.

## Gemini prompting

Gemini tarafında uzun context ve multimodal input güçlü olabilir. Ama uzun context verirken görev odakli isaretleme yap.

Örnek:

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

Uzun doküman verirken:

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

- Büyük refactor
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

## Tool/function calling için prompt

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

Model kötü cevap veriyorsa önce sunlara bak:

| Problem | Muhtemel sebep | Çözüm |
| --- | --- | --- |
| Alakasız kod degistirdi | Scope belirsiz | Dosya/modul siniri ver. |
| Test calistirmadi | Verification istenmedi | Finalden önce komutlari zorunlu yaz. |
| Uydurdu | Kaynak/context eksik | Read-only analiz ve kaynak işte. |
| Çok genel cevap verdi | Output formati yok | Basliklar veya JSON schema ver. |
| Fazla refactor yapti | "Clean code" gibi belirsiz hedef | "Gereksiz refactor yok, smallest diff" de. |
| Tool'u yanlışış kullandi | Tool amaci belirsiz | Tool selection kriteri ve parametre kurali yaz. |

## Provider'a göre kısa notlar

| Sistem | Prompt tarzi |
| --- | --- |
| Claude / Claude Code | Uzun talimat, plan, reasoning ve proje kurallarini iyi takip eder; `CLAUDE.md`, skill, hook ile tamamla. |
| Codex | Repo task'i, dosya kapsamı, diff, test ve final kanıt formatini net ver; `AGENTS.md` ve skills ile destekle. |
| Qwen / DeepSeek | Daha explicit, maddeli ve schema odakli prompt yaz; output formatini netlestir. |
| Gemini | Uzun/multimodal context'te ilgili bolumleri isaretle; çok context veriyorsan görev odagini koru. |
| Mistral / Codestral | Coding/FIM ve agent task'inda dosya kapsamı ve beklenen patch formatini net ver. |
| Llama/open-weight | Runtime prompt template ve model varyantina dikkat et; daha küçük, net, validate edilebilir promptlar kullan. |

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

## Kısa oz

- Prompt = hedef + context + sinir + output + doğrulama.
- Coding agent'a "hata var mi" deme; spesifik risk alanlari ver.
- Mevcut projede önce read-only analiz, sonra plan, sonra small diff.
- Claude/Codex gibi agent araclarinda prompt'u repo talimati, skill ve hook ile destekle.
- Qwen/DeepSeek/open-weight modellerde daha explicit ve schema odakli ol.
- Finalde her zaman kanıt işte: dosya, komut, test, risk.
