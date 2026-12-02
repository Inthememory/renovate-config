// @ts-check
// Logic of the shared Renovate post-upgrade runner (entry point: post-upgrade.mjs).
//
// Renovate never installs dependencies, so a task that needs them installs them first, using the package
// manager its lockfile names. Keep this free of dependencies: the renovate-config checkout the Renovate worker
// mounts has no `node_modules`.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

/** @typedef {'bun' | 'npm' | 'pnpm' | 'yarn'} PackageManager */
/** @typedef {(command: string, args: ReadonlyArray<string>, cwd: string) => void} Run */

const SKILLS_LOCK = 'skills-npm-lock.json';
const YARN_CLASSIC = /^yarn@1\./;
const YARN_PACKAGE_MANAGER = /^yarn@/;

/** Lockfile name to the package manager that writes it, in detection order. */
const LOCKFILES = /** @type {ReadonlyArray<readonly [string, PackageManager]>} */ ([
  ['pnpm-lock.yaml', 'pnpm'],
  ['yarn.lock', 'yarn'],
  ['bun.lock', 'bun'],
  ['bun.lockb', 'bun'],
  ['package-lock.json', 'npm'],
]);

/**
 * @param {string} message
 */
const info = (message) => process.stdout.write(`${message}\n`);

/**
 * @param {string} message
 */
const fail = (message) => process.stderr.write(`${message}\n`);

/**
 * @param {string} cwd
 * @returns {PackageManager | undefined} the package manager the repository's lockfile names
 */
export function detectPackageManager(cwd) {
  return LOCKFILES.find(([lockfile]) => existsSync(path.join(cwd, lockfile)))?.[1];
}

/**
 * Frozen-lockfile, no-lifecycle-script install: an update must not run the dependencies' scripts.
 *
 * @param {PackageManager} packageManager
 * @param {string} cwd
 * @returns {readonly [string, ReadonlyArray<string>]} the command and its arguments
 */
export function installCommand(packageManager, cwd) {
  if (packageManager === 'bun') {
    return ['bun', ['install', '--frozen-lockfile', '--ignore-scripts']];
  }
  if (packageManager === 'npm') {
    return ['npm', ['ci', '--ignore-scripts']];
  }
  if (packageManager === 'pnpm') {
    return ['pnpm', ['install', '--frozen-lockfile', '--ignore-scripts']];
  }
  return ['yarn', isYarnBerry(cwd) ? ['install', '--immutable', '--mode=skip-build'] : ['install', '--frozen-lockfile', '--ignore-scripts']];
}

/**
 * @param {string} cwd
 * @param {Run} run
 */
export function installDependencies(cwd, run) {
  const packageManager = detectPackageManager(cwd);
  if (packageManager === undefined) {
    throw new Error(
      `No lockfile found in ${cwd} (${LOCKFILES.map(([lockfile]) => lockfile).join(', ')}): cannot tell which package manager installs the dependencies.`,
    );
  }
  const [command, args] = installCommand(packageManager, cwd);
  run(command, args, cwd);
}

/**
 * Yarn Berry and Yarn Classic take different flags for a frozen install.
 *
 * @param {string} cwd
 * @returns {boolean} whether the repository uses Yarn Berry
 */
function isYarnBerry(cwd) {
  if (existsSync(path.join(cwd, '.yarnrc.yml'))) {
    return true;
  }
  try {
    const { packageManager } = JSON.parse(readFileSync(path.join(cwd, 'package.json'), 'utf8'));
    return (
      typeof packageManager === 'string' &&
      YARN_PACKAGE_MANAGER.test(packageManager) &&
      !YARN_CLASSIC.test(packageManager)
    );
  } catch {
    return false;
  }
}

/** @type {Record<string, (cwd: string, run: Run) => void>} */
export const tasks = {
  // Re-sync skills after skills-npm or @inthememory/agent-config moves. Only repositories that carry the
  // lockfile at their root have anything to refresh.
  'skills-npm-lock'(cwd, run) {
    if (!existsSync(path.join(cwd, SKILLS_LOCK))) {
      info(`No ${SKILLS_LOCK} in ${cwd}: nothing to refresh.`);
      return;
    }
    installDependencies(cwd, run);
    const skillsNpm = path.join(cwd, 'node_modules', '.bin', 'skills-npm');
    if (!existsSync(skillsNpm)) {
      throw new Error(`${SKILLS_LOCK} exists but skills-npm is not a dependency of ${cwd}.`);
    }
    run(skillsNpm, ['--force', '--yes'], cwd);
  },
};

/** @type {Run} */
export const runInherited = (command, args, cwd) => {
  info(`$ ${[command, ...args].join(' ')}`);
  execFileSync(command, args, { cwd, stdio: 'inherit' });
};

/**
 * @param {ReadonlyArray<string>} argv
 * @param {string} cwd
 * @param {Run} [run]
 * @returns {number} the process exit code
 */
export function main(argv, cwd, run = runInherited) {
  const [name, ...extra] = argv;
  const task = name !== undefined && Object.hasOwn(tasks, name) ? tasks[name] : undefined;
  if (task === undefined || extra.length > 0) {
    fail(`Usage: post-upgrade.mjs <task>\nTasks: ${Object.keys(tasks).join(', ')}`);
    return 2;
  }
  try {
    task(cwd, run);
    return 0;
  } catch (error) {
    fail(error instanceof Error ? error.message : String(error));
    return 1;
  }
}
