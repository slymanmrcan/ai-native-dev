---
title: "25 - Local Terminal Araçları"
description: "Claude Code, Gemini CLI, OpenCode ve Aider gibi yerel terminal agent araçlarını kurulum, context, güvenlik ve workflow açısından karşılaştırır."
---

Local terminal agent araçlarında süreç senin makinen veya local dev container içinde çalışır. Repo dosyaları, shell komutları, test çıktıları ve git diff aynı oturumda görünür.

Bu sınıfı seçmenin ana sebebi şudur:

```text
repo yakında + geri bildirim hızlı + diff küçük + doğrulama lokal
```

## Araç haritası

| Araç | Kısa profil | Kimlik / model yaklaşımı | Güçlü olduğu yer | Dikkat |
| --- | --- | --- | --- | --- |
| Claude Code | Terminal-first coding agent | Claude hesabı, Anthropic Console veya ilgili auth akışı | MCP, hooks, subagents, repo analizi | Yetki ve hook davranışı iyi sınırlandırılmalı |
| Gemini CLI | Open-source terminal agent | Google hesabı, Gemini Code Assist kotası veya API key | ReAct loop, built-in tools, MCP, Google ekosistemi | Resmi kaynak dışı kurulumlardan kaçın |
| OpenCode | Çok provider'lı agent yüzeyi | Provider config, login, local model seçeneği | Model/provider karışımı, session esnekliği | Çok seçenek başta karar yorgunluğu yaratır |
| Aider | Git diff odaklı terminal pair-programmer | Provider API key, `.env`, `.aider.conf.yml` | Küçük ve review edilebilir patch üretmek | Repo dışı workflow veya agent orchestration için sınırlı kalabilir |

## Ne zaman iyi seçim?

- Lokal testleri çalıştırmadan karar vermek istemiyorsan.
- Shell çıktısı, migration, typecheck veya lint sonucu önemliyse.
- Küçük diff ve sık verify döngüsü istiyorsan.
- Repo kurallarını `AGENTS.md`, `CLAUDE.md`, `GEMINI.md` gibi dosyalara koyacaksan.
- Kendi makinen dışına secret veya private env taşımak istemiyorsan.

Şu durumlarda daha dikkatli ol:

- Agent'a geniş shell yetkisi veriyorsan.
- `.env`, private key, prod dump veya müşteri verisi repoda duruyorsa.
- Tek prompt ile çok büyük refactor istiyorsan.
- Test komutlarını bilmiyorsan.

## Claude Code

Claude Code terminalde repo ile doğrudan çalışan, MCP ve hook tarafı güçlü bir agent yüzeyidir. İyi tarafı, çalışma kurallarını proje içinde standardize etmeye uygun olmasıdır.

Claude Code için repo şekli genelde şöyle olur:

```text
repo/
  CLAUDE.md
  .claude/
    settings.json
    agents/
      code-reviewer.md
```

`CLAUDE.md` örneği:

```markdown
# Project Instructions

## Commands

- Typecheck: npm exec tsc --noEmit
- Test: npm test
- Build: npm run build

## Rules

- First inspect relevant files.
- Keep diffs small.
- Do not edit generated files.
- Report commands and results before final.
```

Hooks ile riskli aksiyonları yakalayabilirsin. Örneğin `PostToolUse` sonrası format/test çalıştırmak veya `PreToolUse` ile bazı shell komutlarını engellemek mümkün olur. Subagents ise review, test yazma veya güvenlik kontrolü gibi ayrı uzman rolleri için kullanılır.

## Gemini CLI

Gemini CLI terminalde ReAct loop ile çalışan agent deneyimidir: model düşünür, tool çağırır, sonucu gözlemler ve gerekirse devam eder. Google ekosisteminde Gemini API, Gemini Code Assist ve MCP ile birlikte düşünülür.

Repo şekli:

```text
repo/
  GEMINI.md
  .gemini/
    settings.json
  .geminiignore
```

`GEMINI.md` örneği:

```markdown
# Gemini Project Context

## Commands

- Build: npm run build
- Test: npm test -- --runInBand

## Rules

- Start read-only unless explicitly asked to edit.
- Respect .geminiignore.
- Prefer small patches and explain verification.
```

