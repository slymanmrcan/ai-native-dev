# Project Agent Instructions

Bu dosya agent'ların repo içinde nasıl çalışacağını belirler. Kısa, net ve güncel tut.

## Commands

- Install: `npm ci`
- Typecheck: `npm run typecheck --if-present`
- Test: `npm test --if-present`
- Build: `npm run build`
- Eval: `npm run eval --if-present`

## Workflow

1. Önce ilgili dosyaları oku.
2. Root cause veya planı kanıtla.
3. Küçük diff üret.
4. İlgili test/typecheck/build komutunu çalıştır.
5. Finalde değişen dosya, komut sonucu ve kalan riski yaz.

## Boundaries

- Generated output düzenleme: `dist/**`, `coverage/**`, `.next/**`
- Secret okuma/yazma: `.env`, `.env.*`, `secrets/**`
- Destructive komut yok: `rm -rf`, `git reset --hard`, `docker compose down -v`
- Public API response formatını değiştirmeden önce açıkça belirt.
- Migration veya data değişikliği varsa rollback planı yaz.

## Review Standard

Her agent diff'i şu açılardan kontrol edilmeli:

- Correctness.
- Backward compatibility.
- Missing tests.
- Security.
- Observability/logging.
- Cost veya latency etkisi.
