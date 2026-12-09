import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';

const SCRIPT = path.join(import.meta.dirname, '..', '.renovate', 'post-upgrade.sh');

let sandbox: string;
let repo: string;
let calls: string;

function recordedCalls(): Array<string> {
  try {
    return readFileSync(calls, 'utf8').trim().split('\n');
  } catch {
    return [];
  }
}

function run(
  upgrades: unknown,
  { env = {}, rawData }: { env?: Record<string, string>; rawData?: string } = {},
) {
  const dataFile = path.join(sandbox, 'upgrades.json');
  writeFileSync(dataFile, rawData ?? JSON.stringify(upgrades));

  return spawnSync('sh', [path.join(repo, '.renovate', 'post-upgrade.sh')], {
    encoding: 'utf8',
    env: {
      PATH: `${path.join(sandbox, 'bin')}:${process.env.PATH}`,
      RENOVATE_POST_UPGRADE_COMMAND_DATA_FILE: dataFile,
      ...env,
    },
  });
}

function stub(name: string): void {
  const file = path.join(sandbox, 'bin', name);
  writeFileSync(file, `#!/bin/sh\necho "${name} $*" >> "${calls}"\n`);
  chmodSync(file, 0o755);
}

beforeEach(() => {
  sandbox = mkdtempSync(path.join(tmpdir(), 'post-upgrade-'));
  repo = path.join(sandbox, 'repo');
  calls = path.join(sandbox, 'calls.log');
  mkdirSync(path.join(sandbox, 'bin'));
  mkdirSync(path.join(repo, '.renovate'), { recursive: true });
  copyFileSync(SCRIPT, path.join(repo, '.renovate', 'post-upgrade.sh'));
  writeFileSync(path.join(repo, '.tool-versions'), 'nodejs 26.14.0\n');
  writeFileSync(
    path.join(repo, 'package.json'),
    JSON.stringify({ packageManager: 'pnpm@12.26.0+sha512.abc' }, null, 2),
  );

  for (const name of ['install-tool', 'pnpm']) {
    stub(name);
  }
});

afterEach(() => {
  rmSync(sandbox, { force: true, recursive: true });
});

describe('.renovate/post-upgrade.sh', () => {
  test('is executable', () => {
    expect(statSync(SCRIPT).mode & 0o111).toBeGreaterThan(0);
  });

  test('fails when the data file variable is unset', () => {
    const result = run([], { env: { RENOVATE_POST_UPGRADE_COMMAND_DATA_FILE: '' } });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('RENOVATE_POST_UPGRADE_COMMAND_DATA_FILE is not set');
  });

  test('fails when the data file is missing', () => {
    const result = run([], {
      env: { RENOVATE_POST_UPGRADE_COMMAND_DATA_FILE: path.join(sandbox, 'nope.json') },
    });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('data file not found');
  });

  test('fails on invalid JSON', () => {
    const result = run(undefined, { rawData: '{not json' });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('invalid JSON');
    expect(recordedCalls()).toEqual([]);
  });

  test('fails when the JSON is not an upgrade array', () => {
    const result = run({ depName: 'skills' });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('invalid JSON');
  });

  test.each([
    [[]],
    [[{ depName: 'renovate' }]],
    [[{ depName: 'skills-extra' }, { depName: '@inthememory/agent-config-foo' }]],
  ])('exits 0 without work when no skills dependency is upgraded (%j)', (upgrades) => {
    const result = run(upgrades);

    expect(result.status).toBe(0);
    expect(recordedCalls()).toEqual([]);
  });

  test.each(['@inthememory/agent-config', 'skills'])(
    'installs exact tools then syncs the skills when %s is upgraded',
    (depName) => {
      const result = run([{ depName: 'renovate' }, { depName }]);

      expect(result.stderr).toBe('');
      expect(result.status).toBe(0);
      expect(recordedCalls()).toEqual([
        'install-tool node 26.14.0',
        'install-tool pnpm 12.26.0',
        'pnpm install --frozen-lockfile --ignore-scripts',
        'pnpm run skills:sync',
      ]);
    },
  );

  test('fails without an exact nodejs version in .tool-versions', () => {
    writeFileSync(path.join(repo, '.tool-versions'), 'nodejs lts\n');

    const result = run([{ depName: 'skills' }]);

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('nodejs version');
    expect(recordedCalls()).toEqual([]);
  });

  test('fails without an exact pnpm version in packageManager', () => {
    writeFileSync(
      path.join(repo, 'package.json'),
      JSON.stringify({ packageManager: 'pnpm@^12' }),
    );

    const result = run([{ depName: 'skills' }]);

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('pnpm version');
    expect(recordedCalls()).toEqual([]);
  });
});
