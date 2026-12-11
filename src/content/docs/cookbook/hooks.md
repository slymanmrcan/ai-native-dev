---
title: "PreToolUse Guard & Loop-Safe Stop Hook"
description: "Hassas dosya/komut engelleme ve sonsuz döngüye girmeyen deterministik kalite kapısı hook tarifleri."
---

İyi bir hook sistemi iki zıt riski aynı anda dengeler: **fazla gevşek olursa** agent `.env` okur veya testsiz bitirir; **fazla katı olursa** çözülemeyen hatada sonsuz döngüye girer.

Bu sayfadaki her iki script repo içinde testli ve doğrudan çalıştırılabilir haldedir.

---

## Tarif 1: `PreToolUse` Güvenlik Kapısı

Dosya: `examples/cookbook/hooks/pre-tool-guard.mjs`

Stdin'den gelen Claude Code `PreToolUse` JSON payload'ını okur:
- `Read`, `Edit`, `Write`, `MultiEdit` çağrılarında `.env` (`.env.example` hariç), `secrets/`, `*.pem`, `*.key`, `id_rsa`, `credentials.json` yollarını `exit 2` ile bloklar.
- `Bash` çağrılarında `rm -rf /`, `git push --force`, `git reset --hard`, `curl ... | sh`, `chmod 777`, `cat .env` ve `printenv` desenlerini bloklar.

### Lokalden hemen test et

```bash
# Bloklamalı (exit 2)
echo '{"tool_name":"Read","tool_input":{"file_path":".env.production"}}' \
  | node examples/cookbook/hooks/pre-tool-guard.mjs

# İzin vermeli (exit 0)
echo '{"tool_name":"Read","tool_input":{"file_path":".env.example"}}' \
  | node examples/cookbook/hooks/pre-tool-guard.mjs
```

---

## Tarif 2: Circuit-Breaker'lı `Stop` Kalite Kapısı

Dosya: `examples/cookbook/hooks/stop-quality-gate.mjs`

Agent durmadan önce `lint`, `typecheck`, `test` komutlarını `shell: false` ve 60sn timeout ile çalıştırır. Klasik naive hook'lardan üç kritik farkı vardır:

1. **Circuit breaker:** Oturum (`session_id`) bazında en fazla `STOP_GATE_MAX_RETRIES` (varsayılan `3`) kez `exit 2` ile geri çevirir. 3 denemede çözülemeyen hatada sonsuz döngüyü kırar ve insana devreder.
2. **Secret redaction:** Komut çıktısında yanlışlıkla basılan `sk-...`, `ghp_...`, `AKIA...`, `Bearer ...` veya `postgres://...` bağlantı dizelerini `[REDACTED]` ile maskeler.
3. **Output truncation:** 1200 karakterin üzerindeki log'ları keser; tek bir test hatası yüzünden context penceresinin dolmasını engeller.

---

## `.claude/settings.json` Bağlantısı

Bu iki hook'u projenin `.claude/settings.json` dosyasına şöyle bağlayabilirsin (ayrıca [harness-sync](/harness/cli-ve-ci/) bunu otomatik üretir):

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Read|Edit|Write|MultiEdit|Bash",
        "hooks": [
          {
            "type": "command",
            "command": "node \"$CLAUDE_PROJECT_DIR/examples/cookbook/hooks/pre-tool-guard.mjs\"",
            "timeout": 30
          }
        ]
      }
    ],
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "node \"$CLAUDE_PROJECT_DIR/examples/cookbook/hooks/stop-quality-gate.mjs\"",
            "timeout": 120
          }
        ]
      }
    ]
  }
}
```

## Doğrulama

```bash
node --test examples/cookbook/cookbook.test.mjs
```
