---
title: "15 - Soru Cevap Pratik Seti"
description: "AI-native developer mülakatı için olası soru varyasyonları, orta cevaplar, güçlü cevaplar ve dikkat noktası."
---

Bu sayfa pratik için. Format su:

- Soru
- Düşünme noktası
- Orta cevap
- Daha güçlü cevap
- Dikkat edilecek sey

Amaç ezberlemek değil; aynı mantığı farklı sorulara uygulayabilmek.

## 1. LLM ile klasik program farkı

### Soru

LLM ile klasik bir yazılım programının temel farkı nedir? Kendi cumlelerinle açıkla.

### Düşünme noktası

Klasik program deterministik kurallarla çalışır. LLM ise eğitimden öğrendiği pattern'lere göre olasılıksal token üretir.

### Orta cevap

Klasik yazilimda kuralları developer yazar, program o kuralları çalıştırır. LLM'de ise model büyük veriden istatistiksel pattern'ler öğrenir ve gelen input'a göre en olası cevabı üretir.

### Daha güçlü cevap

Klasik programda davranış genelde kodlanan algoritma ve explicit kurallarla belirlenir; aynı input aynı kosullarda aynı output'u verir. LLM ise eğitim verisinden öğrenilmiş ağırlıklarla çalışan olasılıksal bir modeldir. Metni token'lara ayırır, bağlama bakar ve sıradaki token için olasılık dağılımı üretir. Bu yüzden LLM deterministik yazilimdan çok, tahmin yapan ve context'e duyarlı bir model gibi düşünülmelidir.

### Dikkat

- `signed/unsigned` değil, `labeled/unlabeled` veri denir.
- "LLM de yazilimdir" doğru ama cevap için yeterli değil; fark olasılıksal model ve egitimle öğrenilen ağırlıklar.

## 2. Token nedir?

### Soru

LLM bir sonraki kelimeyi nasıl tahmin eder? Token ne demek?

### Düşünme noktası

LLM kelime kelime değil token token çalışır. Token kelime, kelime parçası, boşluk veya noktalama olabilir.

### Orta cevap

Token, modelin metni böldüğü parçalardır. LLM bu token'lari okuyup bağlama göre sıradaki token'in ne olabilecegini tahmin eder.

### Daha güçlü cevap

LLM önce metni token'lara böler. Her token sayısal temsile çevrilir ve transformer katmanlari bağlamdaki ilişkileri işler. Model output olarak "sıradaki token su olsun" diye tek bir kesin cevap vermez; olasılık dağılımı üretir. Decoding ayarlarina göre bu dagilimdan bir token seçilir ve cevap token token oluşur.

### Dikkat

- Token sadece "harcanan sey" değil; modelin temel işleme birimidir.
- Token maliyet ve context window hesaplamasinda kullanıldığı için pratikte de önemlidir.

## 3. Context ve memory

### Soru

ChatGPT/Claude önceki konuşmaları gerçekten hatırlıyor mu?

### Düşünme noktası

Modelin "hatırlaması" ile context'e önceki mesajlarin tekrar verilmesi farklı şeylerdir.

### Orta cevap

Genelde önceki mesajlari context olarak tekrar modele veriyoruz. Model aslinda o an context window içinde ne varsa onu goruyor.

### Daha güçlü cevap

LLM'in cevap aninda gördüğü sey context window'dur. Önceki mesajlar, sistem talimatlari, tool sonuclari ve dosya icerikleri bu pencereye sigdigi kadar modele verilir. Uzun sohbetlerde eski mesajlar dusurulebilir veya ozetlenebilir. Bu yüzden "model hatırlıyor" demek yerine "ilgili bilgi yeniden context'e ekleniyor" demek daha doğru.

### Dikkat

- Memory varsa bile bu urun katmanidir; temel modelin ağırlıkları her sohbetten sonra kendiliginden güncellenmez.

## 4. Claude Haiku / Sonnet / Opus

### Soru

Claude Haiku, Sonnet, Opus farkı nedir? Hangi durumda hangisini kullanirsin?

### Düşünme noktası

