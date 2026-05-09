---
title: "09 - LLM Nasıl Çalışır ve Eğitilir?"
description: "Token, transformer, pretraining, post-training, inference, context, hallucination ve eval temelleri."
---

Bu sayfa LLM'leri "sihirli cevap makinesi" gibi değil, eğitilen ve cagrilirken belirli mekaniklerle çalışan sistemler gibi anlamak için.

Context window, token maliyeti ve sohbetin sismemesi pratikleri için ayrıca [Context Hijyeni ve Maliyet](./19-context-hijyeni-maliyet/) sayfasına bak.

Iki seviye var:

- Kavramsal seviye: Token, transformer, context, hallucination gibi terimler ne demek?
- Mühendislik seviyesi: Model nasıl eğitilir, inference'da ne olur, niye test/eval gerekir?

## En kısa mental model

LLM, verilen token dizisine bakip sıradaki token için olasılık dağılımı üreten büyük bir sinir agidir.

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

Model bir cevabı tek seferde "dusunup yazmaz"; token token üretir. Erken yanlışış varsayim sonraki cevabin tamamini etkileyebilir.

## Klasik programdan farkı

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

Klasik programda davranış explicit kodla verilir. LLM'de davranisin büyük kismi egitimde öğrenilen agirliklarda saklidir. Bu yüzden LLM'e "program" demek teknik olarak yanlışış değil ama davranış modeli farklidir: deterministik kural motoru değil, olasılıksal pattern modelidir.

## Model agirligi ne demek?

LLM'in "öğrendiği sey" kod satirlari olarak saklanmaz. Milyarlarca veya trilyonlarca sayısal parametre/ağırlık içinde saklanir.

Basit sezgi:

```text
Egitim ornegi:
"The capital of France is Paris"

Model:
Bu cumleyi tek satir bilgi olarak kaydetmek zorunda degil.
"capital", "France", "Paris" iliskisine benzeyen pattern'leri
agirliklarinda temsil etmeyi ogrenir.
```

Bu yüzden model:

- Bazi bilgileri hatirlar gibi davranabilir.
- Bazi bilgileri karistirabilir.
- Egitimde gormedigi yeni kombinasyonlara genelleyebilir.
- Kaynak gormeden emin tonda yanlışış cevap verebilir.

## Token nedir?

Token, modelin metni isledigi parcadir. Kelime olmak zorunda değil; kelime parçası, noktalama veya boşluk dahil olabilir.

```text
"Claude Code hooks"
  -> ["Claude", " Code", " hooks"] gibi parcalara ayrilabilir
```

Token önemli çünkü:

- Context window token ile ölçülür.
- Maliyet token ile hesaplanir.
- Uzun log ve repo dosyaları context'i tuketir.
- Model karakterlerle değil token id'leriyle çalışır.

## Tokenizer nasıl çalışır?

Tokenizer metni modelin sozlugundeki token id'lerine cevirir.

```text
"AI-native developer"
  -> token strings
  -> token ids
  -> embedding vectors
```

Tokenizer dil ve karakter setine göre farklı davranabilir. Ingilizce yaygin pattern'ler daha az token'a bolunebilirken Türkçe eklemeli yapısı nedeniyle bazi kelimeler daha fazla token'a ayrilabilir.

Pratik etkiler:

- Türkçe uzun metin beklenenden çok token harcayabilir.
- Kodda boşluk, noktalama, sembol ve import satirlari da token'dir.
- Log dump'lari context'i hızlı doldurur.
- Token sayisi kelime sayisi değildir.

Mulakat için iyi cumle:

> Token, modelin metni isledigi en küçük pratik birimdir; kelime olmak zorunda değildir. Model token id'leri üzerinden çalışır ve her adimda sıradaki token için olasılık dağılımı üretir.

## Embedding nedir?

Token id'leri doğrudan anlam tasimaz. Model önce her token'i sayısal bir vektore cevirir. Buna embedding denir.

Embedding:

- Token'i sayısal uzayda temsil eder.
- Benzer kullanimdaki token'larin yakin temsiller öğrenmesine izin verir.
- Transformer katmanlarinin isleyebilecegi vektor formunu verir.

RAG tarafında kullanılan embedding ile modelin iç embedding katmani aynı kavram ailesindedir ama aynı sistem olmak zorunda değildir. RAG embedding'i doküman aramak için kullanılır; LLM içindeki embedding token temsilinin baslangicidir.

