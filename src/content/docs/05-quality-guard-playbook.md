---
title: "05 - Skills + Hooks Quality Guard Playbook"
description: "Express API için Claude Code skills ve hooks ile kalite kapısı kurma playbook'u."
---

Bu sayfa IDE görevi için uygulama planıdır. Gerçek testte verilen repo ve talimatlar neyse ona uy; buradaki amaç doğru mimariyi hızlı kurmak.

## Cevaplaman gereken problem

Görev muhtemelen sunu ölçmek ister: Claude Code'u sadece kod yazdırmak için mi kullanıyorsun, yoksa agent'in davranışını skill ve hook ile kontrol edebiliyor musun?

Kurman gereken sistem:

- Agent kalite kurallarini bilsin.
- Kod değişince otomatik kontrol çalışsın.
- Hata varsa agent'a geri bildirim donsun.
- Test/lint gecmeden "bitti" demesin.
- Kurgu repo içine alinabilsin ve baskasi tarafından okunabilsin.

## Mimari karar

Bu görevde en temiz ayrım:

| Parça | Sorumluluk |
| --- | --- |
| Skill | Agent'a Express API kalite politikasini öğretir. |
| Hook | Edit sonrasi veya stop öncesi kalite kontrolunu zorunlu çalıştırır. |
| Script | Lint/test/typecheck gibi deterministik komutlari gerçekten kosar. |
| README/not | Kullanıcıya nasıl çalıştığını anlatir. |

## Beklenen repo yapısı

Örnek:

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

## Uygulama sırası

1. `package.json` script'lerini oku: lint, test, typecheck var mi?
2. `.claude/skills/express-quality-guard/SKILL.md` ekle.
3. `.claude/hooks/quality-gate.sh` ekle.
4. `.claude/settings.json` içinde `PostToolUse` ve `Stop` hook'larini bağla.
5. Hook script'ini executable yap.
6. Bilerek basit bir değişiklik veya mevcut komutlarla kalite kapisini test et.
7. Son cevapta hangi komutlarin gectigini ve hangi dosyaları ekledigini soyle.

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

`PostToolUse` edit sonrasi hızlı geri bildirim verir. `Stop` kalite gecmeden agent'in bitirmesini engeller.

## 4. Daha iyi kalite script'i

Gerçek projede script package.json'a bakarak esnek olmali:

- `npm run lint --if-present`
- `npm run typecheck --if-present`
- `npm test -- --runInBand` veya projenin test komutu
- `npm audit` her zaman uygun olmayabilir; süre ve false positive nedeniyle dikkatli kullan.

## 5. Express API checklist

Kod değişikliğinde bakilacaklar:

- Route input validation var mi?
- Auth/authorization bozuldu mu?
- Error response formati tutarli mi?
- Async errors yakalaniyor mu?
- Status code doğru mu?
- Secret veya stack trace response'a siziyor mu?
- Test yeni davranışı kapsiyor mu?
- Backward compatibility bozulduysa açık mi?

## 6. Mulakatta anlatilacak mimari

Kısa ve güçlü açıklama:

> Skill ile agent'a Express API kalite politikasini öğretiyorum. Hook ile bu politikanin sadece iyi niyete kalmamasini sagliyorum; edit sonrasi ve agent durmadan önce lint/test deterministik çalışıyor. Hook fail ederse exit code 2 ile Claude'a geri bildirim donup duzeltmesini istiyorum. Bu sayede AI hizindan faydalanirken kalite kapisini otomatik ve tekrarlanabilir hale getiriyorum.

## 7. Siklikla yapilan hata

- Sadece prompt'a "testleri çalıştır" yazmak.
- Hook script'ini executable yapmamak.
- `CLAUDE_PROJECT_DIR` yerine relatif path'e guvenmek.
- Long-running testleri her edit sonrasi çalıştırıp agent'i kilitlemek.
- Secret iceren loglari aynen modele vermek.
- Tumuyle genel `bash -c "$input"` gibi tool yazmak.

## Bağlantılar

- [CI/CD & Git Entegrasyonu](./33-ci-cd-git-entegrasyonu/)
- [LLM Eval & Testing Pipeline](./29-llm-eval-testing/)
