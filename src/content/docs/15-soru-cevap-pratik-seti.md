---
title: 15 - Soru Cevap Pratik Seti
description: AI-native developer mulakati icin olasi soru varyasyonlari, orta cevaplar, guclu cevaplar ve dikkat noktasi.
---

Bu sayfa pratik icin. Format su:

- Soru
- Dusunme noktasi
- Orta cevap
- Daha guclu cevap
- Dikkat edilecek sey

Amac ezberlemek degil; ayni mantigi farkli sorulara uygulayabilmek.

## 1. LLM ile klasik program farki

### Soru

LLM ile klasik bir yazilim programinin temel farki nedir? Kendi cumlelerinle acikla.

### Dusunme noktasi

Klasik program deterministik kurallarla calisir. LLM ise egitimden ogrendigi pattern'lere gore olasiliksal token uretir.

### Orta cevap

Klasik yazilimda kurallari developer yazar, program o kurallari calistirir. LLM'de ise model buyuk veriden istatistiksel pattern'ler ogrenir ve gelen input'a gore en olasi cevabi uretir.

### Daha guclu cevap

Klasik programda davranis genelde kodlanan algoritma ve explicit kurallarla belirlenir; ayni input ayni kosullarda ayni output'u verir. LLM ise egitim verisinden ogrenilmis agirliklarla calisan olasiliksal bir modeldir. Metni token'lara ayirir, baglama bakar ve siradaki token icin olasilik dagilimi uretir. Bu yuzden LLM deterministik yazilimdan cok, tahmin yapan ve context'e duyarlı bir model gibi dusunulmelidir.

### Dikkat

- `signed/unsigned` degil, `labeled/unlabeled` veri denir.
- "LLM de yazilimdir" dogru ama cevap icin yeterli degil; fark olasiliksal model ve egitimle ogrenilen agirliklar.

## 2. Token nedir?

### Soru

LLM bir sonraki kelimeyi nasil tahmin eder? Token ne demek?

### Dusunme noktasi

LLM kelime kelime degil token token calisir. Token kelime, kelime parcasi, bosluk veya noktalama olabilir.

### Orta cevap

Token, modelin metni boldugu parcalardir. LLM bu token'lari okuyup baglama gore siradaki token'in ne olabilecegini tahmin eder.

### Daha guclu cevap

LLM once metni token'lara boler. Her token sayisal temsile cevrilir ve transformer katmanlari baglamdaki iliskileri isler. Model output olarak "siradaki token su olsun" diye tek bir kesin cevap vermez; olasilik dagilimi uretir. Decoding ayarlarina gore bu dagilimdan bir token secilir ve cevap token token olusur.

### Dikkat

- Token sadece "harcanan sey" degil; modelin temel isleme birimidir.
- Token maliyet ve context window hesaplamasinda kullanildigi icin pratikte de onemlidir.

## 3. Context ve memory

### Soru

ChatGPT/Claude onceki konusmalari gercekten hatirliyor mu?

### Dusunme noktasi

Modelin "hatirlamasi" ile context'e onceki mesajlarin tekrar verilmesi farkli seylerdir.

### Orta cevap

Genelde onceki mesajlari context olarak tekrar modele veriyoruz. Model aslinda o an context window icinde ne varsa onu goruyor.

### Daha guclu cevap

LLM'in cevap aninda gordugu sey context window'dur. Onceki mesajlar, sistem talimatlari, tool sonuclari ve dosya icerikleri bu pencereye sigdigi kadar modele verilir. Uzun sohbetlerde eski mesajlar dusurulebilir veya ozetlenebilir. Bu yuzden "model hatirliyor" demek yerine "ilgili bilgi yeniden context'e ekleniyor" demek daha dogru.

### Dikkat

- Memory varsa bile bu urun katmanidir; temel modelin agirliklari her sohbetten sonra kendiliginden guncellenmez.

## 4. Claude Haiku / Sonnet / Opus

### Soru

Claude Haiku, Sonnet, Opus farki nedir? Hangi durumda hangisini kullanirsin?

### Dusunme noktasi

Hiz, maliyet ve zeka dengesi.

### Orta cevap

