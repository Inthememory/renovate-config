import { describe, expect, test } from 'vitest';

import base from '../_base.json';
import postUpgrade from '../preset/postUpgrade.json';

describe('post-upgrade hook preset', () => {
  test('runs exactly the two commands allowed on the VuOps runner', () => {
    expect(postUpgrade.postUpgradeTasks.commands).toEqual([
      'if make -r -n post-upgrade >/dev/null 2>&1; then make post-upgrade; fi',
      'for f in .renovate/post-upgrade*; do if [ -f "$f" ] && [ -x "$f" ]; then "$f" || exit 1; fi; done',
    ]);
  });

  test('runs once per branch with the upgrades as data and commits every changed file', () => {
    expect(postUpgrade.postUpgradeTasks.executionMode).toBe('branch');
    expect(postUpgrade.postUpgradeTasks.dataFileTemplate).toBe('{{{toJSON upgrades}}}');
    expect(postUpgrade.postUpgradeTasks).not.toHaveProperty('fileFilters');
  });

  test('is part of the base preset', () => {
    expect(base.extends).toContain('github>Inthememory/renovate-config//preset/postUpgrade');
  });
});
