---
title: 09 - LLM Nasil Calisir ve Egitilir?
description: Token, transformer, pretraining, post-training, inference, context, hallucination ve eval temelleri.
---

Bu sayfa LLM'leri "sihirli cevap makinesi" gibi degil, egitilen ve cagrilirken belirli mekaniklerle calisan sistemler gibi anlamak icin.

Context window, token maliyeti ve sohbetin sismemesi pratikleri icin ayrica [Context Hijyeni ve Maliyet](./19-context-hijyeni-maliyet/) sayfasina bak.

Iki seviye var:

- Kavramsal seviye: Token, transformer, context, hallucination gibi terimler ne demek?
- Muhendislik seviyesi: Model nasil egitilir, inference'da ne olur, niye test/eval gerekir?

## En kisa mental model

LLM, verilen token dizisine bakip siradaki token icin olasilik dagilimi ureten buyuk bir sinir agidir.

```text
metin
  -> tokenizer
  -> token id'leri
  -> embedding vektorleri
  -> transformer katmanlari
  -> siradaki token olasiliklari
  -> decoding/sampling
  -> yeni token
  -> dongu devam eder
```

Model bir cevabi tek seferde "dusunup yazmaz"; token token uretir. Erken yanlis varsayim sonraki cevabin tamamini etkileyebilir.

## Klasik programdan farki

Klasik program:

```text
Developer kurali yazar
Input gelir
Kod deterministik sekilde calisir
Output uretilir
```

LLM:

```text
Model egitim verisinden pattern ogrenir
Input/context gelir
Model siradaki token olasiliklarini hesaplar
Decoding ile token secilir
Output token token uretilir
```

Klasik programda davranis explicit kodla verilir. LLM'de davranisin buyuk kismi egitimde ogrenilen agirliklarda saklidir. Bu yuzden LLM'e "program" demek teknik olarak yanlis degil ama davranis modeli farklidir: deterministik kural motoru degil, olasiliksal pattern modelidir.

## Model agirligi ne demek?

LLM'in "ogrendigi sey" kod satirlari olarak saklanmaz. Milyarlarca veya trilyonlarca sayisal parametre/agırlık icinde saklanir.

Basit sezgi:

```text
Egitim ornegi:
"The capital of France is Paris"

Model:
Bu cumleyi tek satir bilgi olarak kaydetmek zorunda degil.
"capital", "France", "Paris" iliskisine benzeyen pattern'leri
agirliklarinda temsil etmeyi ogrenir.
```

Bu yuzden model:

- Bazi bilgileri hatirlar gibi davranabilir.
- Bazi bilgileri karistirabilir.
- Egitimde gormedigi yeni kombinasyonlara genelleyebilir.
- Kaynak gormeden emin tonda yanlis cevap verebilir.

## Token nedir?

Token, modelin metni isledigi parcadir. Kelime olmak zorunda degil; kelime parcasi, noktalama veya bosluk dahil olabilir.

```text
"Claude Code hooks"
  -> ["Claude", " Code", " hooks"] gibi parcalara ayrilabilir
```

Token onemli cunku:

- Context window token ile olculur.
- Maliyet token ile hesaplanir.
- Uzun log ve repo dosyalari context'i tuketir.
- Model karakterlerle degil token id'leriyle calisir.

## Tokenizer nasil calisir?

Tokenizer metni modelin sozlugundeki token id'lerine cevirir.

```text
"AI-native developer"
  -> token strings
  -> token ids
  -> embedding vectors
```

Tokenizer dil ve karakter setine gore farkli davranabilir. Ingilizce yaygin pattern'ler daha az token'a bolunebilirken Turkce eklemeli yapisi nedeniyle bazi kelimeler daha fazla token'a ayrilabilir.

Pratik etkiler:

- Turkce uzun metin beklenenden cok token harcayabilir.
- Kodda bosluk, noktalama, sembol ve import satirlari da token'dir.
- Log dump'lari context'i hizli doldurur.
- Token sayisi kelime sayisi degildir.

Mulakat icin iyi cumle:

> Token, modelin metni isledigi en kucuk pratik birimdir; kelime olmak zorunda degildir. Model token id'leri uzerinden calisir ve her adimda siradaki token icin olasilik dagilimi uretir.

## Embedding nedir?

Token id'leri dogrudan anlam tasimaz. Model once her token'i sayisal bir vektore cevirir. Buna embedding denir.

Embedding:

- Token'i sayisal uzayda temsil eder.
- Benzer kullanimdaki token'larin yakin temsiller ogrenmesine izin verir.
- Transformer katmanlarinin isleyebilecegi vektor formunu verir.

RAG tarafinda kullanilan embedding ile modelin ic embedding katmani ayni kavram ailesindedir ama ayni sistem olmak zorunda degildir. RAG embedding'i dokuman aramak icin kullanilir; LLM icindeki embedding token temsilinin baslangicidir.

## Positional encoding neden gerekli?

Transformer token'lari ayni anda isler; bu yuzden sirayi bilmesi gerekir.

```text
Ali Veli'yi aradi.
Veli Ali'yi aradi.
```

Ayni token'lar farkli sirada farkli anlam tasir. Modelin sadece "hangi token var" degil, "nerede duruyor" bilgisini de kullanmasi gerekir. Positional encoding bu bilgiyi token temsiline ekler.

## Transformer ne yapar?

Modern LLM'lerin temel mimarisi transformer'dir. En kritik mekanizma attention'dir.

Attention'in fikri:

> Her token, baglamdaki hangi token'lara ne kadar dikkat edecegini hesaplar.

Ornek:

```text
"Hook fail ederse exit 2 doner."
```

Model "exit 2" kismini yorumlarken "Hook fail ederse" kismina yuksek dikkat verebilir. Boylece token'lar sadece sirali kelime olarak degil, birbirleriyle iliski icinde islenir.

## Self-attention biraz daha teknik

Self-attention'da her token diger token'larla iliskisini hesaplar.

Basit mental model:

```text
Query: Bu token ne ariyor?
Key: Diger token'lar ne sunuyor?
Value: Diger token'lardan hangi bilgi alinacak?
```

Her token icin:

```text
attention score = query ile key benzerligi
weighted value = onemli token'lardan daha cok bilgi al
```

Bu sayede model:

- Bir degiskenin nerede tanimlandigini takip edebilir.
- "o", "bu", "that" gibi referanslari baglama gore cozer.
- Kodda function call ile function definition arasinda iliski kurar.
- Uzun cumlede fail/exit/test gibi baglantilari yakalar.

## Multi-head attention

Tek attention bakisi yetmez. Multi-head attention, ayni anda farkli iliski tiplerine bakar.

Sezgi:

- Bir head syntax iliskilerine bakabilir.
- Baska head degisken referanslarina bakabilir.
- Baska head format/stil pattern'ine bakabilir.

Bu birebir "su head kesin bunu yapar" anlamina gelmez ama sezgi olarak faydalidir: model tek bir dikkat haritasi degil, birden fazla bakis acisi kullanir.

## Feed-forward katmanlar ne yapar?

Transformer sadece attention'dan ibaret degildir. Attention sonrasi feed-forward network katmanlari da vardir.

Basit rol:

- Attention baglamdan bilgi toplar.
- Feed-forward katman bu bilgiyi donusturur, ozellikleri birlestirir, daha zengin temsil olusturur.

Bir transformer block kabaca:

```text
input representation
  -> self-attention
  -> residual + normalization
  -> feed-forward network
  -> residual + normalization
  -> next layer
```

Katman sayisi arttikca model daha soyut iliskiler kurabilir.

## Causal mask nedir?

Chat/completion LLM'leri training sirasinda siradaki token'i tahmin eder. Bu yuzden model gelecekteki token'lari goremez.

```text
Input: "npm test failed because"
Model sadece onceki token'lari gorur.
Hedef: sonraki token'i tahmin etmek.
```

Causal mask, modelin gelecege bakmasini engeller. Boylece training hedefi inference ile uyumlu olur: cevap uretirken de model sadece onceki token'lara bakarak sonraki token'i uretir.

