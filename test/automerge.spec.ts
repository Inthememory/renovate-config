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
  test('automerges aws-sdk only, not every runtime dependency', () => {
    expect(automergeNPM.packageRules).toEqual([
      {
        automerge: true,
        matchDepTypes: ['dependencies'],
        matchManagers: ['npm'],
        matchPackageNames: ['aws-sdk'],
        matchUpdateTypes: ['minor', 'patch'],
      },
    ]);
  });
});
