import { describe, expect, test } from 'vitest';

import automergeNPM from '../preset/automergeNPM.json';
import groupCubeJS from '../preset/groupCubeJS.json';

describe('groupCubeJS preset', () => {
  test('groups the npm scopes by name, not only by source URL', () => {
    const rule = groupCubeJS.packageRules.find((candidate) =>
      candidate.matchPackageNames?.includes('@cubejs-client/*'));

    expect(rule?.matchPackageNames).toEqual([
      '@cubejs-client/*',
      '@cubejs-backend/*',
    ]);
    expect(rule?.groupName).toBe('cubejs monorepo');
  });

  test('every Cube.js rule lands in the same group', () => {
    expect(
      new Set(groupCubeJS.packageRules.map((rule) => rule.groupName)),
    ).toEqual(new Set(['cubejs monorepo']));
  });
});

describe('automergeNPM preset', () => {
  const [automergeRule, ...exceptions] = automergeNPM.packageRules;

  test('automerges minor and patch of runtime dependencies only', () => {
    expect(automergeRule?.matchManagers).toEqual(['npm']);
    expect(automergeRule?.matchDepTypes).toEqual(['dependencies']);
    expect(automergeRule?.matchUpdateTypes).toEqual(['minor', 'patch']);
    expect(automergeRule?.automerge).toBe(true);
  });

  test('never automerges a major', () => {
    expect(automergeRule?.matchUpdateTypes).not.toContain('major');
  });

  test('exceptions come after the automerge rule so they win', () => {
    expect(exceptions.length).toBeGreaterThan(0);

    for (const exception of exceptions) {
      expect(exception.automerge).toBe(false);
    }
  });

  test('0.x and prerelease versions are exceptions', () => {
    expect(exceptions.map((rule) => rule.matchCurrentVersion)).toEqual([
      '/^0\\./',
      '/-/',
    ]);
  });
});