Hız, maliyet ve zeka dengesi.

### Orta cevap

Haiku hızlı ve ucuzdur, basit islerde kullanılır. Sonnet hız ve zeka dengesi sunar, kodlama ve analiz için iyidir. Opus en güçlü ama daha pahali ve yavaş olabilir, zor reasoning islerinde kullanılır.

### Daha güçlü cevap

Model secimini görevin riskine ve maliyetine göre yaparim. Yüksek hacimli extraction, basit routing veya rutin siniflandirma için Haiku mantikli olur. Kod yazma, RAG cevabı, repo analizi ve gunluk agent workflow'u için Sonnet iyi denge verir. Çok belirsiz mimari karar, zor debug veya kapsamlı refactor gibi daha derin muhakeme isteyen islerde Opus kullanirim. Production'da model secimini benchmark ezberiyle değil kendi eval/test setimle doğrularım.

### Dikkat

- "Normal konuşma" bile hacim ve kalite ihtiyacina göre Haiku veya Sonnet olabilir.
- Kod ve analiz için Haiku genelde ilk tercih değildir; Sonnet daha güvenli dengedir.

## 5. MCP nedir?

### Soru

MCP nedir, ne ise yarar?

### Düşünme noktası

MCP, modele dış sistemlerle konusmak için standart protokol sağlar.

### Orta cevap

MCP, AI modelini GitHub, veritabanı, dosya sistemi gibi dış araclara bağlayan standarttir. Her arac için ayrı entegrasyon yazmak yerine MCP server üzerinden standart şekilde tool saglanir.

### Daha güçlü cevap

MCP, Model Context Protocol'dur. Bir AI host/client ile dış kaynaklar arasinda standart client-server bağlantısı kurar. MCP server tool, resource ve prompt expose edebilir. Mesela GitHub MCP server issue/PR bilgisini, Postgres MCP server read-only sorgulari, Figma MCP server tasarım verisini modele sunabilir. Degeri su: her model/host için ayrı entegrasyon yazmak yerine tek bir protokol üzerinden araclar paylasilir.

### Dikkat

- MCP modelin kendisi değil, entegrasyon protokoludur.
- MCP server kurmak yeni izin ve güvenlik riski ekler.

## 6. MCP olmasaydi ne olurdu?

### Soru

MCP olmasaydi Claude'a veya Codex'e "su dosyayi oku, GitHub issue'yu getir" diyebilir miydik?

### Düşünme noktası

Yapilirdi ama her ortam ve tool için özel entegrasyon gerekirdi.

### Orta cevap

Evet yapilabilirdi ama her arac için ayrı entegrasyon yazmak gerekirdi. MCP bu işi standart hale getiriyor.

### Daha güçlü cevap

MCP olmadan da tool entegrasyonu mumkun olurdu fakat her host/model/arac kombinasyonu için özel adapter gerekir. MCP bu `N x M` problemine standart getirir. Bir GitHub MCP server yazarsan, MCP destekleyen farklı host'lar bu server'i benzer şekilde kullanabilir. Bu hem geliştirme maliyetini azaltir hem de tool discovery, config ve permission modelini daha duzenli hale getirir.

### Dikkat

- "MCP her şeyi otomatik güvenli yapar" deme. Protokol standart sağlar, güvenlik tasarımı yine gerekir.

## 7. Hook nedir?

### Soru

Hook nedir? Claude Code'da ne ise yarar?

### Düşünme noktası

Hook, belirli olaylara takilan deterministik otomasyondur.

### Orta cevap

Hook, bir olay olmadan önce veya sonra otomatik çalışan script'tir. Claude Code'da Claude kod yazdiktan sonra lint/test çalıştırmak veya riskli komutlari engellemek için kullanılabilir.

### Daha güçlü cevap

Hook, agent'in yaşam dongusundeki belirli event'lere baglanan deterministik komuttur. Claude Code'da `PreToolUse`, `PostToolUse`, `Stop` gibi event'lerde çalışabilir. Mesela Claude dosya editledikten sonra `npm test` ve `npm run lint` çalıştıran bir `PostToolUse` hook'u kurabilirim. Test fail olursa exit code `2` ile Claude'a bloklayici geri bildirim veririm. Bu sayede kalite sadece prompt'a kalmaz, otomatik kapidan gecmek zorunda olur.