## Pretraining: model once ne ogreniyor?

Pretraining, modelin buyuk metin/kod veri setleri uzerinde "siradaki token'i tahmin etme" hedefiyle egitilmesidir.

Bu asamada model:

- Dil kaliplarini
- Kod kaliplarini
- Genel dunya bilgisini
- Dokuman formatlarini
- Akil yurutmeye benzeyen istatistiksel pattern'leri

ogrenir.

Ama pretraining sonrasi model direkt iyi bir asistan olmak zorunda degildir. Cunku hedefi "yardimci ol" degil, "metnin devamini tahmin et"tir.

## Pretraining pipeline'i

Gercek pretraining kabaca:

```text
1. Veri toplama
2. Temizleme / deduplication
3. Filtreleme / kalite siniflandirma
4. Tokenization
5. Model mimarisi ve hyperparameter secimi
6. Next-token prediction training
7. Validation loss ve benchmark takibi
8. Checkpoint secimi
```

### Veri temizleme

Buyuk veri dogrudan modele verilmez. Genelde:

- Duplicate dokumanlar temizlenir.
- Spam ve dusuk kalite icerik filtrelenir.
- Zararlı veya istenmeyen veri azaltılır.
- Kod/veri lisans ve kalite acisindan siniflandirilir.
- PII veya hassas veri azaltmaya calisilir.

Veri kalitesi model kalitesini ciddi etkiler. Daha cok veri tek basina daha iyi model demek degildir.

### Loss nedir?

Training sirasinda model her pozisyonda siradaki token icin tahmin yapar. Dogru token'a ne kadar dusuk olasilik verdiyse hata buyur.

```text
Context: "The capital of France is"
Dogru token: " Paris"
Model Paris'e yuksek olasilik verirse loss dusuk.
Model baska token'a yuksek olasilik verirse loss yuksek.
```

Model training'de bu loss'u azaltacak sekilde agirliklarini gunceller. Bu guncelleme backpropagation ve gradient descent turevleriyle yapilir.

### Checkpoint nedir?

Training surecinde belirli araliklarla checkpoint kaydedilir. Her checkpoint:

- Belirli bir training adimina kadar egitilmis agirlik setidir.
- Validation ve benchmark ile degerlendirilir.
- Daha sonra post-training icin secilebilir.

Buyuk modellerde "epoch" klasik ML'deki kadar pratik bir kavram olmayabilir; veri cok buyuk, veri karisimlari farkli ve training schedule karmasiktir. Ama sezgi ayni: model orneklerden gradient sinyali alarak iyilesir.

## Scaling laws ve neden buyuk modeller guclu?

Genel egilim:

- Daha fazla kaliteli veri
- Daha fazla parametre
- Daha fazla compute

model performansini artirabilir.

Ama:

- Veri kalitesi sinir olur.
- Compute maliyeti buyur.
- Inference maliyeti artar.
- Daha buyuk model her task icin daha iyi ROI vermez.
- Post-training ve tool workflow'u model boyutu kadar onemli hale gelir.

Bu yuzden AI-native sistemde "en buyuk model" degil, "task'a uygun model + dogru workflow" secilir.

## Instruction tuning: asistana donusme

Instruction tuning, modele talimat takip etmeyi ogretir.

Veri tipi:

```text
Kullanici: Bu kodu acikla.
Asistan: ...

Kullanici: Bu hatayi duzelt.
Asistan: ...
```

Bu asamada model:

- Kullanici niyetini takip etmeyi
- Cevap formatina uymayi
- Soruya dogrudan yanit vermeyi
- Kod ve aciklama uretmeyi
- Red/uyari gerektiren durumlari ayirmayi

daha iyi ogrenir.

## Supervised fine-tuning nasil calisir?

Instruction tuning genelde supervised fine-tuning ailesindedir. Modele input-output ciftleri verilir:

```text
Input:
"Bu kodu review et."

Target output:
"Bulgu 1: ... Dosya: ... Neden: ..."
```

Model yine token tahmini yapar ama hedef artik rastgele internet metni degil, istenen asistan cevabidir. Boylece model talimat-cevap formatina uyumlanir.

