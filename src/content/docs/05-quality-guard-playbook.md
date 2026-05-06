---
title: 05 - Skills + Hooks Quality Guard Playbook
description: Express API icin Claude Code skills ve hooks ile kalite kapisi kurma playbook'u.
---

Bu sayfa IDE gorevi icin uygulama planidir. Gercek testte verilen repo ve talimatlar neyse ona uy; buradaki amac dogru mimariyi hizli kurmak.

## Cevaplaman gereken problem

Gorev muhtemelen sunu olcmek ister: Claude Code'u sadece kod yazdirmak icin mi kullaniyorsun, yoksa agent'in davranisini skill ve hook ile kontrol edebiliyor musun?

Kurman gereken sistem:

- Agent kalite kurallarini bilsin.
- Kod degisince otomatik kontrol calissin.
- Hata varsa agent'a geri bildirim donsun.
- Test/lint gecmeden "bitti" demesin.
- Kurgu repo icine alinabilsin ve baskasi tarafindan okunabilsin.

## Mimari karar

Bu gorevde en temiz ayrim:

| Parca | Sorumluluk |
| --- | --- |
| Skill | Agent'a Express API kalite politikasini ogretir. |
| Hook | Edit sonrasi veya stop oncesi kalite kontrolunu zorunlu calistirir. |
| Script | Lint/test/typecheck gibi deterministik komutlari gercekten kosar. |
| README/not | Kullaniciya nasil calistigini anlatir. |

## Beklenen repo yapisi

Ornek:

```text
.claude/
  settings.json
  hooks/
    quality-gate.sh
  skills/
    express-quality-guard/
      SKILL.md
src/
package.json
```

## Uygulama sirasi

1. `package.json` script'lerini oku: lint, test, typecheck var mi?
2. `.claude/skills/express-quality-guard/SKILL.md` ekle.
3. `.claude/hooks/quality-gate.sh` ekle.
4. `.claude/settings.json` icinde `PostToolUse` ve `Stop` hook'larini bagla.
5. Hook script'ini executable yap.
6. Bilerek basit bir degisiklik veya mevcut komutlarla kalite kapisini test et.
7. Son cevapta hangi komutlarin gectigini ve hangi dosyalari ekledigini soyle.

## 1. Skill yaz

`.claude/skills/express-quality-guard/SKILL.md`:

```markdown
---
name: express-quality-guard
description: Use when editing Express API code to enforce lint, tests, route validation, error handling, and security checks before finalizing.
---

# Express Quality Guard

## Required Checks

1. Inspect changed API files.
2. Confirm request validation exists for new or changed inputs.
3. Confirm async errors are handled consistently.
4. Run lint.
5. Run tests.
6. Do not finish while blocking failures remain.

## Failure Handling

If a check fails, fix the smallest root cause and rerun the relevant check.
```

## 2. Hook script yaz

`.claude/hooks/quality-gate.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail

cd "${CLAUDE_PROJECT_DIR:-$(pwd)}"

failures=0

if npm run lint; then
  echo "lint passed"
else
  echo "lint failed" >&2
  failures=1
fi

if npm test; then
  echo "tests passed"
else
  echo "tests failed" >&2
  failures=1
fi

if [ "$failures" -ne 0 ]; then
  echo "Quality gate failed. Fix lint/test failures before finalizing." >&2
  exit 2
fi
```

Izin:

```bash
chmod +x .claude/hooks/quality-gate.sh
```

## 3. Hook ayari yap

`.claude/settings.json`:

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write|MultiEdit",
        "hooks": [
          {
            "type": "command",
            "command": "$CLAUDE_PROJECT_DIR/.claude/hooks/quality-gate.sh",
            "timeout": 120
          }
        ]
      }
    ],
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "$CLAUDE_PROJECT_DIR/.claude/hooks/quality-gate.sh",
            "timeout": 120
          }
        ]
      }
    ]
  }
}
```

`PostToolUse` edit sonrasi hizli geri bildirim verir. `Stop` kalite gecmeden agent'in bitirmesini engeller.

## 4. Daha iyi kalite script'i

Gercek projede script package.json'a bakarak esnek olmali:

- `npm run lint --if-present`
- `npm run typecheck --if-present`
- `npm test -- --runInBand` veya projenin test komutu
- `npm audit` her zaman uygun olmayabilir; sure ve false positive nedeniyle dikkatli kullan.

## 5. Express API checklist

Kod degisikliginde bakilacaklar:

- Route input validation var mi?
- Auth/authorization bozuldu mu?
- Error response formati tutarli mi?
- Async errors yakalaniyor mu?
- Status code dogru mu?
- Secret veya stack trace response'a siziyor mu?
- Test yeni davranisi kapsiyor mu?
- Backward compatibility bozulduysa acik mi?

## 6. Mulakatta anlatilacak mimari

Kisa ve guclu aciklama:

> Skill ile agent'a Express API kalite politikasini ogretiyorum. Hook ile bu politikanin sadece iyi niyete kalmamasini sagliyorum; edit sonrasi ve agent durmadan once lint/test deterministik calisiyor. Hook fail ederse exit code 2 ile Claude'a geri bildirim donup duzeltmesini istiyorum. Bu sayede AI hizindan faydalanirken kalite kapisini otomatik ve tekrarlanabilir hale getiriyorum.

## 7. Siklikla yapilan hata

- Sadece prompt'a "testleri calistir" yazmak.
- Hook script'ini executable yapmamak.
- `CLAUDE_PROJECT_DIR` yerine relatif path'e guvenmek.
- Long-running testleri her edit sonrasi calistirip agent'i kilitlemek.
- Secret iceren loglari aynen modele vermek.
- Tumuyle genel `bash -c "$input"` gibi tool yazmak.
