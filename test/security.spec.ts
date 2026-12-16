import { describe, expect, test } from 'vitest';

import security from '../preset/security.json';

// The 7-day age, the security updates, the exemptions and the digests are
// covered by minimum-release-age.spec.ts, which runs them through Renovate.
describe('security preset', () => {
  test('lock file maintenance is not held by minimum release age', () => {
    expect(security.lockFileMaintenance.minimumReleaseAge).toBeNull();
  });
});
