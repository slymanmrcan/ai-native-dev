---
title: "Güvenli Stdio MCP Server"
description: "Allowlist, shell:false, timeout ve secret redaction uygulayan sıfır bağımlılıklı çalışan JSON-RPC 2.0 MCP server tarifi."
---

MCP server yazarken en yaygın hata, modele `run_command(cmd: string)` gibi sınırsız bir shell kapısı açmaktır. Bu tasarım [Indirect Prompt Injection](/failure-modes/context-rot-loop-ve-injection/) anında tüm makineyi riske atar.

Doğru yaklaşım: **dar kapsamlı, sabit allowlist'li, çıktısı maskelenmiş** tool'lar sunmaktır.

## Çalışan Örnek

Dosya: `examples/cookbook/mcp-quality-server/server.mjs`

Harici SDK bağımlılığı olmadan saf Node.js üzerinde stdio JSON-RPC 2.0 (`initialize`, `tools/list`, `tools/call`) konuşur ve yalnızca iki güvenli tool açar:

| Tool | Ne yapar? | Güvenlik Sınırı |
| --- | --- | --- |
| `run_quality_check` | `lint`, `typecheck`, `test`, `build` komutlarından birini çalıştırır | Enum allowlist + `shell: false` + 60sn timeout + `dryRun` + secret redaction + 1500 char truncation |
| `inspect_diff_budget` | Verilen git diff'i anti-cheat ve kapsam bütçesine göre denetler | Salt okunur analiz, dosya sistemine yazma yok |

## Tasarım Kuralları

1. **Shell string birleştirme yok:** `spawnSync('npm', ALLOWLISTED_CHECKS[check], { shell: false })` kullanılır; kullanıcı/model girdisi asla shell'e geçmez.
2. **Dry-run desteği:** Agent veya CI önce `dryRun: true` ile hangi komutun çalışacağını doğrulayabilir.
3. **Sızıntı önleme:** `stdout` + `stderr` birleştirildikten sonra API key, Bearer token ve DB connection string desenleri `[REDACTED]` ile maskelenir.
4. **Yapısal hata:** Allowlist dışı girdi (ör. `check: "rm -rf /"`) `isError: true` ile net hata döner, process çökmez.

## Terminalden Canlı Smoke Test

Server'ı doğrudan stdio üzerinden JSON-RPC mesajlarıyla test edebilirsin:

```bash
printf '%s\n%s\n' \
  '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}' \
  '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"run_quality_check","arguments":{"check":"lint","dryRun":true}}}' \
  | node examples/cookbook/mcp-quality-server/server.mjs
```

Beklenen çıktı iki satır geçerli JSON-RPC yanıtıdır (`safe-quality-guard` server bilgisi ve `dryRun` komutu).

## MCP Client Config Örneği

Claude Code, Codex veya uyumlu bir MCP client config'inde:

```json
{
  "mcpServers": {
    "quality-guard": {
      "command": "node",
      "args": ["/absolute/path/to/examples/cookbook/mcp-quality-server/server.mjs"],
      "env": {
        "QUALITY_GUARD_CWD": "/absolute/path/to/target-repo"
      }
    }
  }
}
```
