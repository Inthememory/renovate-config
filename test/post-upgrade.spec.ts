import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import {
  detectPackageManager,
  installCommand,
  main,
  tasks,
} from '../bin/post-upgrade-runner.mjs';

let repository: string;
const run = vi.fn();

function touch(relativePath: string, content = ''): void {
  const file = path.join(repository, relativePath);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, content);
}

beforeEach(() => {
  repository = mkdtempSync(path.join(tmpdir(), 'post-upgrade-'));
  run.mockReset();
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  rmSync(repository, { force: true, recursive: true });
  vi.restoreAllMocks();
});

describe('detectPackageManager', () => {
  test.each([
    ['pnpm-lock.yaml', 'pnpm'],
    ['yarn.lock', 'yarn'],
    ['bun.lock', 'bun'],
    ['bun.lockb', 'bun'],
    ['package-lock.json', 'npm'],
  ])('%s means %s', (lockfile, expected) => {
    touch(lockfile);
    expect(detectPackageManager(repository)).toBe(expected);
  });

  test('no lockfile means unknown', () => {
    expect(detectPackageManager(repository)).toBeUndefined();
  });
});

describe('installCommand', () => {
  test('never runs lifecycle scripts and never rewrites the lockfile', () => {
    touch('pnpm-lock.yaml');
    expect(installCommand('pnpm', repository)).toEqual([
      'pnpm',
      ['install', '--frozen-lockfile', '--ignore-scripts'],
    ]);
    expect(installCommand('npm', repository)).toEqual(['npm', ['ci', '--ignore-scripts']]);
    expect(installCommand('bun', repository)[1]).toContain('--frozen-lockfile');
  });

  test('yarn classic by default, berry when .yarnrc.yml or packageManager says so', () => {
    expect(installCommand('yarn', repository)[1]).toContain('--frozen-lockfile');
    touch('.yarnrc.yml');
    expect(installCommand('yarn', repository)[1]).toContain('--immutable');
  });

  test('yarn@1 in packageManager stays classic, yarn@4 is berry', () => {
    touch('package.json', JSON.stringify({ packageManager: 'yarn@1.22.22' }));
    expect(installCommand('yarn', repository)[1]).toContain('--frozen-lockfile');
    touch('package.json', JSON.stringify({ packageManager: 'yarn@4.5.0' }));
    expect(installCommand('yarn', repository)[1]).toContain('--immutable');
  });
});

describe('skills-npm-lock', () => {
  test('is a no-op without skills-npm-lock.json', () => {
    expect(main(['skills-npm-lock'], repository, run)).toBe(0);
    expect(run).not.toHaveBeenCalled();
  });

  test('installs with the lockfile package manager, then refreshes skills', () => {
    touch('skills-npm-lock.json', '{}');
    touch('package-lock.json');
    touch('node_modules/.bin/skills-npm');
    expect(main(['skills-npm-lock'], repository, run)).toBe(0);
    expect(run.mock.calls).toEqual([
      ['npm', ['ci', '--ignore-scripts'], repository],
      [path.join(repository, 'node_modules/.bin/skills-npm'), ['--force', '--yes'], repository],
    ]);
  });

  test('fails when no lockfile says how to install', () => {
    touch('skills-npm-lock.json', '{}');
    expect(main(['skills-npm-lock'], repository, run)).toBe(1);
    expect(run).not.toHaveBeenCalled();
  });

  test('fails when skills-npm is not installed after the install', () => {
    touch('skills-npm-lock.json', '{}');
    touch('pnpm-lock.yaml');
    expect(main(['skills-npm-lock'], repository, run)).toBe(1);
  });
});

describe('main', () => {
  test.each([[[]], [['unknown']], [['skills-npm-lock', 'extra']], [['constructor']]])(
    'rejects %j with exit code 2',
    (argv) => {
      expect(main(argv, repository, run)).toBe(2);
      expect(run).not.toHaveBeenCalled();
    },
  );

  test('lists the closed set of tasks', () => {
    expect(Object.keys(tasks)).toEqual(['skills-npm-lock']);
  });
});
