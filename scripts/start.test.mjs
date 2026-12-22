import assert from 'node:assert/strict';
import { chmodSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = resolve(ROOT, 'start.sh');
const COMPOSE = resolve(ROOT, 'compose.yml');

function makeSandbox() {
  const dir = mkdtempSync(join(tmpdir(), 'ag-start-test-'));
  const binDir = join(dir, 'bin');
  const scriptCopy = join(dir, 'start.sh');
  writeFileSync(scriptCopy, readFileSync(SCRIPT));
  chmodSync(scriptCopy, 0o755);
  writeFileSync(join(dir, 'compose.yml'), readFileSync(COMPOSE));
  return { dir, binDir, scriptCopy };
}

function makeFakeDocker(binDir) {
  spawnSync('mkdir', ['-p', binDir]);
  const dockerShim = join(binDir, 'docker');
  writeFileSync(
    dockerShim,
    '#!/usr/bin/env bash\nif [ "$1" = "info" ]; then exit 0; fi\nif [ "$1" = "compose" ] && [ "$2" = "version" ]; then exit 0; fi\nexit 0\n',
  );
  chmodSync(dockerShim, 0o755);
  const curlShim = join(binDir, 'curl');
  writeFileSync(curlShim, '#!/usr/bin/env bash\nexit 0\n');
  chmodSync(curlShim, 0o755);
}

test('start.sh passes bash -n syntax check', () => {
  const res = spawnSync('bash', ['-n', SCRIPT], { encoding: 'utf8' });
  assert.equal(res.status, 0, res.stderr);
});

test('unknown command fails cleanly', () => {
  const res = spawnSync('bash', [SCRIPT, 'bogus'], { encoding: 'utf8' });
  assert.notEqual(res.status, 0);
  assert.match(res.stderr, /Unknown command 'bogus'/);
});

test('stop/reset without .env.community.local fail cleanly', () => {
  const { dir, binDir, scriptCopy } = makeSandbox();
  try {
    makeFakeDocker(binDir);
    const env = { ...process.env, PATH: `${binDir}:${process.env.PATH}` };
    const stopRes = spawnSync('bash', [scriptCopy, 'stop'], { cwd: dir, env, encoding: 'utf8' });
    assert.notEqual(stopRes.status, 0);
    assert.match(stopRes.stderr, /Nothing to stop/);
    const resetRes = spawnSync('bash', [scriptCopy, 'reset'], { cwd: dir, env, encoding: 'utf8' });
    assert.notEqual(resetRes.status, 0);
    assert.match(resetRes.stderr, /Nothing to reset/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('first run generates 0600 secrets with canonical source URL and preserves them', () => {
  const { dir, binDir, scriptCopy } = makeSandbox();
  try {
    makeFakeDocker(binDir);
    const env = { ...process.env, PATH: `${binDir}:${process.env.PATH}`, COMMUNITY_PORT: '39124' };
    const first = spawnSync('bash', [scriptCopy, 'start'], { cwd: dir, env, encoding: 'utf8' });
    assert.equal(first.status, 0, first.stderr);
    const envFile = join(dir, '.env.community.local');
    assert.equal(statSync(envFile).mode & 0o777, 0o600);
    const body1 = readFileSync(envFile, 'utf8');
    assert.match(body1, /^DATABASE_PASSWORD=[0-9a-f]{48}$/m);
    assert.match(body1, /^JWT_SECRET=[0-9a-f]{48}$/m);
    assert.match(body1, /^COMMUNITY_SOURCE_URL=https:\/\/github\.com\/NexusClawHQ\/nexusclaw-agent-governance$/m);
    const second = spawnSync('bash', [scriptCopy, 'start'], { cwd: dir, env, encoding: 'utf8' });
    assert.equal(second.status, 0, second.stderr);
    assert.equal(readFileSync(envFile, 'utf8'), body1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('start.sh and compose.yml contain zero hardcoded secrets', () => {
  const scriptText = readFileSync(SCRIPT, 'utf8');
  const composeText = readFileSync(COMPOSE, 'utf8');
  assert.doesNotMatch(scriptText, /(?:DATABASE_PASSWORD|JWT_SECRET)=["']?[A-Za-z0-9]{12,}/);
  assert.doesNotMatch(composeText, /(?:DATABASE_PASSWORD|JWT_SECRET):\s*["']?[A-Za-z0-9]{12,}/);
});
