import { describe, expect, test } from 'vitest';

import security from '../preset/security.json';

// The behaviour of the age is covered by minimum-release-age.spec.ts. These
// tests pin the values the standard names.
describe('security preset', () => {
  test('version bumps wait 7 days, whatever the update type', () => {
    expect(security.minimumReleaseAge).toBe('7 days');
    expect(
      security.packageRules.filter((rule) =>
        rule.matchUpdateTypes?.includes('major')),
    ).toEqual([]);
  });

  test('security updates wait 7 days', () => {
    expect(security.vulnerabilityAlerts.minimumReleaseAge).toBe('7 days');
  });

  test('lock file maintenance is not held by minimum release age', () => {
    expect(security.lockFileMaintenance.minimumReleaseAge).toBeNull();
  });

  test('digest updates are not held by minimum release age', () => {
    const digestRule = security.packageRules.find((rule) =>
      rule.matchUpdateTypes?.includes('digest'));

    expect(digestRule?.matchUpdateTypes).toEqual(['digest', 'pinDigest']);
    expect(digestRule?.minimumReleaseAge).toBeNull();
  });
});
