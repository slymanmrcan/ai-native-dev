---
title: "24 - IDE-First Araçlar"
description: "IDE-first agent araçlarını vendor IDE, plugin, context yönetimi, ekip standardı ve terminal farkı üzerinden açıklar."
---

IDE-first araçlarda ana yüzey editördür. Agent chat, autocomplete, diff view, inline edit, terminal, browser preview veya PR akışı sunabilir; ama kullanıcının zihinsel merkezi kod editörüdür.

Bu sayfa iki alt sınıfa giriş yapar:

- [Vendor IDE araçları](./27-vendor-ide-araclari/)
- [Plugin tabanlı IDE araçları](./28-plugin-tabanli-ide-araclari/)

## Zihinsel model

IDE-first agent şu döngüde çalışır:

```text
dosyayı gör -> niyeti anla -> edit öner -> diff göster -> kabul/geri al -> test et
```

Terminal agent'tan farkı, her şeyin shell komutu üzerinden değil, editör deneyimi üzerinden yönetilmesidir. Bu yüzden iyi IDE-first araçta şu yüzeyler önemlidir:

- Dosya ve sembol farkındalığı.
- Inline edit ve diff review.
- Chat ile kod arasında hızlı geçiş.
- Terminal/test entegrasyonu.
- Context dışlama ve workspace sınırları.
- Takım standardına uyum.

## Vendor IDE ve plugin ayrımı

| Kriter | Vendor IDE | Plugin tabanlı IDE |
| --- | --- | --- |
| Ürün yüzeyi | Editörün kendisi agent-first tasarlanır | Var olan IDE'ye eklenti gelir |
| Kurulum etkisi | Daha büyük geçiş | Daha düşük sürtünme |
| Tutarlılık | Tek ürün deneyimi | IDE + eklenti + hesap/model kombinasyonuna bağlı |
| Esneklik | Vendor'ın sunduğu yüzeye bağlı | Daha çok eklenti/provider seçeneği |
| Ekip standardı | IDE değişimi gerektirebilir | Mevcut IDE standardını koruyabilir |
| Örnek | Cursor, Antigravity tipi araçlar | Gemini Code Assist, GitHub Copilot, VS Code agent eklentileri |

## Ne zaman IDE-first?

IDE-first akış özellikle şu durumlarda iyi çalışır:

- Kodun içinde dolaşarak öğrenmek istiyorsan.
- Küçük refactor ve inline edit sık yapılıyorsa.
- Diff'i gözünle hızlı onaylamak istiyorsan.
- Takım zaten VS Code, JetBrains veya benzeri bir IDE standardı kullanıyorsa.
- Terminal agent'a tam shell yetkisi vermek istemiyorsan.

Ama büyük repo-wide değişiklik, uzun test matrix'i, migration veya paralel task gerektiğinde terminal/cloud-first agent daha uygun olabilir.

## Context yönetimi

IDE agent'larda en kritik konu hangi dosyanın context'e girdiğidir. İyi kurulumda:

- `.gitignore` ve tool-specific ignore dosyaları dikkate alınır.
- Secret ve generated output dışarıda kalır.
- Büyük loglar doğrudan context'e yapıştırılmaz.
- Kural dosyaları repo içinde tutulur.
- Agent'a "bu dosyaları oku, şunlara dokunma" net söylenir.

Bu konu [Context Hijyeni ve Maliyet](./19-context-hijyeni-maliyet/) ve [Tool Rulesets ve Config Folderları](./20-tool-rulesets-config-folders/) sayfalarıyla birlikte okunmalı.

## IDE-first prompt örneği

```text
Bu component'i daha okunabilir hale getir.

Sınırlar:
- Public prop isimlerini değiştirme.
- UI davranışını değiştirme.
- Sadece bu component ve test dosyasına dokun.

İstenen çıktı:
- Küçük refactor diff'i.
- Neden güvenli olduğunu kısa açıkla.
- İlgili test varsa çalıştır.
```

IDE agent için prompt kısa olabilir ama sınırlar kısa olmamalı. En çok hata "şunu güzelleştir" gibi belirsiz isteklerde çıkar.

## Yanlış seçim belirtileri

| Belirti | Muhtemel sorun |
| --- | --- |
| Agent sürekli yanlış dosyayı değiştiriyor | Context seçimi veya workspace sınırı zayıf |
| Diff'i review etmek zorlaşıyor | Görev fazla büyük verilmiş |
| Terminal/test aşaması kopuyor | IDE-first araç tek başına yeterli değil |
| Ekipte herkes farklı davranış görüyor | Plugin/config standardı yok |
| Model iyi ama sonuç dağınık | Prompt sınırları ve ruleset eksik |

## Okuma sırası

1. Editörün kendisini değiştirmeyi göze alıyorsan [Vendor IDE Araçları](./27-vendor-ide-araclari/) sayfasına geç.
2. Mevcut IDE üzerinde kalmak istiyorsan [Plugin Tabanlı IDE Araçları](./28-plugin-tabanli-ide-araclari/) sayfasını oku.
3. Repo kuralları ve tool-specific dosyalar için [Tool Rulesets ve Config Folderları](./20-tool-rulesets-config-folders/) sayfasına dön.

## Bağlantılar

- [Terminal Agent Araçları](./23-terminal-agent-araclari/)
- [Vendor IDE Araçları](./27-vendor-ide-araclari/)
- [Plugin Tabanlı IDE Araçları](./28-plugin-tabanli-ide-araclari/)
- [Gemini ve Gemma Ekosistemi](./21-gemini-gemma-ekosistemi/)
- [Prompting: Claude, Codex ve Diğer Modeller](./18-prompting-agent-ai/)
