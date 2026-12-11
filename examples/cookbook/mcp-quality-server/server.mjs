#!/usr/bin/env node
/**
 * Safe Quality Guard MCP Server (Zero-Dependency Stdio JSON-RPC 2.0)
 *
 * Amaç: Modele sınırsız shell vermek yerine, dar izinli iki deterministik tool sunar:
 * 1. `run_quality_check`: Sadece allowlist'teki npm script'lerini (lint/typecheck/test/build)
 *    shell:false + timeout + çıktı kısaltma + secret redaction ile çalıştırır.
 * 2. `inspect_diff_budget`: Verilen unified diff'i anti-cheat ve kapsam bütçesine göre tarar.
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import { redactAndTruncate } from '../hooks/stop-quality-gate.mjs';
import { analyzeDiff } from '../scripts/diff-budget-check.mjs';

const ALLOWLISTED_CHECKS = {
  lint: ['run', 'lint', '--if-present'],
  typecheck: ['run', 'typecheck', '--if-present'],
  test: ['test', '--if-present'],
  build: ['run', 'build', '--if-present'],
};

const TOOLS = [
  {
    name: 'run_quality_check',
    description:
      'Allowlist icindeki kalite komutlarindan birini (lint, typecheck, test, build) timeout ve secret masking ile calistirir.',
    inputSchema: {
      type: 'object',
      properties: {
        check: {
          type: 'string',
          enum: Object.keys(ALLOWLISTED_CHECKS),
          description: 'Calistirilacak kontrol adi',
        },
        dryRun: {
          type: 'boolean',
          default: false,
          description: 'True ise komutu calistirmadan sadece ne yapacagini doner',
        },
      },
      required: ['check'],
      additionalProperties: false,
    },
  },
  {
    name: 'inspect_diff_budget',
    description:
      'Unified git diff metnini anti-cheat (@ts-ignore, test.skip, assertion silme) ve dosya/satir butcesi acisindan denetler.',
    inputSchema: {
      type: 'object',
      properties: {
        diff: { type: 'string', description: 'Unified git diff icerigi' },
        maxFiles: { type: 'number', default: 10 },
        maxChangedLines: { type: 'number', default: 400 },
        allowPrefixes: {
          type: 'array',
          items: { type: 'string' },
        },
      },
      required: ['diff'],
      additionalProperties: false,
    },
  },
];

export function handleToolCall(name, args = {}, options = {}) {
  if (name === 'run_quality_check') {
    const check = args?.check;
    if (!Object.hasOwn(ALLOWLISTED_CHECKS, check)) {
      return {
        isError: true,
        content: [
          {
            type: 'text',
            text: `Gecersiz kontrol: "${String(check)}". Izinli liste: ${Object.keys(ALLOWLISTED_CHECKS).join(', ')}`,
          },
        ],
      };
    }

    const npmArgs = ALLOWLISTED_CHECKS[check];
    if (args?.dryRun) {
      return {
        isError: false,
        content: [
          {
            type: 'text',
            text: JSON.stringify({ dryRun: true, command: `npm ${npmArgs.join(' ')}` }),
          },
        ],
      };
    }

    const cwd = options.cwd || process.env.QUALITY_GUARD_CWD || process.cwd();
    const res = spawnSync('npm', npmArgs, {
      cwd,
      encoding: 'utf8',
      timeout: options.timeoutMs ?? 60_000,
      shell: false,
    });

    const combined = [res.stdout, res.stderr, res.error?.message].filter(Boolean).join('\n');
    const payload = {
      check,
      ok: !res.error && res.status === 0,
      exitCode: res.status ?? 1,
      output: redactAndTruncate(combined, 1500),
    };

    return {
      isError: !payload.ok,
      content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
    };
  }

  if (name === 'inspect_diff_budget') {
    if (typeof args?.diff !== 'string') {
      return {
        isError: true,
        content: [{ type: 'text', text: 'diff alani string olmali.' }],
      };
    }
    const report = analyzeDiff(args.diff, {
      maxFiles: args.maxFiles,
      maxChangedLines: args.maxChangedLines,
      allowPrefixes: args.allowPrefixes,
    });
    return {
      isError: !report.ok,
      content: [{ type: 'text', text: JSON.stringify(report, null, 2) }],
    };
  }

  return {
    isError: true,
    content: [{ type: 'text', text: `Bilinmeyen tool: ${name}` }],
  };
}

export function handleJsonRpc(message, options = {}) {
  const { id, method, params } = message || {};

  if (method === 'notifications/initialized') {
    return null;
  }

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'safe-quality-guard', version: '1.0.0' },
      },
    };
  }

  if (method === 'tools/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: { tools: TOOLS },
    };
  }

  if (method === 'tools/call') {
    const result = handleToolCall(params?.name, params?.arguments, options);
    return { jsonrpc: '2.0', id, result };
  }

  return {
    jsonrpc: '2.0',
    id: id ?? null,
    error: { code: -32601, message: `Method not found: ${String(method)}` },
  };
}

function startStdioServer() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let msg;
    try {
      msg = JSON.parse(trimmed);
    } catch {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } })}\n`
      );
      return;
    }

    const response = handleJsonRpc(msg);
    if (response) {
      process.stdout.write(`${JSON.stringify(response)}\n`);
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  startStdioServer();
}
