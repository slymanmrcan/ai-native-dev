---
title: "27 - Vendor IDE Araçları"
description: "Cursor ve Antigravity gibi kendi editör deneyimini taşıyan vendor IDE araçlarını seçim, context, ekip standardı ve risk açısından açıklar."
---

Vendor IDE araçlarında agent sadece eklenti değildir; ürünün ana çalışma yüzeyi agent-first tasarlanır. Editör, chat, diff, terminal, browser preview, task paneli ve bazen multi-agent akış aynı ürün içinde birleşir.

Bu sınıfı "daha iyi autocomplete" diye okumak eksik kalır. Asıl soru şudur:

```text
Kod yazma yüzeyini tamamen agent merkezli bir IDE'ye taşımaya değer mi?
```

## Vendor IDE neyi değiştirir?

| Alan | Klasik IDE + basit assistant | Vendor IDE |
| --- | --- | --- |
| Agent konumu | Yan panel veya autocomplete | Ürünün ana workflow'u |
| Diff yönetimi | IDE diff'i + eklenti davranışı | Agent task/diff deneyimi tek yüzeyde |
| Context | Açık dosyalar ve workspace bilgisi | Ürün tasarımına göre daha derin repo farkındalığı |
| Terminal/browser | Ayrı pencereler veya extension | Agent akışına bağlı yüzeyler |
| Takım etkisi | Mevcut IDE standardı korunur | IDE standardı değişebilir |

## Araçlar

| Araç | Kısa profil | Güçlü tarafı | Dikkat |
| --- | --- | --- | --- |
| Cursor | Agentic IDE | Inline edit, chat, repo farkındalığı, hızlı diff döngüsü | Cursor rules ve ekip standardı kurulmazsa sonuçlar kişiselleşir |
| Antigravity tipi IDE'ler | Agent-first çalışma merkezi | Editor + browser + terminal + multi-agent görünürlüğü | Ürün yüzeyi güçlü ama lock-in ve öğrenme eğrisi daha yüksektir |

## Cursor

Cursor, VS Code benzeri editör deneyiminin içine agentic çalışma modeli yerleştirir. En iyi olduğu yerler:

- Kod içinde hızlı gezinme ve açıklama.
- Küçük refactor ve inline edit.
- Chat'ten diff'e hızlı geçiş.
- Dosya/sembol bazlı değişiklik isteme.
- Rules dosyalarıyla proje davranışını sabitleme.

Cursor için repo standardı örneği:

```text
repo/
  .cursor/
    rules/
      api.mdc
      testing.mdc
  AGENTS.md
```

`api.mdc` gibi rule dosyalarında şunlar yer alabilir:

```markdown
---
description: API route conventions
globs:
  - "src/app/api/**/*.ts"
---

- Keep response shape backward compatible.
- Validate request input before calling services.
- Do not read process.env directly in route handlers; use config helpers.
- Add or update route tests when behavior changes.
```

Bu yapı yoksa Cursor güçlü olsa bile her oturumda kuralları yeniden anlatırsın.

## Antigravity tipi IDE'ler

Bu sınıfta editör tek başına değil, agent operasyon merkezi gibi davranır. Browser test, terminal çıktısı, plan, görev paneli ve birden fazla agent aynı yüzeyde görülebilir.

İyi olduğu işler:

- UI + browser doğrulaması birlikte gereken işler.
- Birden fazla dosya/modül üzerinde koordineli değişiklik.
- Agent task'larını görünür biçimde takip etme.
- Ürün akışını IDE içinde uçtan uca yönetme.

Dikkat edilmesi gerekenler:

- Takımın herkes aynı IDE'ye geçecek mi?
- Rules/config repo içinde mi tutulacak?
- Browser/terminal izinleri nasıl sınırlandırılacak?
- Agent'ın yaptığı diff nasıl review edilecek?

## Vendor IDE seçerken bakılacak kriterler

| Kriter | Sorulacak soru |
| --- | --- |
| Context kalitesi | Agent doğru dosyaları buluyor mu, generated/secret dosyaları dışlıyor mu? |
| Diff kontrolü | Değişiklikleri parça parça kabul/geri almak kolay mı? |
| Terminal entegrasyonu | Test, lint, build sonuçları agent akışına giriyor mu? |
| Rules desteği | Proje kuralları repo içinde taşınabiliyor mu? |
| Ekip yönetimi | Aynı ayarları ekipte standartlaştırmak mümkün mü? |
| Lock-in | IDE değişirse kurallar ve workflow taşınabiliyor mu? |
| Güvenlik | Shell, browser, MCP ve secret erişimi sınırlandırılabiliyor mu? |

## Ne zaman vendor IDE?

- Tek kişinin değil takımın günlük editör akışı değişecekse.
- Agentic coding'i ana workflow yapmak istiyorsan.
- Inline edit, chat, diff ve browser/terminal aynı yerde olsun istiyorsan.
- Plugin parçalarıyla uğraşmak yerine bütünleşik ürün istiyorsan.

## Ne zaman plugin daha mantıklı?

- Takımın mevcut IDE standardı güçlü ise.
- Hafif assistant yeterliyse.
- Kurumsal policy mevcut IDE üstünde kurulmuşsa.
- Vendor lock-in istemiyorsan.
- Sadece autocomplete/chat desteği arıyorsan.

Bu durumda [Plugin Tabanlı IDE Araçları](./28-plugin-tabanli-ide-araclari/) daha doğru sayfadır.

## Sık yapılan hatalar

| Hata | Sonuç | Düzeltme |
| --- | --- | --- |
| Vendor IDE'yi sadece model farkı sanmak | Asıl workflow değişimini kaçırırsın | Editör, diff, terminal ve context yüzeyini birlikte değerlendir |
| Rules dosyası yazmamak | Her oturum başka davranır | `.cursor/rules`, `AGENTS.md` gibi dosyalarla standardize et |
| Takım standardını düşünmemek | Kişisel verim ekip karmaşasına dönüşür | Pilot repo + ekip kriteri belirle |
| Büyük refactor'ı tek diff yapmak | Review zorlaşır | Agent task'larını küçük parçalara böl |
| Test entegrasyonunu ihmal etmek | Güzel görünen ama kırık kod çıkar | IDE içinde veya CI'da doğrulama zorunlu olsun |

## Bağlantılar

- [IDE-First Araçlar](./24-ide-first-araclari/)
- [Plugin Tabanlı IDE Araçları](./28-plugin-tabanli-ide-araclari/)
- [Tool Rulesets ve Config Folderları](./20-tool-rulesets-config-folders/)
- [CI/CD & Git Entegrasyonu](./33-ci-cd-git-entegrasyonu/)
