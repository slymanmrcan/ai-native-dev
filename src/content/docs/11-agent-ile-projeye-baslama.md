---
title: "11 - Agent ile Projeye Başlama"
description: "Codex, Claude Code ve diğer AI coding agent'larıyla yeni veya mevcut bir projeye başlama workflow'u."
---

Bu sayfa "AI agent'i actim, projeye nasıl girerim?" sorusunun pratik cevabı. Arac Codex, Claude Code, Cursor, Windsurf veya başka bir agent olabilir; temel mühendislik akışı aynı kalir.

## Temel prensip

Agent'a ilk mesajda kod yazdirmaya çalışma. Önce projeyi tanit, kuralları netlestir, mevcut pattern'i okuttur, sonra küçük bir hedef ver.

Kötü başlangıç:

```text
Bu projeyi yap.
```

Iyi başlangıç:

```text
Bu repoyu read-only incele. Framework'u, klasor yapisini, test komutlarini, lint/typecheck durumunu ve ana domain modellerini ozetle. Kod yazma. Sonra ilk degisiklik icin plan onerecegim.
```

## Sifir proje vs mevcut proje

| Durum | Öncelik |
| --- | --- |
| Sifir proje | Stack, dosya yapısı, kalite komutlari ve coding conventions bastan kurulur. |
| Mevcut proje | Var olan pattern'i bozmayacak şekilde analiz, küçük diff ve test odakli ilerlenir. |

Sifir projede agent'a daha çok mimari kurdurursun. Mevcut projede agent'a daha çok mevcut yapıya uyum saglatirsin.

## Codex ile projeye baslama

Codex tarafında iyi workflow:

1. Repoyu tarat.
2. `AGENTS.md` veya proje talimatlarini oluştur.
3. Build/test/lint komutlarini netlestir.
4. Ilk görevi dar kapsamlı ver.
5. Degisiklikten sonra test çalıştır.
6. Final cevapta dosya ve test kanıtı işte.

Başlangıç prompt'u:

```text
Bu projeyi read-only incele. Bana su basliklarla ozet ver:

1. Stack ve runtime
2. Klasor yapisi
3. Uygulama giris noktalari
4. Test/lint/typecheck komutlari
5. Kod stili ve tekrar eden pattern'ler
6. Riskli veya dikkat isteyen alanlar

Kod degistirme. Sadece analiz yap.
```

Sonra proje kurali yazdır:

```text
Bu repo icin kisa bir AGENTS.md taslagi olustur. Icindeki bilgiler sadece bu repoda dogruladigin seyler olsun: build, test, lint, stil, dikkat edilecek alanlar. Genel tavsiye yazma.
```

Codex'te iyi final standardi:

```text
Degisen dosyalar:
- ...

Calisan kontroller:
- npm run lint
- npm test

Notlar:
- ...
```

## Claude Code ile projeye baslama

Claude Code tarafında benzer akış var ama Claude ekosistemindeki dosyalar farklı:

- `CLAUDE.md`: Proje talimatlari.
- `.claude/skills/`: Özel skill'ler.
- `.claude/hooks/`: Hook script'leri.
- `.claude/settings.json`: Hook ve bazi davranış ayarlari.
- `.claude/agents/`: Subagent tanimlari.

Başlangıç prompt'u:

```text
Bu repoyu incele ve CLAUDE.md icin dogrulanmis proje talimatlari taslagi hazirla. Kod yazma. Build/test/lint komutlarini package.json ve repo dosyalarindan cikar. Varsayim yapma.
```

Sonra:

```text
CLAUDE.md taslagini uygula. Kisa tut. Sadece repo icin gerekli komutlar, stil kurallari ve dikkat edilmesi gereken alanlar olsun.
```

Eğer proje AI-native quality guard istiyorsa:

```text
.claude/skills/express-quality-guard/SKILL.md ve .claude/hooks/quality-gate.sh tasarla. Hook, lint/test/typecheck komutlarini calistirsin. Kod degisikliklerinden sonra kalite gecmeden final verme.
```

## Cursor / Windsurf / IDE agent'lariyla baslama

IDE agent'larinda agent dosya agacini ve açık editor context'ini daha kolay görür. Bu avantaj ama aynı zamanda dikkat dagitabilir.

Iyi akış:

1. Ilgili dosyaları ac.
2. Agent'a "tüm projeyi değil, su dosyaları incele" de.
3. Plan işte.
4. Apply degisikliklerini küçük tut.
5. IDE diff view'da kontrol et.
6. Terminal testlerini sen veya agent çalıştır.

Başlangıç prompt'u:

```text
Acik dosyalari ve ilgili testleri incele. Mevcut pattern'i ozetle. Kod yazmadan once bu degisikligi en kucuk diff ile nasil yapacagini anlat.
```

## Yeni proje baslatma workflow'u

Sifirdan proje için agent'a önce urun değil iskelet kurdur:

```text
Yeni bir Express TypeScript API iskeleti kuracagiz. Once dosya yapisi, package script'leri, test stratejisi ve kalite komutlari icin plan ver. Kod yazma.
```

Plan netlesince:

```text
Plani uygula. Minimal iskelet kur:
- TypeScript
- Express
- test runner
- lint/typecheck script'leri
- health endpoint
- bir integration test

Gereksiz feature ekleme.
```

Yeni projede ilk gun olmasi gerekenler:

- `README.md`
- `AGENTS.md` veya `CLAUDE.md`
- `package.json` script'leri
- Test runner
- Lint/typecheck
- `.env.example`
- Basit health endpoint veya smoke test
- CI workflow

## Mevcut projeye girme workflow'u

Mevcut projede ilk iş kod yazmak değil, harita cikarmak:

```text
Bu repoda authentication akisini haritala. Ilgili dosyalari, middleware'leri, testleri ve riskleri listele. Kod yazma.
```

Sonra:

```text
Sadece password reset endpoint'indeki validation davranisini degistirecegiz. Ilgili dosyalari ve testleri bul. En kucuk degisiklik planini ver.
```

Mevcut projede dikkat:

- Var olan style korunur.
- Gereksiz refactor yapilmaz.
- Küçük diff tercih edilir.
- Test yoksa önce characterization test dusunulur.
- Agent'in degistirdigi her dosya gerekcelendirilir.

## Ilk context paketi

Agent'a iyi verilen context paketi:

```text
Hedef:
  ...

Kabul kriterleri:
  ...

Sinirlar:
  Sadece su dosyalar veya modul.
  Gereksiz refactor yok.

Dogru davranis:
  ...

Test:
  Su komutlari calismali.

Output:
  Degisen dosyalar ve calisan kontrollerle final ozet ver.
```

Bu format aractan bağımsız çalışır.

## Proje talimat dosyasi nasıl yazilir?

Iyi `AGENTS.md` / `CLAUDE.md`:

```markdown
# Project Instructions

## Commands

- Install: npm install
- Dev: npm run dev
- Lint: npm run lint
- Typecheck: npm run typecheck
- Test: npm test

## Conventions

- Existing route pattern'ini koru.
- Request validation icin src/lib/validation kullan.
- Error response formati src/lib/errors.ts ile ayni olmali.

## Before Final

- Ilgili testleri calistir.
- Lint/typecheck sonucunu bildir.
- Degisen dosyalari listele.
```

Kötü talimat dosyasi:

```markdown
Her zaman en iyi kodu yaz. Temiz ve guvenli olsun.
```

Bu fazla genel; agent'a iş yaptirmaz.

## Ilk görev nasıl verilir?

Ilk görev küçük olmali:

```text
Health endpoint'e response body olarak version alanini ekle. Mevcut pattern'e uy. Ilgili test varsa guncelle, yoksa minimal test ekle. Sonunda lint ve ilgili testi calistir.
```

Ilk görev için kötü hedef:

```text
Auth sistemini komple modernize et.
```

Önce agent'in repo ile nasıl çalıştığını, testlerin nasıl kostugunu ve diff kalitesini görmek gerekir.

## Agent ile çalışırken kontrol noktaları

Her ciddi iş için su noktalarda dur:

1. Analiz doğru mu?
2. Plan fazla genis mi?
3. Diff gereksiz dosya degistirdi mi?
4. Test davranışı kilitliyor mu?
5. Lint/typecheck gecti mi?
6. Final cevap kanıt iceriyor mu?

## Hangi aracı seçmeli?

| Arac tipi | Daha iyi olduğu yer |
| --- | --- |
| Codex | Repo içinde kod değişikliği, test/debug, uzun sureli coding agent workflow'u. |
| Claude Code | Terminal tabanli agent, Claude ekosistemi, hooks/skills/subagents ile kalite guard. |
| Cursor/Windsurf | IDE içinde hızlı iterasyon, açık dosya context'i, lokal edit deneyimi. |
| ChatGPT/Claude web | Mimari düşünme, alternatif çözüm, doküman taslağı, kod parçası analizi. |
| MCP server | Agent'i GitHub, DB, docs, Figma, internal API gibi kaynaklara standart bağlama. |

En iyi yaklasim genelde tek arac değil, workflow:

```text
Planlama: chat veya agent read-only analiz
Implementasyon: Codex/Claude Code/IDE agent
Kalite: test/lint/typecheck/hook/CI
Review: agent review + insan davranis review'u
```

## Kısa oz

Bir projeye agent ile başlarken:

- Ilk iş kod yazmak değil, repo haritasi cikarmak.
- Proje talimat dosyasi oluştur.
- Ilk görevi küçük tut.
- Context'i temiz ve sinirli ver.
- Her diff için test/lint/typecheck kanıtı işte.
- Claude tarafında skills/hooks, Codex tarafında AGENTS.md ve repo workflow'u ile kaliteyi sistemleştir.