### Dikkat

- Hook "prompt" değildir; modelin niyetinden bağımsız çalışan script'tir.

## 8. Skill nedir?

### Soru

Skill nedir? Persona veya prompt'tan farkı ne?

### Düşünme noktası

Skill rol yapmak değil, tekrar kullanılabilir prosedur ve kaynak paketidir.

### Orta cevap

Skill, Claude'a belirli bir işi nasıl yapacağını öğreten dosya/klasor yapisidir. `SKILL.md` içinde talimatlar olur, gerekirse script ve referans dosyaları eklenir.

### Daha güçlü cevap

Skill, agent'a domain veya workflow bilgisi veren paketlenmis yetenektir. Genelde `SKILL.md` frontmatter'i, açıklama, talimatlar, opsiyonel `scripts/`, `references/` ve `templates/` dosyalarindan oluşur. Persona "UI designer gibi davranış" demektir; skill ise "bu projede UI token'lari su dosyadan al, su testleri çalıştır, component yazarken su pattern'i uygula" gibi prosedur öğretir. Skill model tarafından ihtiyac olunca yuklenir, bu da progressive disclosure sağlar.

### Dikkat

- "Teacher persona" tek başına skill değil; skill olmasi için tekrar kullanılabilir talimat/prosedur ve gerekirse dosya/script gerekir.

## 9. Agent nedir?

### Soru

Agent nedir? Chatbot'tan farkı ne?

### Düşünme noktası

Agent hedefe ulasmak için plan yapar, tool kullanir, sonucu gozler, gerekirse tekrar dener.

### Orta cevap

Chatbot cevap verir ve biter. Agent ise hedef alir, plan yapar, arac kullanir, dosya okur/yazar, test çalıştırır ve sonucu kontrol eder.

### Daha güçlü cevap

Agent, LLM'in tool use ve feedback loop ile hedefe ilerledigi çalışma modelidir. Sadece metin uretmez; context toplar, plan yapar, MCP/tool çağırır, dosya degistirir, test sonucunu okur, hataya göre planını gunceller ve finalde kanıtla cevap verir. Bu yüzden agent tasariminda tool izinleri, context kalitesi, hook/CI kontrolleri ve review süreci kritik hale gelir.

### Dikkat

- Agent "koda mudahale eden program" olabilir ama asıl fark otonom döngü ve tool kullanımı.

## 10. 50 müşteri maili senaryosu

### Soru

50 farklı müşteri mailini okuyup her birine uygun cevap taslağı hazirlaman gerekiyor. AI ile nasıl yaparsin?

### Düşünme noktası

Tek seferlik mi, duzenli mi? Cevap taslağı mi, otomatik gonderim mi? Hassas veri var mi?

### Orta cevap

Önce isin tek seferlik mi duzenli mi oldugunu anlarim. Tek seferlikse mailleri export edip modele topluca kategorilendirip cevap taslağı hazırlatırım. Duzenliyse Gmail/Outlook API veya MCP ile mail sistemine baglanan bir workflow kurarim. Cevaplari otomatik gondermek yerine önce insan review'undan geciririm.

### Daha güçlü cevap

Önce kapsam ve riskleri netlestiririm: mailler hangi sistemde, hassas veri var mi, sadece taslak mi isteniyor, duzenli workflow mu tek seferlik mi? Tek seferlikse mailleri CSV/JSON olarak alip modelden kategori, öncelik, duygu ve cevap taslağı urettiririm. Duzenli ise Gmail/Outlook API veya MCP connector ile read-only mail cekme, template secme, draft olusturma pipeline'i kurarim. Kritik veya negatif sentiment iceren mailleri insan review'una ayiririm. Otomatik gonderim için onay mekanizmasi ve audit log olmadan ilerlemem.

### Dikkat

- "Direkt hepsini gonderirim" zayif cevap.
- Burada Claude Code sart değil; API, MCP, spreadsheet, script veya app workflow olabilir.