`.geminiignore` özellikle önemlidir:

```text
.env
.env.*
secrets/**
node_modules/**
dist/**
coverage/**
```

Gemini CLI kullanırken kurulum ve paket adlarında resmi kaynak dışına çıkmamak gerekir. Terminal agent araçları popülerleştikçe sahte paket ve sahte kurulum komutları da risk haline gelir.

## OpenCode

OpenCode'un ana farkı çok provider'lı düşünmesidir. Aynı projede farklı model/provider denemek, local model ile remote model arasında geçmek veya session bazlı çalışma yapmak isteyenler için esnek bir sınıftır.

İyi kullanım:

- Birincil provider ve fallback provider'ı netleştir.
- Proje config'inde default modeli sabitle.
- Her session için hedefi küçük tut.
- Model değiştiğinde davranış farkını not et.

Kötü kullanım:

- Aynı anda çok model açmak.
- Her task'ta provider değiştirmek.
- Config'i kişisel makinede bırakıp repo standardı oluşturmamak.

OpenCode gibi çok seçenekli araçlarda ilk hedef "en güçlü modeli bulmak" değil, tekrarlanabilir çalışma düzeni kurmak olmalı.

## Aider

Aider daha çok git diff merkezli düşünülür. Bu yüzden "şu dosyada küçük değişiklik yap, diff'i göreyim" tarzı görevlerde güçlüdür.

Tipik akış:

```text
git status
-> aider ile dosya/context seç
-> küçük değişiklik iste
-> diff review
-> test
-> commit
```

API key ve model ayarı `.env`, CLI argümanı veya `.aider.conf.yml` ile yönetilebilir. Aider kullanırken en iyi pratik, agent'a tüm repoyu değil ilgili dosya setini vermektir.

## MVP kurulum planı

1. Tek araç seç.
2. Tek repo ile başla.
3. Repo talimat dosyasını yaz.
4. Secret ve generated output için ignore dosyalarını temizle.
5. `build`, `test`, `typecheck` komutlarını netleştir.
6. İlk prompt'u read-only analiz olarak ver.
7. İlk edit'i küçük tut.
8. Sonuçta diff + test + risk raporu iste.

## Örnek local workflow

```text
Görev:
Checkout sırasında kupon indirimi yanlış hesaplanıyor.

Agent adımları:
1. Read-only analiz yap.
2. Pricing/discount dosyalarını ve testleri bul.
3. Root cause'u dosya/satır kanıtıyla yaz.
4. En küçük fix'i uygula.
5. Sadece ilgili testleri çalıştır.
6. Gerekirse tüm test suite'e geç.
7. Finalde değişen dosyaları ve komut sonuçlarını yaz.
```

Bu yapı modelden bağımsızdır. Claude, Gemini, OpenCode veya Aider fark etmeksizin iyi terminal çalışması aynı disipline dayanır.

## Sık yapılan hatalar

| Hata | Sonuç | Düzeltme |
| --- | --- | --- |
| İlk prompt'ta büyük refactor istemek | Kontrolsüz diff çıkar | Önce analiz, sonra küçük patch |
| Secret dosyalarını context'e açmak | Veri sızıntısı riski | Ignore + redaction + least privilege |
| Test komutu vermemek | Agent build etmeyebilir veya yanlış komut seçer | Repo talimat dosyasına komutları yaz |
| Çok provider denemek | Sonuçları kıyaslayamazsın | Önce tek modelle baseline kur |
| Diff review etmeden devam etmek | Hata üstüne hata biner | Her küçük değişiklikten sonra verify |

## Bağlantılar

- [Terminal Agent Araçları](./23-terminal-agent-araclari/)
- [Cloud-First Terminal Akışları](./26-cloud-first-terminal-araclari/)
- [Tool Rulesets ve Config Folderları](./20-tool-rulesets-config-folders/)
- [Context Hijyeni ve Maliyet](./19-context-hijyeni-maliyet/)
- [Gemini ve Gemma Ekosistemi](./21-gemini-gemma-ekosistemi/)
