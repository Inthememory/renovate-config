import { describe, expect, test } from 'vitest';

import automergeCubeJS from '../preset/automergeCubeJS.json';
import automergeNPMPatch from '../preset/automergeNPMPatch.json';
import automergeRecommended from '../preset/automergeRecommended.json';
import groupCubeJS from '../preset/groupCubeJS.json';

const CUBEJS_PACKAGES = [
  '@cubejs-client/*',
  '@cubejs-backend/*',
  'cubejs/cube',
  'cubejs/cubestore',
];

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

describe('automergeCubeJS preset', () => {
  test('automerges minor and patch of the npm packages and Docker images', () => {
    expect(automergeCubeJS.packageRules).toHaveLength(1);

    const [rule] = automergeCubeJS.packageRules;

    expect(rule?.matchPackageNames).toEqual(CUBEJS_PACKAGES);
    expect(rule?.matchUpdateTypes).toEqual(['minor', 'patch']);
    expect(rule?.automerge).toBe(true);
  });
});

describe('automergeNPMPatch preset', () => {
  test('automerges patch of runtime dependencies only', () => {
    const [rule] = automergeNPMPatch.packageRules;

    expect(rule?.matchManagers).toEqual(['npm']);
    expect(rule?.matchDepTypes).toEqual(['dependencies']);
    expect(rule?.matchUpdateTypes).toEqual(['patch']);
    expect(rule?.automerge).toBe(true);
  });
});

describe('automergeRecommended preset', () => {
  test('includes the Cube.js and runtime patch presets', () => {
    expect(automergeRecommended.extends).toContain(
      'github>Inthememory/renovate-config//preset/automergeCubeJS',
    );
    expect(automergeRecommended.extends).toContain(
      'github>Inthememory/renovate-config//preset/automergeNPMPatch',
    );
  });
});