Haiku hizli ve ucuzdur, basit islerde kullanilir. Sonnet hiz ve zeka dengesi sunar, kodlama ve analiz icin iyidir. Opus en guclu ama daha pahali ve yavas olabilir, zor reasoning islerinde kullanilir.

### Daha guclu cevap

Model secimini gorevin riskine ve maliyetine gore yaparim. Yuksek hacimli extraction, basit routing veya rutin siniflandirma icin Haiku mantikli olur. Kod yazma, RAG cevabi, repo analizi ve gunluk agent workflow'u icin Sonnet iyi denge verir. Cok belirsiz mimari karar, zor debug veya kapsamli refactor gibi daha derin muhakeme isteyen islerde Opus kullanirim. Production'da model secimini benchmark ezberiyle degil kendi eval/test setimle dogrularim.

### Dikkat

- "Normal konusma" bile hacim ve kalite ihtiyacina gore Haiku veya Sonnet olabilir.
- Kod ve analiz icin Haiku genelde ilk tercih degildir; Sonnet daha guvenli dengedir.

## 5. MCP nedir?

### Soru

MCP nedir, ne ise yarar?

### Dusunme noktasi

MCP, modele dis sistemlerle konusmak icin standart protokol saglar.

### Orta cevap

MCP, AI modelini GitHub, veritabani, dosya sistemi gibi dis araclara baglayan standarttir. Her arac icin ayri entegrasyon yazmak yerine MCP server uzerinden standart sekilde tool saglanir.

### Daha guclu cevap

MCP, Model Context Protocol'dur. Bir AI host/client ile dis kaynaklar arasinda standart client-server baglantisi kurar. MCP server tool, resource ve prompt expose edebilir. Mesela GitHub MCP server issue/PR bilgisini, Postgres MCP server read-only sorgulari, Figma MCP server tasarim verisini modele sunabilir. Degeri su: her model/host icin ayri entegrasyon yazmak yerine tek bir protokol uzerinden araclar paylasilir.

### Dikkat

- MCP modelin kendisi degil, entegrasyon protokoludur.
- MCP server kurmak yeni izin ve guvenlik riski ekler.

## 6. MCP olmasaydi ne olurdu?

### Soru

MCP olmasaydi Claude'a veya Codex'e "su dosyayi oku, GitHub issue'yu getir" diyebilir miydik?

### Dusunme noktasi

Yapilirdi ama her ortam ve tool icin ozel entegrasyon gerekirdi.

### Orta cevap

Evet yapilabilirdi ama her arac icin ayri entegrasyon yazmak gerekirdi. MCP bu isi standart hale getiriyor.

### Daha guclu cevap

MCP olmadan da tool entegrasyonu mumkun olurdu fakat her host/model/arac kombinasyonu icin ozel adapter gerekir. MCP bu `N x M` problemine standart getirir. Bir GitHub MCP server yazarsan, MCP destekleyen farkli host'lar bu server'i benzer sekilde kullanabilir. Bu hem gelistirme maliyetini azaltir hem de tool discovery, config ve permission modelini daha duzenli hale getirir.

### Dikkat

- "MCP her seyi otomatik guvenli yapar" deme. Protokol standart saglar, guvenlik tasarimi yine gerekir.

## 7. Hook nedir?

### Soru

Hook nedir? Claude Code'da ne ise yarar?

### Dusunme noktasi

Hook, belirli olaylara takilan deterministik otomasyondur.

### Orta cevap

Hook, bir olay olmadan once veya sonra otomatik calisan script'tir. Claude Code'da Claude kod yazdiktan sonra lint/test calistirmak veya riskli komutlari engellemek icin kullanilabilir.

### Daha guclu cevap

Hook, agent'in yasam dongusundeki belirli event'lere baglanan deterministik komuttur. Claude Code'da `PreToolUse`, `PostToolUse`, `Stop` gibi event'lerde calisabilir. Mesela Claude dosya editledikten sonra `npm test` ve `npm run lint` calistiran bir `PostToolUse` hook'u kurabilirim. Test fail olursa exit code `2` ile Claude'a bloklayici geri bildirim veririm. Bu sayede kalite sadece prompt'a kalmaz, otomatik kapidan gecmek zorunda olur.