## Positional encoding neden gerekli?

Transformer token'lari aynı anda işler; bu yüzden sirayi bilmesi gerekir.

```text
Ali Veli'yi aradi.
Veli Ali'yi aradi.
```

Aynı token'lar farklı sirada farklı anlam tasir. Modelin sadece "hangi token var" değil, "nerede duruyor" bilgisini de kullanmasi gerekir. Positional encoding bu bilgiyi token temsiline ekler.

## Transformer ne yapar?

Modern LLM'lerin temel mimarisi transformer'dir. En kritik mekanizma attention'dir.

Attention'in fikri:

> Her token, bağlamdaki hangi token'lara ne kadar dikkat edecegini hesaplar.

Örnek:

```text
"Hook fail ederse exit 2 doner."
```

Model "exit 2" kısmını yorumlarken "Hook fail ederse" kismina yüksek dikkat verebilir. Boylece token'lar sadece sirali kelime olarak değil, birbirleriyle ilişki içinde islenir.

## Self-attention biraz daha teknik

Self-attention'da her token diğer token'larla iliskisini hesaplar.

Basit mental model:

```text
Query: Bu token ne ariyor?
Key: Diger token'lar ne sunuyor?
Value: Diger token'lardan hangi bilgi alinacak?
```

Her token için:

```text
attention score = query ile key benzerligi
weighted value = onemli token'lardan daha cok bilgi al
```

Bu sayede model:

- Bir degiskenin nerede tanimlandigini takip edebilir.
- "o", "bu", "that" gibi referanslari bağlama göre cozer.
- Kodda function call ile function definition arasinda ilişki kurar.
- Uzun cumlede fail/exit/test gibi baglantilari yakalar.

## Multi-head attention

Tek attention bakisi yetmez. Multi-head attention, aynı anda farklı ilişki tiplerine bakar.

Sezgi:

- Bir head syntax iliskilerine bakabilir.
- Başka head değişken referanslarina bakabilir.
- Başka head format/stil pattern'ine bakabilir.

Bu birebir "su head kesin bunu yapar" anlamina gelmez ama sezgi olarak faydalidir: model tek bir dikkat haritasi değil, birden fazla bakis acisi kullanir.

## Feed-forward katmanlar ne yapar?

Transformer sadece attention'dan ibaret değildir. Attention sonrasi feed-forward network katmanlari da vardir.

Basit rol:

- Attention baglamdan bilgi toplar.
- Feed-forward katman bu bilgiyi donusturur, özellikleri birlestirir, daha zengin temsil oluşturur.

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

Chat/completion LLM'leri training sirasinda sıradaki token'i tahmin eder. Bu yüzden model gelecekteki token'lari goremez.

```text
Input: "npm test failed because"
Model sadece onceki token'lari gorur.
Hedef: sonraki token'i tahmin etmek.
```

Causal mask, modelin gelecege bakmasini engeller. Boylece training hedefi inference ile uyumlu olur: cevap uretirken de model sadece önceki token'lara bakarak sonraki token'i üretir.

## Pretraining: model önce ne öğreniyor?

Pretraining, modelin büyük metin/kod veri setleri üzerinde "sıradaki token'i tahmin etme" hedefiyle egitilmesidir.

Bu asamada model:

- Dil kaliplarini
- Kod kaliplarini
- Genel dunya bilgisini
- Doküman formatlarini
- Akıl yurutmeye benzeyen istatistiksel pattern'leri

öğrenir.

Ama pretraining sonrasi model direkt iyi bir asistan olmak zorunda değildir. Çünkü hedefi "yardimci ol" değil, "metnin devamini tahmin et"tir.

## Pretraining pipeline'i

Gerçek pretraining kabaca:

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

Büyük veri doğrudan modele verilmez. Genelde:

- Duplicate dokümanlar temizlenir.
- Spam ve düşük kalite içerik filtrelenir.
- Zararlı veya istenmeyen veri azaltılır.
- Kod/veri lisans ve kalite açısından siniflandirilir.
- PII veya hassas veri azaltmaya calisilir.

Veri kalitesi model kalitesini ciddi etkiler. Daha çok veri tek başına daha iyi model demek değildir.

### Loss nedir?

