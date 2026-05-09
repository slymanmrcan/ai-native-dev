---
title: "28 - Plugin Tabanlı IDE Araçları"
description: "Gemini Code Assist, GitHub Copilot ve benzeri IDE eklentilerini context, izin, enterprise policy ve agent kabiliyeti açısından karşılaştırır."
---

Plugin tabanlı IDE araçlarında ana editör değişmez; agent veya assistant mevcut IDE'nin üstüne eklenir. Bu yüzden kurulum sürtünmesi düşüktür ama davranış kalitesi editör, eklenti, hesap, model ve repo ayarlarının birleşimine bağlıdır.

```text
mevcut IDE + extension + hesap/model + repo rules + context policy
```

## Bu sınıfın özeti

- Mevcut IDE standardını korur.
- Ekipte yaygınlaştırması genelde daha kolaydır.
- Completion, chat, inline edit, PR yardımı veya agent mode sunabilir.
- Context ve izin davranışı vendor'a ve eklentiye göre değişir.
- Enterprise policy, lisans ve veri kullanımı mutlaka kontrol edilmelidir.

## Araçlar

| Araç | Kısa profil | Kimlik / model yaklaşımı | Güçlü tarafı | Dikkat |
| --- | --- | --- | --- | --- |
| Gemini Code Assist | Google IDE assistant | Google hesabı / Code Assist planı | VS Code, JetBrains, Android Studio, Google ekosistemi | `.aiexclude`, policy ve agent mode farkları kontrol edilmeli |
| GitHub Copilot | GitHub merkezli assistant/agent ailesi | GitHub hesabı / Copilot planı | Completion, chat, PR/issue entegrasyonu, coding agent akışı | Org policy, repo erişimi ve kullanım maliyeti net olmalı |
| VS Code agent eklentileri | Açık eklenti ekosistemi | Eklentiye göre API key/provider/account | Hızlı deneme, çok provider | Güvenlik ve kalite eklentiye bağlı |

## Gemini Code Assist

Gemini Code Assist Google tarafında IDE içinde çalışan coding assistant sınıfıdır. VS Code, JetBrains ve Android Studio gibi ortamlarda kullanılabilir.

İyi olduğu işler:

- IDE içinde kod açıklama ve tamamlama.
- Küçük refactor ve test üretme.
- Google Cloud veya Android ekosistemiyle çalışan projelerde hızlı yardım.
- Gemini CLI / Gemini API bilgisini aynı ekosistemde kullanmak.

Pratik kontrol listesi:

- Hangi IDE özellikleri aktif?
- Agent mode kullanılacak mı, yoksa sadece chat/completion mı?
- `.aiexclude` veya ignore ayarları doğru mu?
- Workspace'teki secret ve generated dosyalar dışarıda mı?
- Ekip planı ve veri politikası ne?

## GitHub Copilot

Copilot artık sadece autocomplete çizgisinde düşünülmemeli. Chat, edit yardımı, PR açıklaması, issue/PR merkezli coding agent akışları ve GitHub entegrasyonu birlikte değerlendirilir.

İyi olduğu işler:

- GitHub merkezli ekiplerde standart assistant kullanmak.
- IDE içinde hızlı completion ve chat almak.
- Issue/PR workflow'una agent yardımı bağlamak.
- Branch protection ve CI ile birlikte agent çıktısını denetlemek.

Copilot kullanırken şu ayrımı net tut:

```text
IDE Copilot = editör içinde yardım
Copilot coding agent = issue/PR gibi GitHub workflow'unda daha bağımsız görev
```

Bu ikisini aynı şey sanmak, beklentiyi bozar. IDE içindeki küçük yardım ile PR açan arka plan agent'ı aynı operasyon modeli değildir.

## VS Code tabanlı eklentiler

VS Code ekosistemi çok geniş olduğu için burada temel risk "kolay kurulum" ile "güvenli/kaliteli çalışma"yı karıştırmaktır.

Bir eklenti seçerken bak:

- Hangi provider'a bağlanıyor?
- API key nerede saklanıyor?
- Dosya okuma/yazma izni ne?
- Terminal çalıştırabiliyor mu?
- MCP veya tool calling desteği var mı?
- Repo kurallarını okuyabiliyor mu?
- Log ve telemetry politikası ne?

Eğer bu sorulara cevap veremiyorsan, o eklenti production repo için hazır değildir.

## Plugin mi vendor IDE mi?

| Soru | Plugin daha iyi | Vendor IDE daha iyi |
| --- | --- | --- |
| Mevcut IDE standardı korunacak mı? | Evet | Hayır, değişim olabilir |
| Takım hızlı başlasın mı? | Evet | Daha fazla onboarding gerekir |
| Agent workflow ürünün merkezi olsun mu? | Sınırlı | Evet |
| Çok derin repo/task orchestration isteniyor mu? | Eklentiye bağlı | Daha doğal olabilir |
| Lock-in düşük olsun mu? | Genelde daha düşük | Daha yüksek olabilir |

## Ekip standardı örneği

Plugin tabanlı yaklaşımda repo içinde ortak kural dosyası tutmak faydalıdır:

```text
repo/
  AGENTS.md
  .github/
    copilot-instructions.md
  .aiexclude
  .vscode/
    extensions.json
```

`.vscode/extensions.json` ile önerilen eklentiler standardize edilebilir:

```json
{
  "recommendations": [
    "github.copilot",
    "google.geminicodeassist"
  ]
}
```

Bu sadece kurulum önerisidir; güvenlik ve veri politikası yine org seviyesinde belirlenmelidir.

## Sık yapılan hatalar

| Hata | Sonuç | Düzeltme |
| --- | --- | --- |
| Plugin'i ürün stratejisi sanmak | Ekipte dağınık kullanım oluşur | Hangi workflow için kullanılacağını yaz |
| Context exclusion yapmamak | Secret/generated dosya context'e girer | `.aiexclude`, `.gitignore`, vendor settings kullan |
| Plan/lisans kontrolü yapmamak | Özellik beklenen yerde çalışmaz | Plan ve org policy'yi başta kontrol et |
| IDE chat ile coding agent'ı karıştırmak | Yanlış beklenti oluşur | Yardım yüzeyi ve task lifecycle'ı ayır |
| Her geliştiricinin farklı plugin kurması | Sonuçlar tekrarlanamaz | Önerilen eklenti ve ruleset dosyalarını repo içine koy |

## Bağlantılar

- [IDE-First Araçlar](./24-ide-first-araclari/)
- [Vendor IDE Araçları](./27-vendor-ide-araclari/)
- [Gemini ve Gemma Ekosistemi](./21-gemini-gemma-ekosistemi/)
- [Tool Rulesets ve Config Folderları](./20-tool-rulesets-config-folders/)
- [CI/CD & Git Entegrasyonu](./33-ci-cd-git-entegrasyonu/)
