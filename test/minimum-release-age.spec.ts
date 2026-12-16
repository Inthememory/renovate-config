import { getConfig } from 'renovate/dist/config/defaults.js';
import { mergeChildConfig } from 'renovate/dist/config/utils.js';
import { get as getVersioning } from 'renovate/dist/modules/versioning/index.js';
import { applyPackageRules } from 'renovate/dist/util/package-rules/index.js';
import { filterInternalChecks } from 'renovate/dist/workers/repository/process/lookup/filter-checks.js';
import { describe, expect, test } from 'vitest';

import automergeSecurity from '../preset/automergeSecurity.json';
import security from '../preset/security.json';

// Renovate does not export these functions. They are the ones its lookup runs
// for every dependency, so the test exercises the real rule engine and the real
// age filter against the presets, not a copy of them.

/** The part of Renovate's resolved config this spec reads. */
interface LookupConfig {
  minimumReleaseAge?: null | string;
  packageRules: Array<object>;
  prCreation?: string;
  statusCheckWhen?: { minimumReleaseAge?: string };
  vulnerabilityAlerts: object;
}

type Severity = 'CRITICAL' | 'HIGH' | 'LOW' | 'MODERATE' | 'UNKNOWN';

interface Update {
  /** Severity of the advisory this update fixes. `undefined` is not a security update. */
  advisory?: Severity;
  /** Age of the release in days. `undefined` is a release with no publish date. */
  ageDays: number | undefined;
  newVersion: string;
  packageName: string;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const CURRENT_VERSION = '1.2.3';
const THIRD_PARTY = 'lodash';
const INTERNAL_PACKAGES = ['@inthememory/eslint-config', '@vusion/ui'];
const RELEASES = ['2.0.0', '1.3.0', '1.2.4'];

/**
 * Same steps as Renovate, in the same order:
 *
 * 1. `init/vulnerability.js` appends the advisory rule to `packageRules`;
 * 2. `process/fetch.js` applies the rules at the `pre-lookup` stage, which merges
 *    `vulnerabilityAlerts` (and the nested rules it carries) into the dependency;
 * 3. `process/lookup/index.js` applies them again at the `source-url` stage;
 * 4. the same file hands that config to `filterInternalChecks`, the age filter.
 *
 * `proposedVersion` is what Renovate proposes, or `undefined` when it holds the
 * update back: no release, or `pendingChecks`, where the branch is not created.
 * `config` is the dependency config the branch stage reads afterwards.
 *
 * @param update
 */
async function lookup(
  update: Update,
): Promise<{ config: LookupConfig; proposedVersion: string | undefined }> {
  const repository = repositoryConfig();
  if (update.advisory != null) {
    repository.packageRules = [
      ...repository.packageRules,
      {
        force: { ...repository.vulnerabilityAlerts },
        isVulnerabilityAlert: true,
        matchCurrentVersion: `< ${update.newVersion}`,
        matchDatasources: ['npm'],
        matchPackageNames: [update.packageName],
        vulnerabilityFixVersion: update.newVersion,
        vulnerabilitySeverity: update.advisory,
      },
    ];
  }
  let config = mergeChildConfig(repository, {
    currentVersion: CURRENT_VERSION,
    datasource: 'npm',
    depName: update.packageName,
    lockedVersion: CURRENT_VERSION,
    manager: 'npm',
    packageName: update.packageName,
    versioning: 'npm',
  });
  config = await applyPackageRules(config, 'pre-lookup');
  config = await applyPackageRules(config, 'source-url');

  const releaseTimestamp =
    update.ageDays == null
      ? undefined
      : new Date(Date.now() - update.ageDays * DAY_MS).toISOString();
  const { pendingChecks, release } = await filterInternalChecks(
    config,
    getVersioning('npm'),
    'latest',
    [{ releaseTimestamp, version: update.newVersion }],
  );

  return { config, proposedVersion: pendingChecks ? undefined : release?.version };
}

async function proposedVersion(update: Update): Promise<string | undefined> {
  return (await lookup(update)).proposedVersion;
}

/** The config a repository gets: Renovate defaults, then the presets in order. */
function repositoryConfig(): LookupConfig {
  return [security, automergeSecurity].reduce<LookupConfig>(
    (config, { $schema: _schema, ...preset }) => mergeChildConfig(config, preset),
    getConfig() as unknown as LookupConfig,
  );
}

function thirdParty(update: Partial<Update> & Pick<Update, 'ageDays'>): Update {
  return { newVersion: '1.2.4', packageName: THIRD_PARTY, ...update };
}

describe('minimum release age is 7 days', () => {
  describe('a third-party release', () => {
    test.each(RELEASES)('is not proposed at 6 days (%s)', async (newVersion) => {
      expect(await proposedVersion(thirdParty({ ageDays: 6, newVersion }))).toBeUndefined();
    });

    test.each(RELEASES)('is proposed at 8 days (%s)', async (newVersion) => {
      expect(await proposedVersion(thirdParty({ ageDays: 8, newVersion }))).toBe(newVersion);
    });

    test('is held back just under 7 days and proposed just over', async () => {
      expect(await proposedVersion(thirdParty({ ageDays: 6.9 }))).toBeUndefined();
      expect(await proposedVersion(thirdParty({ ageDays: 7.1 }))).toBe('1.2.4');
    });

    test('with no publish date is not proposed', async () => {
      // Only a digest has no publish date by nature. A version bump whose
      // registry gave no date is unknown, not exempt.
      expect(await proposedVersion(thirdParty({ ageDays: undefined }))).toBeUndefined();
    });
  });

  describe('a security update', () => {
    test.each<Severity>(['LOW', 'MODERATE', 'HIGH', 'UNKNOWN'])(
      'for an advisory rated %s waits 7 days',
      async (advisory) => {
        expect(await proposedVersion(thirdParty({ advisory, ageDays: 6 }))).toBeUndefined();
        expect(await proposedVersion(thirdParty({ advisory, ageDays: 8 }))).toBe('1.2.4');
      },
    );

    test('for an advisory rated CRITICAL is proposed the day it is published', async () => {
      expect(await proposedVersion(thirdParty({ advisory: 'CRITICAL', ageDays: 0 }))).toBe('1.2.4');
    });

    test('for a CRITICAL advisory is proposed even when the fix is a major', async () => {
      expect(
        await proposedVersion(thirdParty({ advisory: 'CRITICAL', ageDays: 0, newVersion: '2.0.0' })),
      ).toBe('2.0.0');
    });

    test('for a CRITICAL advisory opens the pull request without a pending stability status', async () => {
      // The upgrade still carries the forced 7 days, so the branch stage computes
      // a pending stability status for it. Renovate must not post that status, and
      // must open the pull request without waiting for it.
      const { config } = await lookup(thirdParty({ advisory: 'CRITICAL', ageDays: 0 }));

      expect(config.prCreation).toBe('immediate');
      expect(config.statusCheckWhen?.minimumReleaseAge).toBe('never');
    });

    test('for an ordinary advisory keeps the stability status', async () => {
      const { config } = await lookup(thirdParty({ advisory: 'HIGH', ageDays: 8 }));

      expect(config.statusCheckWhen?.minimumReleaseAge).not.toBe('never');
    });
  });

  describe('does not apply to', () => {
    test.each(INTERNAL_PACKAGES)('a release published by %s', async (packageName) => {
      expect(
        await proposedVersion(thirdParty({ ageDays: 0, newVersion: '2.0.0', packageName })),
      ).toBe('2.0.0');
    });

    test.each(INTERNAL_PACKAGES)(
      'a security update of %s, whatever the severity',
      async (packageName) => {
        expect(
          await proposedVersion(thirdParty({ advisory: 'LOW', ageDays: 0, packageName })),
        ).toBe('1.2.4');
      },
    );

    test.each(['digest', 'pinDigest'])(
      'a %s update, which has no publish date',
      async (updateType) => {
        const config = await applyPackageRules(
          mergeChildConfig(repositoryConfig(), {
            depName: 'actions/checkout',
            packageName: 'actions/checkout',
            updateType,
          }),
          'update-type',
        );

        expect(config.minimumReleaseAge).toBeNull();
      },
    );
  });
});
