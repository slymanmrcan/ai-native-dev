#!/usr/bin/env node
/**
 * Context Budget Auditor
 *
 * Bir repodaki hangi klasörlerin/dosyaların agent context'ini şişirdiğini
 * (~4 karakter ≈ 1 token heuristiğiyle) raporlar ve eksik ignore kurallarını yakalar.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ALWAYS_SKIP_DIRS = new Set(['.git', 'node_modules']);
const GENERATED_OR_HEAVY_NAMES = new Set([
  'package-lock.json',
  'pnpm-lock.yaml',
  'yarn.lock',
  'dist',
  'build',
  '.astro',
  '.next',
  'coverage',
]);
const SENSITIVE_FILE_REGEX = /(^\.env($|\.(?!example$|sample$|template$))|\.(pem|key)$)/i;

function estimateTokens(bytes) {
  return Math.ceil(bytes / 4);
}

function readIgnoreEntries(rootDir) {
  const ignoreFiles = ['.gitignore', '.claudeignore', '.geminiignore', '.cursorignore'];
  const entries = new Set();
  const present = [];

  for (const name of ignoreFiles) {
    const full = path.join(rootDir, name);
    if (!fs.existsSync(full)) continue;
    present.push(name);
    for (const line of fs.readFileSync(full, 'utf8').split('\n')) {
      const trimmed = line.trim().replace(/\/+$/, '');
      if (trimmed && !trimmed.startsWith('#')) entries.add(trimmed);
    }
  }

  return { present, entries };
}

export function auditRepoContext(rootDir, options = {}) {
  const largeFileTokenThreshold = options.largeFileTokens ?? 8000;
  const { present: ignoreFiles, entries: ignoreEntries } = readIgnoreEntries(rootDir);

  const files = [];
  const dirTokens = new Map();
  const warnings = [];

  function walk(currentDir) {
    const dirents = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const entry of dirents) {
      if (ALWAYS_SKIP_DIRS.has(entry.name)) continue;

      const fullPath = path.join(currentDir, entry.name);
      const relPath = path.relative(rootDir, fullPath).replace(/\\/g, '/');

      if (entry.isDirectory()) {
        if (GENERATED_OR_HEAVY_NAMES.has(entry.name) && !ignoreEntries.has(entry.name)) {
          warnings.push({
            level: 'warn',
            path: relPath,
            message: `Build/generated klasörü (${entry.name}) ignore dosyalarında görünmüyor; context'i şişirebilir.`,
          });
        }
        if (GENERATED_OR_HEAVY_NAMES.has(entry.name)) continue;
        walk(fullPath);
        continue;
      }

      const stat = fs.statSync(fullPath);
      const tokens = estimateTokens(stat.size);
      const topDir = relPath.includes('/') ? relPath.split('/')[0] : '.';
      dirTokens.set(topDir, (dirTokens.get(topDir) || 0) + tokens);

      files.push({ path: relPath, bytes: stat.size, estimatedTokens: tokens });

      if (SENSITIVE_FILE_REGEX.test(entry.name)) {
        warnings.push({
          level: 'high',
          path: relPath,
          message: 'Hassas dosya tespit edildi; agent context ve ignore kurallarından hariç tut.',
        });
      }

      if (tokens >= largeFileTokenThreshold && !GENERATED_OR_HEAVY_NAMES.has(entry.name)) {
        warnings.push({
          level: 'warn',
          path: relPath,
          message: `Büyük dosya (~${tokens} token); tam dosya okutmak yerine bölüm/sembol hedefli okut.`,
        });
      }
    }
  }

  walk(rootDir);

  files.sort((a, b) => b.estimatedTokens - a.estimatedTokens);
  const totalEstimatedTokens = files.reduce((acc, f) => acc + f.estimatedTokens, 0);
  const byTopDir = [...dirTokens.entries()]
    .map(([dir, estimatedTokens]) => ({ dir, estimatedTokens }))
    .sort((a, b) => b.estimatedTokens - a.estimatedTokens);

  return {
    rootDir,
    ignoreFiles,
    fileCount: files.length,
    totalEstimatedTokens,
    topFiles: files.slice(0, 10),
    byTopDir,
    warnings,
  };
}

function main() {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const target = args.find((a) => !a.startsWith('--')) || process.cwd();
  const report = auditRepoContext(path.resolve(target));

  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  console.log(`Context Audit: ${report.rootDir}`);
  console.log(`Dosya sayısı: ${report.fileCount} | Toplam tahmini: ~${report.totalEstimatedTokens.toLocaleString('en-US')} token`);
  console.log(`Ignore dosyaları: ${report.ignoreFiles.join(', ') || 'yok'}\n`);

  console.log('En ağır 5 dosya:');
  for (const f of report.topFiles.slice(0, 5)) {
    console.log(`  ~${String(f.estimatedTokens).padStart(7)} tok  ${f.path}`);
  }

  if (report.warnings.length > 0) {
    console.log('\nUyarılar:');
    for (const w of report.warnings) {
      console.log(`  [${w.level.toUpperCase()}] ${w.path}: ${w.message}`);
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