### Dikkat

- Hook "prompt" degildir; modelin niyetinden bagimsiz calisan script'tir.

## 8. Skill nedir?

### Soru

Skill nedir? Persona veya prompt'tan farki ne?

### Dusunme noktasi

Skill rol yapmak degil, tekrar kullanilabilir prosedur ve kaynak paketidir.

### Orta cevap

Skill, Claude'a belirli bir isi nasil yapacagini ogreten dosya/klasor yapisidir. `SKILL.md` icinde talimatlar olur, gerekirse script ve referans dosyalari eklenir.

### Daha guclu cevap

Skill, agent'a domain veya workflow bilgisi veren paketlenmis yetenektir. Genelde `SKILL.md` frontmatter'i, aciklama, talimatlar, opsiyonel `scripts/`, `references/` ve `templates/` dosyalarindan olusur. Persona "UI designer gibi davran" demektir; skill ise "bu projede UI token'lari su dosyadan al, su testleri calistir, component yazarken su pattern'i uygula" gibi prosedur ogretir. Skill model tarafindan ihtiyac olunca yuklenir, bu da progressive disclosure saglar.

### Dikkat

- "Teacher persona" tek basina skill degil; skill olmasi icin tekrar kullanilabilir talimat/prosedur ve gerekirse dosya/script gerekir.

## 9. Agent nedir?

### Soru

Agent nedir? Chatbot'tan farki ne?

### Dusunme noktasi

Agent hedefe ulasmak icin plan yapar, tool kullanir, sonucu gozler, gerekirse tekrar dener.

### Orta cevap

Chatbot cevap verir ve biter. Agent ise hedef alir, plan yapar, arac kullanir, dosya okur/yazar, test calistirir ve sonucu kontrol eder.

### Daha guclu cevap

Agent, LLM'in tool use ve feedback loop ile hedefe ilerledigi calisma modelidir. Sadece metin uretmez; context toplar, plan yapar, MCP/tool cagirir, dosya degistirir, test sonucunu okur, hataya gore planini gunceller ve finalde kanitla cevap verir. Bu yuzden agent tasariminda tool izinleri, context kalitesi, hook/CI kontrolleri ve review sureci kritik hale gelir.

### Dikkat

- Agent "koda mudahale eden program" olabilir ama asil fark otonom dongu ve tool kullanimi.

## 10. 50 musteri maili senaryosu

### Soru

50 farkli musteri mailini okuyup her birine uygun cevap taslagi hazirlaman gerekiyor. AI ile nasil yaparsin?

### Dusunme noktasi

Tek seferlik mi, duzenli mi? Cevap taslagi mi, otomatik gonderim mi? Hassas veri var mi?

### Orta cevap

Once isin tek seferlik mi duzenli mi oldugunu anlarim. Tek seferlikse mailleri export edip modele topluca kategorilendirip cevap taslagi hazirlatirim. Duzenliyse Gmail/Outlook API veya MCP ile mail sistemine baglanan bir workflow kurarim. Cevaplari otomatik gondermek yerine once insan review'undan geciririm.

### Daha guclu cevap

Once kapsam ve riskleri netlestiririm: mailler hangi sistemde, hassas veri var mi, sadece taslak mi isteniyor, duzenli workflow mu tek seferlik mi? Tek seferlikse mailleri CSV/JSON olarak alip modelden kategori, oncelik, duygu ve cevap taslagi urettiririm. Duzenli ise Gmail/Outlook API veya MCP connector ile read-only mail cekme, template secme, draft olusturma pipeline'i kurarim. Kritik veya negatif sentiment iceren mailleri insan review'una ayiririm. Otomatik gonderim icin onay mekanizmasi ve audit log olmadan ilerlemem.

### Dikkat

- "Direkt hepsini gonderirim" zayif cevap.
- Burada Claude Code sart degil; API, MCP, spreadsheet, script veya app workflow olabilir.

## 11. PR review senaryosu

### Soru

Junior developer 200 satirlik PR acti. AI ile review'u nasil hizlandirirsin?

### Dusunme noktasi

