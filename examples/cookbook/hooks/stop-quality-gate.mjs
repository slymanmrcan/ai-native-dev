#!/usr/bin/env node
/**
 * Loop-Safe Stop Quality Gate Hook
 *
 * Agent "bitti" demeden önce deterministik kontrolleri (lint/typecheck/test) çalıştırır.
 * Sonsuz döngü (Hook Infinite Loop) patlamasını önlemek için:
 * - Oturum bazlı retry sayacı tutar (varsayılan max 3 deneme)
 * - Her komut için timeout uygular
 * - Çıktıyı kısaltır ve secret desenlerini maskeler
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SECRET_PATTERNS = [
  /\bsk-[A-Za-z0-9_-]{16,}\b/g,
  /\bghp_[A-Za-z0-9]{20,}\b/g,
  /\bAKIA[0-9A-Z]{16}\b/g,
  /\bBearer\s+[A-Za-z0-9._-]{16,}\b/gi,
  /(postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis):\/\/[^\s'"]+/gi,
];

export function redactAndTruncate(text, maxChars = 1200) {
  let cleaned = String(text ?? '');
  for (const regex of SECRET_PATTERNS) {
    cleaned = cleaned.replace(regex, '[REDACTED]');
  }
  if (cleaned.length <= maxChars) return cleaned;
  return `${cleaned.slice(0, maxChars)}\n... [truncated ${cleaned.length - maxChars} chars]`;
}

function getRetryFile(sessionId, stateDir) {
  const safeId = String(sessionId || 'default').replace(/[^a-zA-Z0-9_-]/g, '_');
  return path.join(stateDir, `stop-gate-${safeId}.json`);
}

function readRetries(filePath) {
  try {
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return Number(data.retries || 0);
  } catch {
    return 0;
  }
}

function writeRetries(filePath, retries) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify({ retries, updatedAt: new Date().toISOString() }));
}

export function runStopGate(payload, options = {}) {
  const cwd = options.cwd || payload?.cwd || process.cwd();
  const maxRetries = options.maxRetries ?? Number(process.env.STOP_GATE_MAX_RETRIES || 3);
  const timeoutMs = options.timeoutMs ?? 60_000;
  const stateDir = options.stateDir || path.join(os.tmpdir(), 'ai-native-stop-gate');
  const checks = options.checks || [
    { name: 'lint', cmd: 'npm', args: ['run', 'lint', '--if-present'] },
    { name: 'typecheck', cmd: 'npm', args: ['run', 'typecheck', '--if-present'] },
    { name: 'test', cmd: 'npm', args: ['test', '--if-present'] },
  ];

  const retryFile = getRetryFile(payload?.session_id, stateDir);
  const previousRetries = readRetries(retryFile);

  if (payload?.stop_hook_active && previousRetries >= maxRetries) {
    return {
      allowStop: true,
      exitCode: 0,
      circuitBroken: true,
      retries: previousRetries,
      message: `[stop-quality-gate] Circuit breaker devreye girdi (${previousRetries}/${maxRetries} deneme). Sonsuz döngüyü önlemek için durduruluyor; kalan hataları insan incelemeli.`,
    };
  }

  const failures = [];
  for (const check of checks) {
    const res = spawnSync(check.cmd, check.args, {
      cwd,
      encoding: 'utf8',
      timeout: timeoutMs,
      shell: false,
    });

    if (res.error || res.status !== 0) {
      const combined = [res.stdout, res.stderr, res.error?.message].filter(Boolean).join('\n');
      failures.push({
        name: check.name,
        status: res.status ?? 1,
        output: redactAndTruncate(combined),
      });
    }
  }

  if (failures.length === 0) {
    if (fs.existsSync(retryFile)) fs.rmSync(retryFile, { force: true });
    return {
      allowStop: true,
      exitCode: 0,
      circuitBroken: false,
      retries: 0,
      message: '[stop-quality-gate] Tüm kalite kontrolleri geçti.',
    };
  }

  const nextRetries = previousRetries + 1;
  writeRetries(retryFile, nextRetries);

  const summary = failures
    .map((f) => `- ${f.name} (exit ${f.status}):\n${f.output}`)
    .join('\n\n');

  return {
    allowStop: false,
    exitCode: 2,
    circuitBroken: false,
    retries: nextRetries,
    failures,
    message: `[stop-quality-gate] Kalite kapısı başarısız (deneme ${nextRetries}/${maxRetries}). Aşağıdaki hataları düzeltmeden bitirme:\n\n${summary}`,
  };
}

async function main() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  const payload = raw ? JSON.parse(raw) : {};

  const result = runStopGate(payload);
  if (result.exitCode !== 0) {
    process.stderr.write(`${result.message}\n`);
    process.exit(result.exitCode);
  }
  if (result.circuitBroken) {
    process.stderr.write(`${result.message}\n`);
  }
  process.exit(0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
