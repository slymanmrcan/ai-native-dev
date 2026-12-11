#!/usr/bin/env node
/**
 * PreToolUse Guard Hook (Claude Code / uyumlu agent runtime'ları)
 *
 * Stdin'den gelen tool çağrısı JSON'ını inceler:
 * - Hassas dosyalara (.env, *.pem, *.key, secrets/) erişimi engeller
 * - Yıkıcı veya secret sızdıran shell komutlarını bloklar
 *
 * Çıkış kodları:
 * - 0: İzin ver
 * - 2: Blokla (stderr agent'a geri bildirim olarak gider)
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SENSITIVE_PATH_PATTERNS = [
  /(^|\/)\.env($|\.(?!example$|sample$|template$).+)/i,
  /(^|\/)secrets(\/|$)/i,
  /\.(pem|key|p12|pfx|jks)$/i,
  /(^|\/)id_(rsa|ed25519|ecdsa)(\.pub)?$/i,
  /(^|\/)(credentials|service-account)\.json$/i,
];

const DANGEROUS_BASH_PATTERNS = [
  { pattern: /\brm\s+(-[a-zA-Z]*r[a-zA-Z]*f|-[a-zA-Z]*f[a-zA-Z]*r)\s+(\/|~|\.\.?(\/|\s|$)|\*)(\s|$)/, reason: 'Yıkıcı rm -rf hedefi tespit edildi' },
  { pattern: /\bgit\s+push\b[^\n]*(--force|-f)\b/, reason: 'git push --force engellendi' },
  { pattern: /\bgit\s+reset\s+--hard\b/, reason: 'git reset --hard engellendi' },
  { pattern: /\b(curl|wget)\b[^\n]*\|\s*(ba)?sh\b/, reason: 'Uzak script pipe çalıştırma engellendi' },
  { pattern: /\bchmod\s+777\b/, reason: 'chmod 777 izin genişletmesi engellendi' },
  { pattern: /\b(cat|head|tail|less|more|grep|awk|sed)\b[^\n]*\.env(\b|\.)(?!example|sample|template)/i, reason: 'Shell üzerinden .env okuma engellendi' },
  { pattern: /\b(printenv|env)\b(\s*\||\s*$)/, reason: 'Ortam değişkeni dump engellendi' },
];

const FILE_TOOLS = new Set(['Read', 'Edit', 'Write', 'MultiEdit', 'NotebookEdit']);
const SHELL_TOOLS = new Set(['Bash', 'Shell', 'Terminal']);

export function evaluateToolCall(payload) {
  const toolName = String(payload?.tool_name ?? '');
  const toolInput = payload?.tool_input ?? {};

  if (FILE_TOOLS.has(toolName)) {
    const candidatePaths = [
      toolInput.file_path,
      toolInput.path,
      toolInput.notebook_path,
    ].filter(Boolean);

    for (const rawPath of candidatePaths) {
      const normalized = String(rawPath).replace(/\\/g, '/');
      for (const regex of SENSITIVE_PATH_PATTERNS) {
        if (regex.test(normalized)) {
          return {
            allow: false,
            reason: `Hassas dosya koruması: "${path.basename(normalized)}" agent erişimine kapalı.`,
          };
        }
      }
    }
  }

  if (SHELL_TOOLS.has(toolName)) {
    const command = String(toolInput.command ?? '');
    for (const rule of DANGEROUS_BASH_PATTERNS) {
      if (rule.pattern.test(command)) {
        return {
          allow: false,
          reason: `Güvenlik kuralı: ${rule.reason}.`,
        };
      }
    }
  }

  return { allow: true, reason: 'ok' };
}

async function main() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) process.exit(0);

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    process.stderr.write('PreToolUse guard: geçersiz JSON payload, güvenli tarafta kalarak bloklandı.\n');
    process.exit(2);
  }

  const verdict = evaluateToolCall(payload);
  if (!verdict.allow) {
    process.stderr.write(`[pre-tool-guard] BLOCKED: ${verdict.reason}\n`);
    process.exit(2);
  }

  process.exit(0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
