---
title: "26 - Cloud-First Terminal Akışları"
description: "Hosted coding agent ve cloud sandbox akışlarını task, branch, PR, review ve yerel terminal farkı üzerinden açıklar."
---

Cloud-first terminal akışında komutu veya görevi terminalden başlatabilirsin; ama asıl iş uzak bir sandbox, worktree veya hosted agent ortamında yürür. Bu yüzden bunu klasik local CLI gibi değil, "uzakta çalışan coding task" gibi düşünmek gerekir.

```text
prompt/task -> cloud workspace -> değişiklik -> test/build -> PR/diff -> human review
```

## Local terminalden farkı

| Kriter | Local terminal | Cloud-first |
| --- | --- | --- |
| Runtime | Senin makinen | Hosted sandbox veya uzak worktree |
| Geri bildirim | Anlık shell output | Task log, summary, diff, PR |
| Dosya erişimi | Local repo | Bağlanmış repo/branch |
| Secret yönetimi | Local env | Cloud secret/config policy |
| En iyi iş | Küçük fix, lokal test, hızlı iterasyon | Uzun görev, paralel task, PR hazırlama |
| Review noktası | Terminal diff | PR/diff + CI |

## OpenAI Codex cloud örneği

Codex cloud tarzı akışlarda görev uzak ortamda çalışır. Kullanıcı hedefi verir; agent repo bağlamını okur, değişiklik yapar, doğrulama çalıştırır ve sonucu review edilecek hale getirir.

Bu sınıfta iyi görev örneği:

```text
Bu Next.js projede kullanıcı ayarları sayfasındaki form validation'ı zod schema ile ortaklaştır.

Sınırlar:
- Public API response formatını değiştirme.
- Migration yazma.
- Sadece settings form, schema ve ilgili test dosyaları.

Doğrulama:
- npm run typecheck
- npm test -- settings

Çıktı:
- PR özeti
- değişen dosyalar
- test sonucu
- riskler
```

Kötü görev örneği:

```text
Projeyi modernize et.
```

Cloud agent'a büyük belirsiz görev vermek, büyük belirsiz diff üretir.

## Ne zaman iyi seçim?

- İş uzun sürecekse ve local terminali kilitlemek istemiyorsan.
- Birden fazla bağımsız görev paralel yürütülecekse.
- Sonuç PR olarak review edilecekse.
- Lokal ortam kurmak zor veya pahalıysa.
- Agent'ın kendi sandbox'ında deneme yapması isteniyorsa.

## Ne zaman uygun değil?

- Lokal DB, cihaz, simulator veya private network şartsa.
- Çok hızlı adım adım debug yapmak istiyorsan.
- Secret'ları cloud workspace'e taşımak istemiyorsan.
- Görev henüz net değilse ve önce keşif gerekiyorsa.
- CI/test komutları cloud ortamda çalışmıyorsa.

## Cloud task lifecycle

1. Görev küçük ve bağımsız yazılır.
2. Agent branch/workspace açar.
3. Repo kurallarını ve ilgili dosyaları okur.
4. Değişikliği uygular.
5. Test/build/eval çalıştırır.
6. Diff veya PR üretir.
7. İnsan review eder.
8. CI geçerse merge edilir.

Bu lifecycle eksikse cloud-first akış "uzakta çalışan belirsiz chatbot" seviyesine düşer.

## Task parçalama

Büyük bir isteği tek task yapmak yerine parçala:

```text
Task 1: read-only mimari analiz
Task 2: sadece data model değişikliği
Task 3: sadece UI uyarlaması
Task 4: test ve regression kontrolü
Task 5: docs/changelog
```

Parçaların yazma alanı çakışmamalı. Örneğin iki agent aynı component dosyasını aynı anda değiştirmemeli.

## Güvenlik ve sınırlar

Cloud-first akışta özellikle şu sınırlar net olmalı:

- Hangi branch üzerinde çalışacak?
- Hangi secret'lara erişebilir?
- İnternet erişimi var mı?
- Hangi komutlar güvenli?
- Destructive migration yasak mı?
- PR açabilir mi, merge edebilir mi?
- Human approval hangi noktada zorunlu?

Bu sınırlar yazılı değilse model yetenekli olsa bile süreç zayıftır.

## Local ile birlikte kullanma

İyi pratik:

```text
local: problemi keşfet, scope'u netleştir
cloud: bounded task'i uygulat
local: diff'i review et, gerekirse final test çalıştır
```

Yani local ve cloud rakip değil; doğru bölündüğünde birbirini tamamlar.

## Sık yapılan hatalar

| Hata | Sonuç | Düzeltme |
| --- | --- | --- |
| Cloud task'i lokal shell gibi yönetmek | Geri bildirim beklentisi bozulur | Task/PR lifecycle ile düşün |
| Görevi fazla geniş yazmak | Büyük ve riskli diff | Yazma alanını dosya/modül bazında sınırla |
| CI komutlarını belirtmemek | Doğrulama eksik kalır | Prompt'a test/build komutlarını koy |
| Review etmeden merge etmek | Agent hatası production'a gider | PR review ve required checks kullan |
| Secret politikasını düşünmemek | Veri sızıntısı riski | Cloud secret ve permission sınırlarını belirle |

## Bağlantılar

- [Terminal Agent Araçları](./23-terminal-agent-araclari/)
- [Local Terminal Araçları](./25-local-terminal-araclari/)
- [OpenAI/Codex Karşılıkları](./03-openai-codex-karsiliklari/)
- [CI/CD & Git Entegrasyonu](./33-ci-cd-git-entegrasyonu/)
- [Production Guardrails](./31-production-guardrails/)