## 11. PR review senaryosu

### Soru

Junior developer 200 satirlik PR acti. AI ile review'u nasıl hizlandirirsin?

### Düşünme noktası

AI'a "hata var mi?" diye genel sormak yerine spesifik review boyutlari ver.

### Orta cevap

AI'a diff'i verip correctness, missing test, edge case, security ve proje pattern'lerine uyum açısından review ettiririm. AI'in bulgularini kendim filtrelerim; kritik karar ve final review bende kalir.

### Daha güçlü cevap

Önce PR'in amacini ve ilgili testleri anlarim. AI'a diff'i verip "stil yorumu yapma; correctness, security, backward compatibility, missing test ve existing wrapper/pattern kullanımı açısından somut bulgu listele" derim. Sonra AI bulgularini dosya/satir ve davranış riskiyle kontrol ederim. Testler gecmis mi, yeni davranış testlenmis mi, alakasız refactor var mi bakarim. AI review'u hizlandirir ama junior'a gidecek feedback'i ben sade ve öğretici hale getiririm.

### Dikkat

- AI reviewer stil/naming'e çok takilabilir; onceligi davranış ve risk olarak sinirla.
- "Testler gecti" review'un bittigi anlamina gelmez.

## 12. Production bug + demo senaryosu

### Soru

Sabah demo var, gece production bug cikmis. Loglar var. Ne yaparsin?

### Düşünme noktası

Zaman baskisi var: önce etki ve mitigation, sonra kalici fix.

### Orta cevap

Loglari AI ile ozetletir, root cause hipotezlerini cikaririm. Hatayi reproduce etmeye calisirim. Demo yakinsa ve kalici fix uzun surecekse feature flag ile kapatir veya güvenli bir workaround uygularim. Sonra kalici fix ve regression test yazarim.

### Daha güçlü cevap

Önce incident moduna gecerim: etkilenen kullanıcı/endpoint, baslama zamani, severity ve demo etkisini belirlerim. Loglari modele veriyorsam secret/PII temizlerim ve "timeline, root cause hipotezleri, reproduce path, mitigation secenekleri" isterim. Zaman azsa kalici refactor'a girmem; feature flag, rollback, config değişikliği veya minimal hotfix ile demoyu kurtaririm. Demo sonrasi bug'i regression test ile sabitler, root cause'u kalici olarak cozer ve postmortem/monitoring notu eklerim.

### Dikkat

- Demo için hardcode/workaround gerçek hayatta olabilir ama cevapta "gecici, kontrollü, rollback'li" diye anlat.

## 13. Claude Code ile yeni projeye baslama

### Soru

Yeni projeye başlıyorsunuz ve Claude Code kullanacaksın. Nereden baslarsin?

### Düşünme noktası

Ilk iş kod yazdırmak değil, proje kuralları ve kalite workflow'u kurmak.

### Orta cevap

Önce stack, use case ve fazlari belirlerim. `CLAUDE.md` ile proje kurallarini, build/test komutlarini ve coding conventions'i yazarim. Sonra küçük parcalarla implementasyon yaptirip her fazda test ederim.

### Daha güçlü cevap

Önce projenin hedefini, stack'ini, kabul kriterlerini ve kalite komutlarini netlestiririm. Claude Code için `CLAUDE.md` oluşturur; build, lint, typecheck, test komutlari, dosya yapısı, style ve "finalden önce çalıştırılacak kontroller"i yazarim. Gerekirse proje skill'i eklerim. Kaliteyi sadece prompt'a birakmamak için hook/CI planlarim. Ilk task'i küçük tutar, Claude'dan önce read-only plan ister, sonra diff + test kanitiyle ilerlerim.

### Dikkat

- `CLAUDE.md` detaylı prompt gibi dusunulebilir ama repo-özel ve kısa olmalidir.

## 14. AI kodu production'a alinir mi?

### Soru

AI kod yazdi, testler geciyor. Direkt production'a alir misin?

### Düşünme noktası

Test gecmesi gerekli ama yeterli değildir.