## Preference tuning: RLHF, RLAIF, DPO

Instruction tuning sonrasi model cevap verir ama cevap kalitesi tutarsiz olabilir. Preference tuning bu noktada gelir.

Yaygin yaklasimlar:

- `RLHF`: Human feedback ile reward model egitilir, model bu reward'a gore optimize edilir.
- `RLAIF`: Human yerine veya yaninda AI feedback kullanilir.
- `DPO`: Direct Preference Optimization; tercih edilen/edilmeyen cevap ciftleriyle daha dogrudan optimizasyon.

Fikir:

```text
A cevabi mi daha iyi, B cevabi mi?
  -> Daha yardimci
  -> Daha dogru
  -> Daha guvenli
  -> Daha formatli
  -> Daha az laf kalabaligi
```

Model sadece "dogru bilgi" degil, istenen asistan davranisini da ogrenir.

## Post-training nedir?

Post-training, pretraining sonrasi modeli kullanisli asistan haline getiren asamalar icin semsiye gibi dusunulebilir.

```text
Pretraining
  -> base model
  -> supervised fine-tuning
  -> preference tuning / RLHF / DPO
  -> safety/tool/use-case tuning
  -> deployed assistant model
```

Safety tuning de bu ailenin parcasidir. Modelin riskli isteklerde daha kontrollu davranmasini saglar.

Mulakat icin asil mesaj:

> Modelin davranisi sadece pretraining ile degil, post-training ve urun seviyesindeki policy/tool katmanlariyla da sekillenir.

## Fine-tuning ne zaman gerekir?

Fine-tuning, var olan modeli yeni orneklerle tekrar egiterek belirli davranisi guclendirmektir.

Gerekebilecegi durumlar:

- Belirli bir cikti stilini cok tutarli uretmek.
- Domain'e ozel format veya siniflandirma.
- Kucuk modelle daha ucuz ve hizli ozel is yapmak.
- Tool kullanmadan once belirli karar kalibini ogrenmek.

Ilk tercih olmamasi gereken durumlar:

- Bilgi guncellemek. Bunun icin genelde RAG daha iyi.
- Bir iki prompt problemini cozmek.
- Kotu tool tasarimini telafi etmek.
- Test/eval olmadan "model daha iyi olsun" demek.

Pratik sira:

```text
prompt -> context/RAG -> tool/workflow -> eval -> fine-tuning
```

## Fine-tuning turleri

| Tur | Ne ise yarar? |
| --- | --- |
| Full fine-tuning | Tum agirliklari gunceller; pahali ve riskli olabilir. |
| LoRA / adapter | Daha az parametreyle davranis uyarlama; open-weight modellerde yaygin. |
| Instruction fine-tuning | Talimat-cevap formatinda davranis ogretme. |
| Domain fine-tuning | Belirli domain dilini veya formatini guclendirme. |
| Distillation | Buyuk model davranisini kucuk modele ogretme. |

Fine-tune model de hallucinate edebilir. Dogrulama yine gerekir.

## RAG neden fine-tuning degildir?

RAG, modelin agirliklarini degistirmez. Soru gelince ilgili dokumanlari bulur ve prompt'a context olarak ekler.

```text
User question
  -> embedding search
  -> relevant docs
  -> prompt context
  -> LLM answer
```

RAG iyi oldugu yerler:

- Guncel dokuman
- Sirket ici bilgi
- Uzun knowledge base
- Kaynak gostermek
- Modeli yeniden egitmeden bilgi eklemek

RAG'in zayif oldugu yerler:

- Retriever yanlis dokuman getirirse cevap bozulur.
- Cok fazla context dikkat dagitir.
- Dokuman kirliyse model de kirli cevap verir.
- Model yine de kaynak disi uydurabilir.

## RAG pipeline daha detay

Tipik RAG:

```text
1. Dokumanlari parcalara bol
2. Her parca icin embedding uret
3. Vector database'e yaz
4. User query icin embedding uret
5. Benzer dokuman parcalarini getir
6. Gerekirse rerank yap
7. Secilen parcalari prompt context'ine koy
8. LLM cevap uretsin
9. Kaynak ve alinti kontrolu yap
```

