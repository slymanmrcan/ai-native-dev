import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { syncHarness } from './cli.mjs';

test('harness-sync generates all tool configs and detects manual drift in --check mode', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-sync-test-'));
  const harnessDir = path.join(dir, '.agent-harness', 'rules');
  fs.mkdirSync(harnessDir, { recursive: true });

  fs.writeFileSync(
    path.join(dir, '.agent-harness', 'harness.json'),
    JSON.stringify({
      project: 'demo-svc',
      summary: 'Demo service.',
      commands: { test: 'npm test' },
      guardrails: ['Keep diffs small.'],
      protectedPaths: ['.env*'],
      hooks: { preToolUse: 'node guard.mjs' },
    })
  );
  fs.writeFileSync(
    path.join(harnessDir, 'api.md'),
    '---\ndescription: "API rules"\nglobs: "src/**"\n---\n\nValidate inputs.\n'
  );

  // Initial sync writes 6 files (AGENTS.md, CLAUDE.md, .claude/settings.json, .cursor/rules/api.mdc, GEMINI.md, .geminiignore)
  const first = syncHarness(dir, { check: false });
  assert.equal(first.ok, true);
  assert.equal(first.checkedCount, 6);
  assert.equal(first.written.length, 6);

  // Clean check passes
  const cleanCheck = syncHarness(dir, { check: true });
  assert.equal(cleanCheck.ok, true);
  assert.deepEqual(cleanCheck.drifted, []);

  // Manual edit introduces drift
  fs.appendFileSync(path.join(dir, 'CLAUDE.md'), '\n# Rogue manual edit\n');
  const driftCheck = syncHarness(dir, { check: true });
  assert.equal(driftCheck.ok, false);
  assert.deepEqual(driftCheck.drifted, ['CLAUDE.md']);

  // Re-sync heals drift
  const healed = syncHarness(dir, { check: false });
  assert.deepEqual(healed.written, ['CLAUDE.md']);
  assert.equal(syncHarness(dir, { check: true }).ok, true);

  fs.rmSync(dir, { recursive: true, force: true });
});