Training sirasinda model her pozisyonda sıradaki token için tahmin yapar. Doğru token'a ne kadar düşük olasılık verdiyse hata buyur.

```text
Context: "The capital of France is"
Dogru token: " Paris"
Model Paris'e yuksek olasilik verirse loss dusuk.
Model baska token'a yuksek olasilik verirse loss yuksek.
```

Model training'de bu loss'u azaltacak şekilde ağırlıklarını gunceller. Bu güncelleme backpropagation ve gradient descent turevleriyle yapilir.

### Checkpoint nedir?

Training sürecinde belirli araliklarla checkpoint kaydedilir. Her checkpoint:

- Belirli bir training adimina kadar egitilmis ağırlık setidir.
- Validation ve benchmark ile degerlendirilir.
- Daha sonra post-training için secilebilir.

Büyük modellerde "epoch" klasik ML'deki kadar pratik bir kavram olmayabilir; veri çok büyük, veri karisimlari farklı ve training schedule karmasiktir. Ama sezgi aynı: model orneklerden gradient sinyali alarak iyilesir.

## Scaling laws ve neden büyük modeller güçlü?

Genel egilim:

- Daha fazla kaliteli veri
- Daha fazla parametre
- Daha fazla compute

model performansini artirabilir.

Ama:

- Veri kalitesi sinir olur.
- Compute maliyeti buyur.
- Inference maliyeti artar.
- Daha büyük model her task için daha iyi ROI vermez.
- Post-training ve tool workflow'u model boyutu kadar önemli hale gelir.

Bu yüzden AI-native sistemde "en büyük model" değil, "task'a uygun model + doğru workflow" seçilir.

## Instruction tuning: asistana donusme

Instruction tuning, modele talimat takip etmeyi öğretir.

Veri tipi:

```text
Kullanici: Bu kodu acikla.
Asistan: ...

Kullanici: Bu hatayi duzelt.
Asistan: ...
```

Bu asamada model:

- Kullanıcı niyetini takip etmeyi
- Cevap formatina uymayi
- Soruya doğrudan yanıt vermeyi
- Kod ve açıklama uretmeyi
- Red/uyari gerektiren durumlari ayirmayi

daha iyi öğrenir.

## Supervised fine-tuning nasıl çalışır?

Instruction tuning genelde supervised fine-tuning ailesindedir. Modele input-output ciftleri verilir:

```text
Input:
"Bu kodu review et."

Target output:
"Bulgu 1: ... Dosya: ... Neden: ..."
```

Model yine token tahmini yapar ama hedef artık rastgele internet metni değil, istenen asistan cevabidir. Boylece model talimat-cevap formatina uyumlanir.

## Preference tuning: RLHF, RLAIF, DPO

Instruction tuning sonrasi model cevap verir ama cevap kalitesi tutarsiz olabilir. Preference tuning bu noktada gelir.

Yaygin yaklasimlar:

- `RLHF`: Human feedback ile reward model eğitilir, model bu reward'a göre optimize edilir.
- `RLAIF`: Human yerine veya yaninda AI feedback kullanılır.
- `DPO`: Direct Preference Optimization; tercih edilen/edilmeyen cevap ciftleriyle daha doğrudan optimizasyon.

Fikir:

```text
A cevabi mi daha iyi, B cevabi mi?
  -> Daha yardimci
  -> Daha dogru
  -> Daha guvenli
  -> Daha formatli
  -> Daha az laf kalabaligi
```

Model sadece "doğru bilgi" değil, istenen asistan davranışını da öğrenir.

## Post-training nedir?

Post-training, pretraining sonrasi modeli kullanisli asistan haline getiren asamalar için semsiye gibi dusunulebilir.

```text
Pretraining
  -> base model
  -> supervised fine-tuning
  -> preference tuning / RLHF / DPO
  -> safety/tool/use-case tuning
  -> deployed assistant model
```

Safety tuning de bu ailenin parcasidir. Modelin riskli isteklerde daha kontrollü davranmasini sağlar.

Mulakat için asıl mesaj:

> Modelin davranışı sadece pretraining ile değil, post-training ve urun seviyesindeki policy/tool katmanlariyla da sekillenir.

## Fine-tuning ne zaman gerekir?

Fine-tuning, var olan modeli yeni orneklerle tekrar egiterek belirli davranışı guclendirmektir.

Gerekebilecegi durumlar:

- Belirli bir çıktı stilini çok tutarli uretmek.
- Domain'e özel format veya siniflandirma.
- Küçük modelle daha ucuz ve hızlı özel iş yapmak.
- Tool kullanmadan önce belirli karar kalibini öğrenmek.

Ilk tercih olmamasi gereken durumlar:

- Bilgi guncellemek. Bunun için genelde RAG daha iyi.
- Bir iki prompt problemini çözmek.
- Kötü tool tasarimini telafi etmek.
- Test/eval olmadan "model daha iyi olsun" demek.

Pratik sıra:

```text
prompt -> context/RAG -> tool/workflow -> eval -> fine-tuning
```

## Fine-tuning turleri

| Tur | Ne ise yarar? |
| --- | --- |
| Full fine-tuning | Tüm ağırlıkları gunceller; pahali ve riskli olabilir. |
| LoRA / adapter | Daha az parametreyle davranış uyarlama; open-weight modellerde yaygin. |
| Instruction fine-tuning | Talimat-cevap formatinda davranış ogretme. |
| Domain fine-tuning | Belirli domain dilini veya formatini guclendirme. |
| Distillation | Büyük model davranışını küçük modele ogretme. |

Fine-tune model de hallucinate edebilir. Doğrulama yine gerekir.

## RAG neden fine-tuning değildir?

RAG, modelin ağırlıklarını degistirmez. Soru gelince ilgili dokümanları bulur ve prompt'a context olarak ekler.

```text
User question
  -> embedding search
  -> relevant docs
  -> prompt context
  -> LLM answer
```

RAG iyi olduğu yerler:

- Güncel doküman
- Sirket ici bilgi
- Uzun knowledge base
- Kaynak göstermek
- Modeli yeniden egitmeden bilgi eklemek

RAG'in zayif olduğu yerler:

- Retriever yanlışış doküman getirirse cevap bozulur.
- Çok fazla context dikkat dagitir.
- Doküman kirliyse model de kirli cevap verir.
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

Dokümanları çok küçük bolersen anlam kaybolur. Çok büyük bolersen arama hassasiyeti duser ve context siser.

Iyi chunk:

- Tek bir konu etrafinda anlamli.
- Başlık/metadatasiyla birlikte saklanmis.
- Gerekiyorsa overlap iceren.

### Rerank

Embedding search ilk 20-50 sonucu getirebilir. Reranker bunlari query'ye göre yeniden siralar. RAG kalitesinde rerank ciddi fark yaratabilir.

### RAG eval

RAG sistemi için:

- Retriever ilgili kaynagi getiriyor mu?
- Cevap kaynaklara sadik mi?
- Kaynaksiz iddia var mi?
- Gereksiz uzun context var mi?
- Latency ve maliyet kabul edilebilir mi?

## Inference: model cevap verirken ne olur?

Inference, egitilmis modelin kullanıcı istegine cevap urettigi andir.

Adimlar:

1. System/developer/user mesajlari birlestirilir.
2. Tool tanimlari ve context modele sunulur.
3. Metin token'lara bolunur.
4. Model sıradaki token olasiliklarini hesaplar.
5. Decoding ayarlariyla token seçilir.
6. Cevap bitene kadar devam eder.

## Decoding ayarlari

Model her adimda vocabulary üzerinde olasılık dağılımı üretir.

```text
Context: "npm test"
Olasiliklar:
  " failed"  -> 0.32
  " passed"  -> 0.28
  " --"      -> 0.10
```

| Ayar | Etki |
| --- | --- |
| Greedy decoding | En yüksek olasılıklı token'i secer; deterministik ama donuk olabilir. |
| Temperature | Dağılımı sivriltir veya yayar; yüksek değer cesitlilik artirir. |
| Top-p | Olasılık kutlesinin belli kısmını secime acar. |
| Top-k | En yüksek k token arasindan secer. |
| Max tokens | Maksimum output uzunlugu. |
| Stop sequence | Cevabin nerede kesilecegini belirler. |

Coding agent için genelde düşük temperature, net output format ve test/verification loop daha güvenli olur.

## Tool calling inference'i nasıl degistirir?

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

- Ne zaman tool kullanacağını bilmek.
- Tool input schema'sina uymak.

Host uygulama da:

- Tool input'unu validate etmeli.
- Permission kontrolü yapmali.
- Hata ve output'u modele güvenli dondurmeli.
- Side effect'leri kontrol etmeli.

## Context window nasıl dusunulur?

Context window, modelin o cagrida gorebildigi token alanidir.

Bu alan:

- System instructions
- Developer instructions
- User mesajlari
- Önceki konuşma
- Tool sonuclari
- Dosya icerikleri
- RAG dokümanları

ile dolar.

Uzun context tek başına kalite demek değildir. Iyi context:

- Gorevle alakali
- Kısa ve temiz
- Kaynagi belli
- Güncel
- Cakismaz
- Modelin karar vermesi için yeterli

olmalidir.

## Context engineering

Prompt engineering tek başına yetmez; context engineering daha genis bir iş.

Context engineering:

- Hangi dosya/doküman/log modele verilecek?
- Hangisi ozetlenecek?
- Hangisi RAG ile getirilecek?
- Hangisi memory'den alinacak?
- Tool sonucu nasıl kisaltilacak?
- Eski/yanlışış bilgi context'ten nasıl çıkacak?

Kötü context:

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

LLM'lerde "garbage in, garbage out" çok gerçek. Model güçlü olsa bile yanlışış context onu yanlışış yone iter.

## Memory neden context değildir?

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
- Yanlışış öğrenilmiş tercih.
- Sensitive data.
- Alakasız memory injection.

## Hallucination neden olur?

Hallucination, modelin emin gibi görünen ama yanlışış veya kaynaksiz bilgi uretmesidir.

Nedenleri:

- Model sıradaki token'i olasılıksal üretir; "bilmiyorum" her zaman en olası devam olmayabilir.
- Context eksiktir.
- Prompt belirsizdir.
- Retriever yanlışış bilgi getirmistir.
- Model eğitim verisindeki pattern'i gerçek sanabilir.
- Kullanıcı modelden kesin cevap bekleyen bir format istemistir.

## Hallucination turleri

| Tur | Örnek | Onlem |
| --- | --- | --- |
| Factual hallucination | Olmayan API endpoint'i soylemek | Kaynak/tool sonucu kullandır. |
| Citation hallucination | Var olmayan kaynak göstermek | Kaynak id'lerini tool/RAG'den aldir. |
| Code hallucination | Olmayan helper fonksiyon kullanmak | Repo aramasi ve test zorunlu. |
| Reasoning hallucination | Yanlışış neden-sonuc kurmak | Ara varsayimlari listelet, test et. |
| Tool hallucination | Olmayan tool veya parametre kullanmak | Tool schema validation. |

Azaltma:

- Kaynak veya tool sonucu kullandır.
- "Bilmiyorsan soyle" tek başına yetmez; doğrulama adimi koy.
- Structured output ve kanıt alani kullan.
- Test, lint, typecheck gibi deterministik kontrol ekle.
- RAG dokumanlarini temiz tut.
- Cevapta dosya/satir/log gibi kanıt işte.

## Calibration: model ne kadar emin?

LLM'ler bazen emin dille yanlışış cevap verir. Bu calibration problemidir.

Pratik çözüm:

- "Confidence ver" tek başına yeterli değil.
- "Hangi kanita dayaniyorsun?" daha iyidir.
- "Varsayim / kanıt / bilinmeyen" ayrimi işte.

Örnek:

```text
Cevabini uc bolume ayir:
1. Kanitli bilgiler
2. Varsayimlar
3. Kontrol edilmesi gerekenler
```

## Agentic LLM farkı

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

Agent'in gucu tool kullanmasidir. Risk de buradan gelir: tool yanlışış veya genis yetkiliyse modelin hatasi dış dunyada gerçek etki yaratir.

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

## Agent loop'ta hata nasıl buyur?

Agent yanlışış varsayimla tool kullanirsa hata dış dunyada etki yaratabilir.

```text
Model: Bu test helper yok sanirim, yenisini yazayim.
Gercek: Var olan helper src/test/utils.ts icinde.
Sonuc: Duplicate helper, alakasiz refactor, review maliyeti.
```

Onlem:

- Önce read-only repo aramasi.
- "Mevcut helper/pattern'i bulmadan yenisini yazma" talimati.
- Review agent veya hook/CI.

Agentic sistemde LLM kalitesi kadar workflow kalitesi de önemlidir.

## Kodlama modelleri neden farklı?