### Chunking

Dokumanlari cok kucuk bolersen anlam kaybolur. Cok buyuk bolersen arama hassasiyeti duser ve context siser.

Iyi chunk:

- Tek bir konu etrafinda anlamli.
- Baslik/metadatasiyla birlikte saklanmis.
- Gerekiyorsa overlap iceren.

### Rerank

Embedding search ilk 20-50 sonucu getirebilir. Reranker bunlari query'ye gore yeniden siralar. RAG kalitesinde rerank ciddi fark yaratabilir.

### RAG eval

RAG sistemi icin:

- Retriever ilgili kaynagi getiriyor mu?
- Cevap kaynaklara sadik mi?
- Kaynaksiz iddia var mi?
- Gereksiz uzun context var mi?
- Latency ve maliyet kabul edilebilir mi?

## Inference: model cevap verirken ne olur?

Inference, egitilmis modelin kullanici istegine cevap urettigi andir.

Adimlar:

1. System/developer/user mesajlari birlestirilir.
2. Tool tanimlari ve context modele sunulur.
3. Metin token'lara bolunur.
4. Model siradaki token olasiliklarini hesaplar.
5. Decoding ayarlariyla token secilir.
6. Cevap bitene kadar devam eder.

## Decoding ayarlari

Model her adimda vocabulary uzerinde olasilik dagilimi uretir.

```text
Context: "npm test"
Olasiliklar:
  " failed"  -> 0.32
  " passed"  -> 0.28
  " --"      -> 0.10
```

| Ayar | Etki |
| --- | --- |
| Greedy decoding | En yuksek olasilikli token'i secer; deterministik ama donuk olabilir. |
| Temperature | Dagilimi sivriltir veya yayar; yuksek deger cesitlilik artirir. |
| Top-p | Olasilik kutlesinin belli kismini secime acar. |
| Top-k | En yuksek k token arasindan secer. |
| Max tokens | Maksimum output uzunlugu. |
| Stop sequence | Cevabin nerede kesilecegini belirler. |

Coding agent icin genelde dusuk temperature, net output format ve test/verification loop daha guvenli olur.

## Tool calling inference'i nasil degistirir?

Tool kullanan model cevap yerine structured tool call uretebilir.

```text
User: "Issue #123'u ozetle"
Model:
  tool_call: github.get_issue({ "id": 123 })
Tool result:
  ...
Model:
  final summary
```

Modelin iki yetenegi gerekir:

- Ne zaman tool kullanacagini bilmek.
- Tool input schema'sina uymak.

Host uygulama da:

- Tool input'unu validate etmeli.
- Permission kontrolu yapmali.
- Hata ve output'u modele guvenli dondurmeli.
- Side effect'leri kontrol etmeli.

## Context window nasil dusunulur?

Context window, modelin o cagrida gorebildigi token alanidir.

Bu alan:

- System instructions
- Developer instructions
- User mesajlari
- Onceki konusma
- Tool sonuclari
- Dosya icerikleri
- RAG dokumanlari

ile dolar.

Uzun context tek basina kalite demek degildir. Iyi context:

- Gorevle alakali
- Kisa ve temiz
- Kaynagi belli
- Guncel
- Cakismaz
- Modelin karar vermesi icin yeterli

olmalidir.

## Context engineering

Prompt engineering tek basina yetmez; context engineering daha genis bir is.

Context engineering:

- Hangi dosya/dokuman/log modele verilecek?
- Hangisi ozetlenecek?
- Hangisi RAG ile getirilecek?
- Hangisi memory'den alinacak?
- Tool sonucu nasil kisaltilacak?
- Eski/yanlis bilgi context'ten nasil cikacak?

Kotu context:

```text
Tum log dump'i + tum repo + eski dokuman + belirsiz hedef
```

Iyi context:

```text
Hedef
Ilgili 3 dosya
Son hata logunun 50 satiri
Kabul kriterleri
Test komutu
Degistirilmeyecek alanlar
```

