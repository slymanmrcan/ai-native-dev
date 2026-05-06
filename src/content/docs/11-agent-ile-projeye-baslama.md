---
title: 11 - Agent ile Projeye Baslama
description: Codex, Claude Code ve diger AI coding agent'lariyla yeni veya mevcut bir projeye baslama workflow'u.
---

Bu sayfa "AI agent'i actim, projeye nasil girerim?" sorusunun pratik cevabi. Arac Codex, Claude Code, Cursor, Windsurf veya baska bir agent olabilir; temel muhendislik akisi ayni kalir.

## Temel prensip

Agent'a ilk mesajda kod yazdirmaya calisma. Once projeyi tanit, kurallari netlestir, mevcut pattern'i okuttur, sonra kucuk bir hedef ver.

Kotu baslangic:

```text
Bu projeyi yap.
```

Iyi baslangic:

```text
Bu repoyu read-only incele. Framework'u, klasor yapisini, test komutlarini, lint/typecheck durumunu ve ana domain modellerini ozetle. Kod yazma. Sonra ilk degisiklik icin plan onerecegim.
```

## Sifir proje vs mevcut proje

| Durum | Oncelik |
| --- | --- |
| Sifir proje | Stack, dosya yapisi, kalite komutlari ve coding conventions bastan kurulur. |
| Mevcut proje | Var olan pattern'i bozmayacak sekilde analiz, kucuk diff ve test odakli ilerlenir. |

Sifir projede agent'a daha cok mimari kurdurursun. Mevcut projede agent'a daha cok mevcut yapıya uyum saglatirsin.

## Codex ile projeye baslama

Codex tarafinda iyi workflow:

1. Repoyu tarat.
2. `AGENTS.md` veya proje talimatlarini olustur.
3. Build/test/lint komutlarini netlestir.
4. Ilk gorevi dar kapsamli ver.
5. Degisiklikten sonra test calistir.
6. Final cevapta dosya ve test kaniti iste.

Baslangic prompt'u:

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

Sonra proje kurali yazdir:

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

Claude Code tarafinda benzer akış var ama Claude ekosistemindeki dosyalar farkli:

- `CLAUDE.md`: Proje talimatlari.
- `.claude/skills/`: Ozel skill'ler.
- `.claude/hooks/`: Hook script'leri.
- `.claude/settings.json`: Hook ve bazi davranis ayarlari.
- `.claude/agents/`: Subagent tanimlari.

Baslangic prompt'u:

```text
Bu repoyu incele ve CLAUDE.md icin dogrulanmis proje talimatlari taslagi hazirla. Kod yazma. Build/test/lint komutlarini package.json ve repo dosyalarindan cikar. Varsayim yapma.
```

Sonra:

```text
CLAUDE.md taslagini uygula. Kisa tut. Sadece repo icin gerekli komutlar, stil kurallari ve dikkat edilmesi gereken alanlar olsun.
```

Eger proje AI-native quality guard istiyorsa:

```text
.claude/skills/express-quality-guard/SKILL.md ve .claude/hooks/quality-gate.sh tasarla. Hook, lint/test/typecheck komutlarini calistirsin. Kod degisikliklerinden sonra kalite gecmeden final verme.
```

## Cursor / Windsurf / IDE agent'lariyla baslama

IDE agent'larinda agent dosya agacini ve acik editor context'ini daha kolay gorur. Bu avantaj ama ayni zamanda dikkat dagitabilir.

Iyi akış:

1. Ilgili dosyalari ac.
2. Agent'a "tum projeyi degil, su dosyalari incele" de.
3. Plan iste.
4. Apply degisikliklerini kucuk tut.
5. IDE diff view'da kontrol et.
6. Terminal testlerini sen veya agent calistir.

Baslangic prompt'u:

```text
Acik dosyalari ve ilgili testleri incele. Mevcut pattern'i ozetle. Kod yazmadan once bu degisikligi en kucuk diff ile nasil yapacagini anlat.
```

## Yeni proje baslatma workflow'u

Sifirdan proje icin agent'a once urun degil iskelet kurdur:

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

Mevcut projede ilk is kod yazmak degil, harita cikarmak:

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
- Kucuk diff tercih edilir.
- Test yoksa once characterization test dusunulur.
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

Bu format aractan bagimsiz calisir.

## Proje talimat dosyasi nasil yazilir?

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

Kotu talimat dosyasi:

```markdown
Her zaman en iyi kodu yaz. Temiz ve guvenli olsun.
```

Bu fazla genel; agent'a is yaptirmaz.

## Ilk gorev nasil verilir?

Ilk gorev kucuk olmali:

```text
Health endpoint'e response body olarak version alanini ekle. Mevcut pattern'e uy. Ilgili test varsa guncelle, yoksa minimal test ekle. Sonunda lint ve ilgili testi calistir.
```

Ilk gorev icin kotu hedef:

```text
Auth sistemini komple modernize et.
```

Once agent'in repo ile nasil calistigini, testlerin nasil kostugunu ve diff kalitesini gormek gerekir.

## Agent ile calisirken kontrol noktaları

Her ciddi is icin su noktalarda dur:

1. Analiz dogru mu?
2. Plan fazla genis mi?
3. Diff gereksiz dosya degistirdi mi?
4. Test davranisi kilitliyor mu?
5. Lint/typecheck gecti mi?
6. Final cevap kanit iceriyor mu?

## Hangi araci secmeli?

| Arac tipi | Daha iyi oldugu yer |
| --- | --- |
| Codex | Repo icinde kod degisikligi, test/debug, uzun sureli coding agent workflow'u. |
| Claude Code | Terminal tabanli agent, Claude ekosistemi, hooks/skills/subagents ile kalite guard. |
| Cursor/Windsurf | IDE icinde hizli iterasyon, acik dosya context'i, lokal edit deneyimi. |
| ChatGPT/Claude web | Mimari dusunme, alternatif cozum, dokuman taslagi, kod parcasi analizi. |
| MCP server | Agent'i GitHub, DB, docs, Figma, internal API gibi kaynaklara standart baglama. |

En iyi yaklasim genelde tek arac degil, workflow:

```text
Planlama: chat veya agent read-only analiz
Implementasyon: Codex/Claude Code/IDE agent
Kalite: test/lint/typecheck/hook/CI
Review: agent review + insan davranis review'u
```

## Kisa oz

Bir projeye agent ile baslarken:

- Ilk is kod yazmak degil, repo haritasi cikarmak.
- Proje talimat dosyasi olustur.
- Ilk gorevi kucuk tut.
- Context'i temiz ve sinirli ver.
- Her diff icin test/lint/typecheck kaniti iste.
- Claude tarafinda skills/hooks, Codex tarafinda AGENTS.md ve repo workflow'u ile kaliteyi sistemlestir.

