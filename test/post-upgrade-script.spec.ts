import { spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';

const SCRIPT = path.join(import.meta.dirname, '..', '.renovate', 'post-upgrade.sh');

let sandbox: string;
let calls: string;

function stub(name: string): void {
  const file = path.join(sandbox, 'bin', name);
  writeFileSync(
    file,
    `#!/bin/sh
echo "${name} $* [pnpm=\${MISE_IDIOMATIC_VERSION_FILE_ENABLE_TOOLS-}]" >> "${calls}"
`,
  );
  chmodSync(file, 0o755);
}

beforeEach(() => {
  sandbox = mkdtempSync(path.join(tmpdir(), 'post-upgrade-'));
  calls = path.join(sandbox, 'calls.log');
  mkdirSync(path.join(sandbox, 'bin'));
  mkdirSync(path.join(sandbox, 'repo', '.renovate'), { recursive: true });
  copyFileSync(SCRIPT, path.join(sandbox, 'repo', '.renovate', 'post-upgrade.sh'));
  for (const name of ['install-tool', 'mise']) stub(name);
});

afterEach(() => {
  rmSync(sandbox, { force: true, recursive: true });
});

describe('.renovate/post-upgrade.sh', () => {
  test('installs the toolchain with mise and syncs the skills', () => {
    const result = spawnSync('sh', [path.join(sandbox, 'repo', '.renovate', 'post-upgrade.sh')], {
      encoding: 'utf8',
      env: { PATH: `${path.join(sandbox, 'bin')}:${process.env.PATH}` },
    });

    expect(result.status).toBe(0);
    expect(readFileSync(calls, 'utf8').trim().split('\n')).toEqual([
      'install-tool mise latest [pnpm=]',
      'mise install [pnpm=pnpm]',
      'mise exec -- pnpm install --frozen-lockfile --ignore-scripts [pnpm=pnpm]',
      'mise exec -- pnpm run skills:sync --no-frozen-lockfile [pnpm=pnpm]',
    ]);
  });
});