LLM'lerde "garbage in, garbage out" cok gercek. Model guclu olsa bile yanlis context onu yanlis yone iter.

## Memory neden context degildir?

Memory kalici kayittir. Context ise o an modele verilen alandir.

```text
Memory:
  "Bu projede error helper src/lib/http-error.ts"

Context:
  Bu bilgi bu istekte modele eklendi mi?
```

Memory varsa bile model cevap aninda o bilgi context'e alinmadikca kullanamaz. Agent sistemleri memory'den ilgili bilgiyi secip context'e koyar.

Memory riskleri:

- Stale bilgi.
- Yanlis ogrenilmis tercih.
- Sensitive data.
- Alakasiz memory injection.

## Hallucination neden olur?

Hallucination, modelin emin gibi gorunen ama yanlis veya kaynaksiz bilgi uretmesidir.

Nedenleri:

- Model siradaki token'i olasiliksal uretir; "bilmiyorum" her zaman en olasi devam olmayabilir.
- Context eksiktir.
- Prompt belirsizdir.
- Retriever yanlis bilgi getirmistir.
- Model egitim verisindeki pattern'i gercek sanabilir.
- Kullanici modelden kesin cevap bekleyen bir format istemistir.

## Hallucination turleri

| Tur | Ornek | Onlem |
| --- | --- | --- |
| Factual hallucination | Olmayan API endpoint'i soylemek | Kaynak/tool sonucu kullandir. |
| Citation hallucination | Var olmayan kaynak gostermek | Kaynak id'lerini tool/RAG'den aldir. |
| Code hallucination | Olmayan helper fonksiyon kullanmak | Repo aramasi ve test zorunlu. |
| Reasoning hallucination | Yanlis neden-sonuc kurmak | Ara varsayimlari listelet, test et. |
| Tool hallucination | Olmayan tool veya parametre kullanmak | Tool schema validation. |

Azaltma:

- Kaynak veya tool sonucu kullandir.
- "Bilmiyorsan soyle" tek basina yetmez; dogrulama adimi koy.
- Structured output ve kanit alani kullan.
- Test, lint, typecheck gibi deterministik kontrol ekle.
- RAG dokumanlarini temiz tut.
- Cevapta dosya/satir/log gibi kanit iste.

## Calibration: model ne kadar emin?

LLM'ler bazen emin dille yanlis cevap verir. Bu calibration problemidir.

Pratik cozum:

- "Confidence ver" tek basina yeterli degil.
- "Hangi kanita dayaniyorsun?" daha iyidir.
- "Varsayim / kanit / bilinmeyen" ayrimi iste.

Ornek:

```text
Cevabini uc bolume ayir:
1. Kanitli bilgiler
2. Varsayimlar
3. Kontrol edilmesi gerekenler
```

## Agentic LLM farki

Normal chat:

```text
User -> Model -> Answer
```

Agent:

```text
User goal
  -> Model plan yapar
  -> Tool cagirir
  -> Sonucu okur
  -> Planini gunceller
  -> Gerekirse tekrar tool cagirir
  -> Dogrular
  -> Final cevap verir
```

Agent'in gucu tool kullanmasidir. Risk de buradan gelir: tool yanlis veya genis yetkiliyse modelin hatasi dis dunyada gercek etki yaratir.

Kontroller:

- Tool schema
- Tool allowlist
- Timeout
- Rate limit
- Dry-run
- Idempotency
- Audit log
- Test/eval
- Hook/CI quality gate

## Agent loop'ta hata nasil buyur?

Agent yanlis varsayimla tool kullanirsa hata dis dunyada etki yaratabilir.

```text
Model: Bu test helper yok sanirim, yenisini yazayim.
Gercek: Var olan helper src/test/utils.ts icinde.
Sonuc: Duplicate helper, alakasiz refactor, review maliyeti.
```

Onlem:

- Once read-only repo aramasi.
- "Mevcut helper/pattern'i bulmadan yenisini yazma" talimati.
- Review agent veya hook/CI.

Agentic sistemde LLM kalitesi kadar workflow kalitesi de onemlidir.