### Orta cevap

Direkt almam. Kodu review ederim, security, edge case, okunabilirlik ve proje standartlarina bakarim. Testler gectiyse bile AI yanlışış abstraction veya güvenlik riski uretmis olabilir.

### Daha güçlü cevap

Hayır, sadece "AI yazdi ve testler gecti" production için yeterli kanıt değil. Önce diff kapsamına bakarim: alakasız refactor var mi, mevcut pattern'e uyuyor mu, edge case ve backward compatibility korunmus mu? Security/auth/data etkisi varsa daha detaylı review yaparim. Testlerin doğru davranışı kilitledigini kontrol ederim. Gerekirse staging/canary/feature flag ve rollback planı ile alirim. AI hizlandirir ama production karari mühendislik kararidir.

### Dikkat

- "Test geciyor = tamam" zayif cevap.
- "AI koduna guvenilmez" de tek başına zayif; doğrulama sistemiyle kullanılır.

## 15. MCP mi API mi?

### Soru

Bir dış sisteme baglanacaksin. MCP mi yazarsın, direkt API entegrasyonu mu?

### Düşünme noktası

AI agent'in kullanacağı tekrar kullanılabilir tool ise MCP mantikli. Uygulamanin kendi business flow'u ise direkt API daha mantikli olabilir.

### Orta cevap

Eğer bu entegrasyonu AI agent'larin tool olarak kullanmasi gerekiyorsa MCP yazarim. Sadece uygulamanin runtime business logic'i icinse direkt API entegrasyonu daha uygun olabilir.

### Daha güçlü cevap

Karari kullanım yerine göre veririm. GitHub issue okuma, docs search, DB read-only analiz gibi agent'in farklı ortamlarda kullanacağı tool ise MCP iyi secimdir. Ama uygulamanin kendi checkout/payment/email akışı gibi production runtime logic'i ise normal API integration ve backend service daha doğru olur. MCP server yazarsam tool schema, permission, dry-run, audit log ve output redaction tasarlarim.

### Dikkat

- MCP her API entegrasyonunun yerine gecmez; agent-facing entegrasyon standardidir.

## 16. Skill mi hook mu?

### Soru

Claude Code'da quality guard kuracaksin. Skill mi hook mu kullanirsin?

### Düşünme noktası

Ikisi farklı sorumluluk tasir, beraber kullanılabilir.

### Orta cevap

Skill ile Claude'a kalite kurallarini öğretirim. Hook ile lint/test gibi kontrolleri otomatik ve zorunlu calistiririm.

### Daha güçlü cevap

Skill ve hook'u beraber kullanirim. Skill, agent'a Express API kalite politikasini öğretir: validation, error handling, test beklentisi, proje pattern'i. Hook ise bunu deterministik hale getirir: `PostToolUse` veya `Stop` event'inde lint/test/typecheck script'i çalışır. Fail olursa exit code `2` ile Claude'a bloklayici feedback doner. Boylece kalite sadece prompt'a değil otomatik kapiya bağlanır.

### Dikkat

- Skill "bilgi/prosedur"; hook "zorunlu çalışan mekanizma".

## 17. Devam eden projede AI kullanımı

### Soru

Devam eden büyük bir projede LLM ile feature geliştirirken nelere dikkat edersin?

### Düşünme noktası

Önce impact analysis, sonra küçük diff, sonra test/review.

### Orta cevap

Önce mevcut kodu ve ilgili testleri AI'a inceletirim. Feature'i küçük parçalara bolerim. Mevcut pattern'e uyacak şekilde implementasyon yaptirir, test/lint/typecheck çalıştırır, AI'in diff'ini kendim review ederim.

### Daha güçlü cevap

Devam eden projede ilk iş kod yazdırmak değil etki alanini bulmaktir. Agent'a read-only discovery yaptirir; route, service, test, schema, auth ve error handling etkisini listelerim. Sonra en küçük diff planını isterim. Gereksiz refactor'u yasaklar, mevcut wrapper/pattern'i kullandiririm. Degisiklikten sonra hedefli test, lint, typecheck ve gerekirse integration test calistiririm. Son olarak AI'a self-review yaptirir ama final davranış ve risk review'unu kendim yaparim.