Kodlama için optimize edilmis modeller genelde:

- Kod veri setlerinde daha güçlü pattern gormustur.
- Repository context'i kullanmaya daha yatkindir.
- Diff/patch uretmeyi daha iyi bilir.
- Test hatasindan root cause cikarmada iyidir.
- Tool use ve terminal feedback loop'unda daha basarilidir.

Ama kod modeli bile compiler/test yerine gecmez. Kod uretimi olasiliksaldir; doğrulama deterministik olmalidir.

## Eval: LLM sistemi nasıl ölçülür?

AI sistemini "bence iyi cevap verdi" diye olcemezsin. Eval gerekir.

| Eval | Ne olcer? |
| --- | --- |
| Golden set | Bilinen soru-cevap veya task setinde doğruluk. |
| Unit-style eval | Structured output, classification, extraction dogrulugu. |
| RAG eval | Kaynak getirme ve kaynak sadakati. |
| Agent eval | Tool seçimi, task completion, test gecme orani. |
| Human eval | Kalite, fayda, okunabilirlik, risk. |
| Regression eval | Yeni prompt/model eski davranışı bozdu mu? |

Kodlama agent'i için eval ornekleri:

- Bug fix task'i testleri geciriyor mu?
- Diff alakasız dosya degistirdi mi?
- Test ekledi mi?
- Lint/typecheck gecti mi?
- Review bulgulari gerçek bug mi?

Kritik cumle:

> Prompt, model ve tool değişikliğini kendi task setimde eval etmeden production standardi saymam.

## Training vs inference vs RAG

| Asama | Ne olur? | Ağırlık değişir mi? |
| --- | --- | --- |
| Pretraining | Büyük veriyle next-token prediction | Evet |
| Supervised fine-tuning | Talimat-cevap davranışı ogretilir | Evet |
| RLHF/DPO | Tercih edilen cevap davranışı guclenir | Evet |
| Fine-tuning | Özel domain/format davranışı ayarlanir | Evet |
| RAG | Dış bilgi context'e getirilir | Hayır |
| Prompting | Modelin o cagridaki davranışı yonlendirilir | Hayır |
| Inference | Model cevap üretir | Hayır |
| Memory retrieval | Kalici bilgi context'e seçilir | Hayır |

## Kısa oz

| Kavram | Kısa anlam |
| --- | --- |
| Token | Modelin isledigi metin parçası. |
| Embedding | Token veya dokümanı sayısal vektore cevirme. |
| Transformer | Attention ile bağlam iliskilerini isleyen mimari. |
| Causal mask | Modelin training'de gelecekteki token'a bakmasini engeller. |
| Pretraining | Büyük veriyle sıradaki token tahmini. |
| Instruction tuning | Talimat takip eden asistana donusturme. |
| RLHF/DPO | Tercih edilen cevap davranışını guclendirme. |
| RAG | Dış bilgiyi prompt context'ine getirme. |
| Fine-tuning | Model ağırlıklarını özel veriyle ayarlama. |
| Inference | Egitilmis modelin cevap uretme ani. |
| Hallucination | Eksik/yanlışış bağlamda olası ama yanlışış cevap uretme. |
| Eval | Model/prompt/agent sistemini ölçülebilir task'larla test etme. |

## Mulakat için 5 güçlü cumle

1. LLM deterministik kural motoru değil, context'e göre sıradaki token için olasılık dağılımı üreten egitilmis bir modeldir.
2. Token kelime olmak zorunda değil; model metni token id'leriyle işler ve maliyet/context token üzerinden hesaplanir.
3. Pretraining modelin genel pattern'leri ogrenmesini sağlar; instruction tuning ve RLHF/DPO onu daha iyi asistan davranışına yaklastirir.
4. RAG modelin ağırlıklarını degistirmez, sadece ilgili bilgiyi context'e getirir; bilgi güncelleme için fine-tuning yerine çoğunlukla RAG daha uygundur.
5. LLM ciktisi olasılıksal olduğu için agentic coding'de test, lint, typecheck, tool validation ve eval gibi deterministik kontroller gerekir.

## İlgili pratik

- [LLM Eval & Testing Pipeline](./29-llm-eval-testing/)
- [Framework Haritası](./35-framework-haritasi/)
- [Mülakat Simülasyonu](./36-mulakat-simulasyonu/)