## Kodlama modelleri neden farkli?

Kodlama icin optimize edilmis modeller genelde:

- Kod veri setlerinde daha guclu pattern gormustur.
- Repository context'i kullanmaya daha yatkindir.
- Diff/patch uretmeyi daha iyi bilir.
- Test hatasindan root cause cikarmada iyidir.
- Tool use ve terminal feedback loop'unda daha basarilidir.

Ama kod modeli bile compiler/test yerine gecmez. Kod uretimi olasiliksaldir; dogrulama deterministik olmalidir.

## Eval: LLM sistemi nasil olculur?

AI sistemini "bence iyi cevap verdi" diye olcemezsin. Eval gerekir.

| Eval | Ne olcer? |
| --- | --- |
| Golden set | Bilinen soru-cevap veya task setinde dogruluk. |
| Unit-style eval | Structured output, classification, extraction dogrulugu. |
| RAG eval | Kaynak getirme ve kaynak sadakati. |
| Agent eval | Tool secimi, task completion, test gecme orani. |
| Human eval | Kalite, fayda, okunabilirlik, risk. |
| Regression eval | Yeni prompt/model eski davranisi bozdu mu? |

Kodlama agent'i icin eval ornekleri:

- Bug fix task'i testleri geciriyor mu?
- Diff alakasiz dosya degistirdi mi?
- Test ekledi mi?
- Lint/typecheck gecti mi?
- Review bulgulari gercek bug mi?

Kritik cumle:

> Prompt, model ve tool degisikligini kendi task setimde eval etmeden production standardi saymam.

## Training vs inference vs RAG

| Asama | Ne olur? | Agirlik degisir mi? |
| --- | --- | --- |
| Pretraining | Buyuk veriyle next-token prediction | Evet |
| Supervised fine-tuning | Talimat-cevap davranisi ogretilir | Evet |
| RLHF/DPO | Tercih edilen cevap davranisi guclenir | Evet |
| Fine-tuning | Ozel domain/format davranisi ayarlanir | Evet |
| RAG | Dis bilgi context'e getirilir | Hayir |
| Prompting | Modelin o cagridaki davranisi yonlendirilir | Hayir |
| Inference | Model cevap uretir | Hayir |
| Memory retrieval | Kalici bilgi context'e secilir | Hayir |

## Kisa oz

| Kavram | Kisa anlam |
| --- | --- |
| Token | Modelin isledigi metin parcasi. |
| Embedding | Token veya dokumani sayisal vektore cevirme. |
| Transformer | Attention ile baglam iliskilerini isleyen mimari. |
| Causal mask | Modelin training'de gelecekteki token'a bakmasini engeller. |
| Pretraining | Buyuk veriyle siradaki token tahmini. |
| Instruction tuning | Talimat takip eden asistana donusturme. |
| RLHF/DPO | Tercih edilen cevap davranisini guclendirme. |
| RAG | Dis bilgiyi prompt context'ine getirme. |
| Fine-tuning | Model agirliklarini ozel veriyle ayarlama. |
| Inference | Egitilmis modelin cevap uretme ani. |
| Hallucination | Eksik/yanlis baglamda olasi ama yanlis cevap uretme. |
| Eval | Model/prompt/agent sistemini olculebilir task'larla test etme. |

## Mulakat icin 5 guclu cumle

1. LLM deterministik kural motoru degil, context'e gore siradaki token icin olasilik dagilimi ureten egitilmis bir modeldir.
2. Token kelime olmak zorunda degil; model metni token id'leriyle isler ve maliyet/context token uzerinden hesaplanir.
3. Pretraining modelin genel pattern'leri ogrenmesini saglar; instruction tuning ve RLHF/DPO onu daha iyi asistan davranisina yaklastirir.
4. RAG modelin agirliklarini degistirmez, sadece ilgili bilgiyi context'e getirir; bilgi guncelleme icin fine-tuning yerine cogunlukla RAG daha uygundur.
5. LLM ciktisi olasiliksal oldugu icin agentic coding'de test, lint, typecheck, tool validation ve eval gibi deterministik kontroller gerekir.
