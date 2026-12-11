#!/usr/bin/env node
/**
 * PR Anti-Cheat & Diff Budget Checker
 *
 * Agent PR'larında sık görülen sessiz bozulmaları deterministik yakalar:
 * 1. Reward hacking: @ts-ignore, @ts-nocheck, eslint-disable, test.skip / test.only ekleme
 * 2. Assertion silme: Test dosyalarında assert/expect satırlarının eksilmesi
 * 3. Blast radius creep: İzinli klasör dışına taşma veya dosya/satır bütçesini aşma
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CHEAT_PATTERNS = [
  { id: 'ts-ignore', regex: /@ts-(ignore|nocheck)\b/, label: '@ts-ignore / @ts-nocheck eklendi' },
  { id: 'eslint-disable', regex: /eslint-disable\b/, label: 'eslint-disable eklendi' },
  { id: 'test-skip', regex: /\b(it|test|describe)\.(skip|only)\s*\(/, label: 'Test .skip() veya .only() eklendi' },
  { id: 'coverage-ignore', regex: /(istanbul|c8|v8)\s+ignore\b/, label: 'Coverage ignore direktifi eklendi' },
];

const TEST_FILE_REGEX = /(\.test\.|\.spec\.|__tests__\/|\/tests?\/)/i;
const ASSERTION_REGEX = /\b(expect|assert)\s*[.(]/;

export function analyzeDiff(diffText, options = {}) {
  const maxFiles = options.maxFiles ?? 10;
  const maxChangedLines = options.maxChangedLines ?? 400;
  const allowPrefixes = options.allowPrefixes ?? [];

  const files = new Map();
  let currentFile = null;
  let totalAdded = 0;
  let totalRemoved = 0;
  const violations = [];

  for (const line of String(diffText).split('\n')) {
    if (line.startsWith('+++ b/')) {
      currentFile = line.slice(6).trim();
      if (!files.has(currentFile)) {
        files.set(currentFile, { added: 0, removed: 0, assertionsAdded: 0, assertionsRemoved: 0 });
      }
      continue;
    }

    if (!currentFile || line.startsWith('+++') || line.startsWith('---') || line.startsWith('@@')) {
      continue;
    }

    const stats = files.get(currentFile);

    if (line.startsWith('+')) {
      const content = line.slice(1);
      stats.added += 1;
      totalAdded += 1;

      if (TEST_FILE_REGEX.test(currentFile) && ASSERTION_REGEX.test(content)) {
        stats.assertionsAdded += 1;
      }

      for (const cheat of CHEAT_PATTERNS) {
        if (cheat.regex.test(content)) {
          violations.push({
            type: 'anti-cheat',
            rule: cheat.id,
            file: currentFile,
            message: `${cheat.label}: ${content.trim().slice(0, 80)}`,
          });
        }
      }
    } else if (line.startsWith('-')) {
      const content = line.slice(1);
      stats.removed += 1;
      totalRemoved += 1;

      if (TEST_FILE_REGEX.test(currentFile) && ASSERTION_REGEX.test(content)) {
        stats.assertionsRemoved += 1;
      }
    }
  }

  for (const [file, stats] of files.entries()) {
    if (allowPrefixes.length > 0 && !allowPrefixes.some((p) => file.startsWith(p))) {
      violations.push({
        type: 'blast-radius',
        rule: 'out-of-scope-file',
        file,
        message: `İzinli alan dışı değişiklik (${allowPrefixes.join(', ')}): ${file}`,
      });
    }

    if (stats.assertionsRemoved > stats.assertionsAdded) {
      violations.push({
        type: 'anti-cheat',
        rule: 'assertion-deleted',
        file,
        message: `Test dosyasında net assertion azalması (-${stats.assertionsRemoved} / +${stats.assertionsAdded})`,
      });
    }
  }

  const changedFiles = files.size;
  const changedLines = totalAdded + totalRemoved;

  if (changedFiles > maxFiles) {
    violations.push({
      type: 'budget',
      rule: 'max-files',
      file: '*',
      message: `Dosya bütçesi aşıldı: ${changedFiles} > ${maxFiles}`,
    });
  }

  if (changedLines > maxChangedLines) {
    violations.push({
      type: 'budget',
      rule: 'max-lines',
      file: '*',
      message: `Satır bütçesi aşıldı: ${changedLines} > ${maxChangedLines}`,
    });
  }

  return {
    ok: violations.length === 0,
    summary: {
      changedFiles,
      addedLines: totalAdded,
      removedLines: totalRemoved,
      changedLines,
    },
    violations,
  };
}

function parseArgs(argv) {
  const opts = { allowPrefixes: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--file') opts.file = argv[++i];
    else if (arg === '--max-files') opts.maxFiles = Number(argv[++i]);
    else if (arg === '--max-lines') opts.maxChangedLines = Number(argv[++i]);
    else if (arg === '--allow-prefix') opts.allowPrefixes.push(argv[++i]);
    else if (arg === '--base') opts.base = argv[++i];
    else if (arg === '--json') opts.json = true;
  }
  return opts;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  let diffText = '';

  if (opts.file) {
    diffText = fs.readFileSync(opts.file, 'utf8');
  } else {
    const gitArgs = opts.base ? ['diff', '--unified=0', `${opts.base}...HEAD`] : ['diff', '--unified=0'];
    diffText = execFileSync('git', gitArgs, { encoding: 'utf8' });
  }

  const report = analyzeDiff(diffText, opts);
  if (opts.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(
      `Diff Budget: ${report.summary.changedFiles} dosya, +${report.summary.addedLines}/-${report.summary.removedLines} satır`
    );
    if (report.ok) {
      console.log('PASS: Anti-cheat ve kapsam bütçesi temiz.');
    } else {
      for (const v of report.violations) {
        console.error(`FAIL [${v.rule}] (${v.file}): ${v.message}`);
      }
    }
  }

  process.exit(report.ok ? 0 : 1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