AI'a "hata var mi?" diye genel sormak yerine spesifik review boyutlari ver.

### Orta cevap

AI'a diff'i verip correctness, missing test, edge case, security ve proje pattern'lerine uyum acisindan review ettiririm. AI'in bulgularini kendim filtrelerim; kritik karar ve final review bende kalir.

### Daha guclu cevap

Once PR'in amacini ve ilgili testleri anlarim. AI'a diff'i verip "stil yorumu yapma; correctness, security, backward compatibility, missing test ve existing wrapper/pattern kullanimi acisindan somut bulgu listele" derim. Sonra AI bulgularini dosya/satir ve davranis riskiyle kontrol ederim. Testler gecmis mi, yeni davranis testlenmis mi, alakasiz refactor var mi bakarim. AI review'u hizlandirir ama junior'a gidecek feedback'i ben sade ve ogretici hale getiririm.

### Dikkat

- AI reviewer stil/naming'e cok takilabilir; onceligi davranis ve risk olarak sinirla.
- "Testler gecti" review'un bittigi anlamina gelmez.

## 12. Production bug + demo senaryosu

### Soru

Sabah demo var, gece production bug cikmis. Loglar var. Ne yaparsin?

### Dusunme noktasi

Zaman baskisi var: once etki ve mitigation, sonra kalici fix.

### Orta cevap

Loglari AI ile ozetletir, root cause hipotezlerini cikaririm. Hatayi reproduce etmeye calisirim. Demo yakinsa ve kalici fix uzun surecekse feature flag ile kapatir veya guvenli bir workaround uygularim. Sonra kalici fix ve regression test yazarim.

### Daha guclu cevap

Once incident moduna gecerim: etkilenen kullanici/endpoint, baslama zamani, severity ve demo etkisini belirlerim. Loglari modele veriyorsam secret/PII temizlerim ve "timeline, root cause hipotezleri, reproduce path, mitigation secenekleri" isterim. Zaman azsa kalici refactor'a girmem; feature flag, rollback, config degisikligi veya minimal hotfix ile demoyu kurtaririm. Demo sonrasi bug'i regression test ile sabitler, root cause'u kalici olarak cozer ve postmortem/monitoring notu eklerim.

### Dikkat

- Demo icin hardcode/workaround gercek hayatta olabilir ama cevapta "gecici, kontrollu, rollback'li" diye anlat.

## 13. Claude Code ile yeni projeye baslama

### Soru

Yeni projeye basliyorsunuz ve Claude Code kullanacaksin. Nereden baslarsin?

### Dusunme noktasi

Ilk is kod yazdirmak degil, proje kurallari ve kalite workflow'u kurmak.

### Orta cevap

Once stack, use case ve fazlari belirlerim. `CLAUDE.md` ile proje kurallarini, build/test komutlarini ve coding conventions'i yazarim. Sonra kucuk parcalarla implementasyon yaptirip her fazda test ederim.

### Daha guclu cevap

Once projenin hedefini, stack'ini, kabul kriterlerini ve kalite komutlarini netlestiririm. Claude Code icin `CLAUDE.md` olusturur; build, lint, typecheck, test komutlari, dosya yapisi, style ve "finalden once calistirilacak kontroller"i yazarim. Gerekirse proje skill'i eklerim. Kaliteyi sadece prompt'a birakmamak icin hook/CI planlarim. Ilk task'i kucuk tutar, Claude'dan once read-only plan ister, sonra diff + test kanitiyle ilerlerim.

### Dikkat

- `CLAUDE.md` detayli prompt gibi dusunulebilir ama repo-ozel ve kisa olmalidir.

## 14. AI kodu production'a alinir mi?

### Soru

AI kod yazdi, testler geciyor. Direkt production'a alir misin?

### Dusunme noktasi

Test gecmesi gerekli ama yeterli degildir.

### Orta cevap

Direkt almam. Kodu review ederim, security, edge case, okunabilirlik ve proje standartlarina bakarim. Testler gectiyse bile AI yanlis abstraction veya guvenlik riski uretmis olabilir.

### Daha guclu cevap