### Dikkat

- Devam eden projede büyük refactor + feature aynı PR'a konmaz.

## 18. Hazır MCP kullanma

### Soru

Hazır bir MCP server buldun. Direkt kurar misin?

### Düşünme noktası

MCP server yeni yazılım ve yeni izin katmani demektir.

### Orta cevap

Direkt kurmam. Kaynagina, maintainer'ina, istedigi izinlere, env var'lara ve tool listesine bakarim. Önce read-only scope ile denerim.

### Daha güçlü cevap

Önce resmi MCP Registry veya vendor docs'ta olup olmadigina bakarim. Package kaynagi, maintainer, release tarihi, required permissions, env vars ve tool davranışını incelerim. DB/GitHub/email gibi sistemlerde read-only token ile baslarim. Tool output secret sizdiriyor mu, write aksiyonlarda dry-run var mi, audit log var mi kontrol ederim. Production'a almadan version pinler, least privilege ve isolation uygularim.

### Dikkat

- Community kataloglar keşif için iyidir ama güven için yeterli değildir.

## 19. Model seçimi

### Soru

Haiku/Sonnet/Opus veya GPT mini/frontier/Codex gibi modeller arasinda nasıl secim yaparsin?

### Düşünme noktası

Görev tipi, maliyet, latency, reasoning ve tool/coding ihtiyaci.

### Orta cevap

Basit ve yüksek hacimli islerde ucuz/hızlı modeli, kodlama ve analizde orta/güçlü modeli, çok zor reasoning ve refactor islerinde en güçlü modeli kullanirim.

### Daha güçlü cevap

Model secimini görev sinifina göre yaparim. Extraction, routing, basit siniflandirma gibi islerde mini/haiku/flash sinifi yeterli olabilir. Repo içinde kod degistirme, test failure analizi ve agent workflow için Codex/Sonnet/Devstral gibi coding güçlü modelleri secerim. Çok belirsiz mimari karar veya zor incident analizinde frontier reasoning model kullanirim. RAG için sadece chat modeli değil embedding + rerank pipeline dusunurum. Son karari kendi eval setim, latency ve maliyetle doğrularım.

### Dikkat

- "En güçlü model her zaman en iyi" değil.
- "Ucuz model her şeyi cozer" de değil.

## 20. Kapanis cevabı formulu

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

### Düşünme noktası

Birden fazla agent kullanmak, aynı modele üç kere soru sormak değil; rol, context, tool ve çıktı sorumluluklarini ayirmaktir.

### Orta cevap

Multi-agent sistemde birden fazla agent farklı rollerle çalışır. Planner görevi parçalara ayırır, worker implementasyon yapar, reviewer ciktiyi kontrol eder. Orchestrator bu adimlari siralar ve sonuclari birlestirir.

### Daha güçlü cevap

LLM orchestration, model/tool/agent adimlarini kontrollü bir workflow olarak yonetmektir. Tek agent yerine planner, researcher, coder, reviewer ve tester gibi roller ayirabilirim. Planner kod yazmaz; scope, risk ve plan cikarir. Worker dar kapsamlı işi yapar. Reviewer sadece diff'i correctness, security, missing test ve backward compatibility açısından inceler. Orchestrator ara sonuclari birlestirir, max iteration ve step limit koyar, son kaliteyi test/hook/CI ile doğrular. Multi-agent her zaman gerekli değildir; basit islerde koordinasyon maliyeti faydayi asabilir.

### Dikkat

- Multi-agent kalite garantisi değil; hook/CI/test olmadan agent'lar topluca yanlışış karar verebilir.
- Detaylı konu için [Multi-Agent ve Orchestration](./16-multi-agent-orchestration/) sayfasına bak.

## İlgili pratik

- [Mülakat Simülasyonu](./36-mulakat-simulasyonu/)
- [Senaryo Cevap Şablonları](./06-senaryo-cevap-sablonlari/)
- [Framework Haritası](./35-framework-haritasi/)