Hayir, sadece "AI yazdi ve testler gecti" production icin yeterli kanit degil. Once diff kapsamına bakarim: alakasiz refactor var mi, mevcut pattern'e uyuyor mu, edge case ve backward compatibility korunmus mu? Security/auth/data etkisi varsa daha detayli review yaparim. Testlerin dogru davranisi kilitledigini kontrol ederim. Gerekirse staging/canary/feature flag ve rollback planı ile alirim. AI hizlandirir ama production karari muhendislik kararidir.

### Dikkat

- "Test geciyor = tamam" zayif cevap.
- "AI koduna guvenilmez" de tek basina zayif; dogrulama sistemiyle kullanilir.

## 15. MCP mi API mi?

### Soru

Bir dis sisteme baglanacaksin. MCP mi yazarsin, direkt API entegrasyonu mu?

### Dusunme noktasi

AI agent'in kullanacagi tekrar kullanilabilir tool ise MCP mantikli. Uygulamanin kendi business flow'u ise direkt API daha mantikli olabilir.

### Orta cevap

Eger bu entegrasyonu AI agent'larin tool olarak kullanmasi gerekiyorsa MCP yazarim. Sadece uygulamanin runtime business logic'i icinse direkt API entegrasyonu daha uygun olabilir.

### Daha guclu cevap

Karari kullanim yerine gore veririm. GitHub issue okuma, docs search, DB read-only analiz gibi agent'in farkli ortamlarda kullanacagi tool ise MCP iyi secimdir. Ama uygulamanin kendi checkout/payment/email akisi gibi production runtime logic'i ise normal API integration ve backend service daha dogru olur. MCP server yazarsam tool schema, permission, dry-run, audit log ve output redaction tasarlarim.

### Dikkat

- MCP her API entegrasyonunun yerine gecmez; agent-facing entegrasyon standardidir.

## 16. Skill mi hook mu?

### Soru

Claude Code'da quality guard kuracaksin. Skill mi hook mu kullanirsin?

### Dusunme noktasi

Ikisi farkli sorumluluk tasir, beraber kullanilabilir.

### Orta cevap

Skill ile Claude'a kalite kurallarini ogretirim. Hook ile lint/test gibi kontrolleri otomatik ve zorunlu calistiririm.

### Daha guclu cevap

Skill ve hook'u beraber kullanirim. Skill, agent'a Express API kalite politikasini ogretir: validation, error handling, test beklentisi, proje pattern'i. Hook ise bunu deterministik hale getirir: `PostToolUse` veya `Stop` event'inde lint/test/typecheck script'i calisir. Fail olursa exit code `2` ile Claude'a bloklayici feedback doner. Boylece kalite sadece prompt'a degil otomatik kapiya baglanir.

### Dikkat

- Skill "bilgi/prosedur"; hook "zorunlu calisan mekanizma".

## 17. Devam eden projede AI kullanimi

### Soru

Devam eden buyuk bir projede LLM ile feature gelistirirken nelere dikkat edersin?

### Dusunme noktasi

Once impact analysis, sonra kucuk diff, sonra test/review.

### Orta cevap

Once mevcut kodu ve ilgili testleri AI'a inceletirim. Feature'i kucuk parcalara bolerim. Mevcut pattern'e uyacak sekilde implementasyon yaptirir, test/lint/typecheck calistirir, AI'in diff'ini kendim review ederim.

### Daha guclu cevap

Devam eden projede ilk is kod yazdirmak degil etki alanini bulmaktir. Agent'a read-only discovery yaptirir; route, service, test, schema, auth ve error handling etkisini listelerim. Sonra en kucuk diff planini isterim. Gereksiz refactor'u yasaklar, mevcut wrapper/pattern'i kullandiririm. Degisiklikten sonra hedefli test, lint, typecheck ve gerekirse integration test calistiririm. Son olarak AI'a self-review yaptirir ama final davranis ve risk review'unu kendim yaparim.

### Dikkat

- Devam eden projede buyuk refactor + feature ayni PR'a konmaz.

## 18. Hazir MCP kullanma

### Soru

Hazir bir MCP server buldun. Direkt kurar misin?

### Dusunme noktasi

MCP server yeni yazilim ve yeni izin katmani demektir.

### Orta cevap

Direkt kurmam. Kaynagina, maintainer'ina, istedigi izinlere, env var'lara ve tool listesine bakarim. Once read-only scope ile denerim.

### Daha guclu cevap

Once resmi MCP Registry veya vendor docs'ta olup olmadigina bakarim. Package kaynagi, maintainer, release tarihi, required permissions, env vars ve tool davranisini incelerim. DB/GitHub/email gibi sistemlerde read-only token ile baslarim. Tool output secret sizdiriyor mu, write aksiyonlarda dry-run var mi, audit log var mi kontrol ederim. Production'a almadan version pinler, least privilege ve isolation uygularim.

### Dikkat

- Community kataloglar keşif icin iyidir ama guven icin yeterli degildir.

## 19. Model secimi

### Soru

Haiku/Sonnet/Opus veya GPT mini/frontier/Codex gibi modeller arasinda nasil secim yaparsin?

### Dusunme noktasi

Gorev tipi, maliyet, latency, reasoning ve tool/coding ihtiyaci.

### Orta cevap

Basit ve yuksek hacimli islerde ucuz/hizli modeli, kodlama ve analizde orta/guclu modeli, cok zor reasoning ve refactor islerinde en guclu modeli kullanirim.

### Daha guclu cevap

Model secimini gorev sinifina gore yaparim. Extraction, routing, basit siniflandirma gibi islerde mini/haiku/flash sinifi yeterli olabilir. Repo icinde kod degistirme, test failure analizi ve agent workflow icin Codex/Sonnet/Devstral gibi coding guclu modelleri secerim. Cok belirsiz mimari karar veya zor incident analizinde frontier reasoning model kullanirim. RAG icin sadece chat modeli degil embedding + rerank pipeline dusunurum. Son karari kendi eval setim, latency ve maliyetle dogrularim.

### Dikkat

- "En guclu model her zaman en iyi" degil.
- "Ucuz model her seyi cozer" de degil.

## 20. Kapanis cevabi formulu

Bir senaryo cevabini bilmiyorsan su iskeleti kullan:

```text
Once kapsam ve riski netlestiririm.
AI'a once read-only analiz yaptiririm.
Isi kucuk ve dogrulanabilir parcalara bolerim.
Gerekiyorsa MCP/API/tool ile veri toplarim.
Implementasyonu dar kapsamli tutarim.
Test/lint/typecheck veya manuel kanitla dogrularim.
Riskli yerde rollback/dry-run/audit planlarim.
Finalde degisen dosyalar, test kaniti ve kalan riskleri soylerim.
```

## 21. Multi-agent orchestration

### Soru

Multi-agent system veya LLM orchestration nedir? Planner, worker, reviewer gibi roller ne ise yarar?

### Dusunme noktasi

Birden fazla agent kullanmak, ayni modele uc kere soru sormak degil; rol, context, tool ve cikti sorumluluklarini ayirmaktir.

### Orta cevap

Multi-agent sistemde birden fazla agent farkli rollerle calisir. Planner gorevi parcalara ayirir, worker implementasyon yapar, reviewer ciktiyi kontrol eder. Orchestrator bu adimlari siralar ve sonuclari birlestirir.

### Daha guclu cevap

LLM orchestration, model/tool/agent adimlarini kontrollu bir workflow olarak yonetmektir. Tek agent yerine planner, researcher, coder, reviewer ve tester gibi roller ayirabilirim. Planner kod yazmaz; scope, risk ve plan cikarir. Worker dar kapsamli isi yapar. Reviewer sadece diff'i correctness, security, missing test ve backward compatibility acisindan inceler. Orchestrator ara sonuclari birlestirir, max iteration ve step limit koyar, son kaliteyi test/hook/CI ile dogrular. Multi-agent her zaman gerekli degildir; basit islerde koordinasyon maliyeti faydayi asabilir.

### Dikkat

- Multi-agent kalite garantisi degil; hook/CI/test olmadan agent'lar topluca yanlis karar verebilir.
- Detayli konu icin [Multi-Agent ve Orchestration](./16-multi-agent-orchestration/) sayfasina bak.
