import { describe, expect, test } from 'vitest';

// Renovate does not export these internals. They are the functions its lookup
// runs for every dependency, so the test exercises the real rule engine and
// the real age filter against the presets.
// @ts-expect-error -- no type declarations for the built files
import { getConfig } from '../node_modules/renovate/dist/config/defaults.js';
// @ts-expect-error -- no type declarations for the built files
import { mergeChildConfig } from '../node_modules/renovate/dist/config/utils.js';
// @ts-expect-error -- no type declarations for the built files
import { get as getVersioning } from '../node_modules/renovate/dist/modules/versioning/index.js';
// @ts-expect-error -- no type declarations for the built files
import { applyPackageRules } from '../node_modules/renovate/dist/util/package-rules/index.js';
// @ts-expect-error -- no type declarations for the built files
import { filterInternalChecks } from '../node_modules/renovate/dist/workers/repository/process/lookup/filter-checks.js';
import automergeSecurity from '../preset/automergeSecurity.json';
import security from '../preset/security.json';

type Config = Record<string, any>;

const DAY_MS = 24 * 60 * 60 * 1000;
const CURRENT_VERSION = '1.2.3';

interface Update {
  /** Severity of the advisory this update fixes. `undefined` is not a security update. */
  advisory?: string;
  /** Age of the release in days. `undefined` is a release with no publish date. */
  ageDays: number | undefined;
  newVersion: string;
  packageName: string;
}

/**
 * Same steps as Renovate's lookup, in the same order: the advisory rule is
 * appended to `packageRules` (`init/vulnerability.js`), the dependency config
 * goes through the `pre-lookup` rules, then through the `update-type` rules,
 * and the candidate release through `filterInternalChecks`.
 *
 * Returns the `release` Renovate proposes, or `undefined` when it holds it back
 * (no release, or a release flagged as `pendingChecks`: the branch is not created).
 *
 * @param update
 */
async function proposed(update: Update): Promise<string | undefined> {
  const config = repositoryConfig();
  if (update.advisory != null) {
    config.packageRules = [
      ...config.packageRules,
      {
        force: { ...config.vulnerabilityAlerts },
        isVulnerabilityAlert: true,
        matchPackageNames: [update.packageName],
        vulnerabilitySeverity: update.advisory,
      },
    ];
  }
  let dependency: Config = mergeChildConfig(config, {
    currentVersion: CURRENT_VERSION,
    datasource: 'npm',
    depName: update.packageName,
    manager: 'npm',
    packageName: update.packageName,
  });
  dependency = await applyPackageRules(dependency, 'pre-lookup');
  dependency = await applyPackageRules(dependency, 'update-type');

  const releaseTimestamp =
    update.ageDays == null
      ? undefined
      : new Date(Date.now() - update.ageDays * DAY_MS).toISOString();
  const { pendingChecks, release } = await filterInternalChecks(
    dependency,
    getVersioning('npm'),
    'latest',
    [{ releaseTimestamp, version: update.newVersion }],
  );

  return pendingChecks ? undefined : release?.version;
}

/** The config a repository gets: Renovate defaults, then the presets in order. */
function repositoryConfig(): Config {
  return [security, automergeSecurity].reduce(
    (config, preset) => mergeChildConfig(config, withoutSchema(preset)),
    getConfig() as Config,
  );
}

function withoutSchema({ $schema: _schema, ...preset }: Config): Config {
  return preset;
}

describe('minimum release age is 7 days', () => {
  describe('a third-party release', () => {
    test.each(['2.0.0', '1.3.0', '1.2.4'])(
      'is not proposed at 6 days (%s)',
      async (newVersion) => {
        expect(
          await proposed({ ageDays: 6, newVersion, packageName: 'lodash' }),
        ).toBeUndefined();
      },
    );

    test.each(['2.0.0', '1.3.0', '1.2.4'])(
      'is proposed at 8 days (%s)',
      async (newVersion) => {
        expect(
          await proposed({ ageDays: 8, newVersion, packageName: 'lodash' }),
        ).toBe(newVersion);
      },
    );

    test('with no publish date is not proposed', async () => {
      // Only a digest has no publish date by nature. A version bump whose
      // registry gave no date is unknown, not exempt.
      expect(
        await proposed({
          ageDays: undefined,
          newVersion: '1.2.4',
          packageName: 'lodash',
        }),
      ).toBeUndefined();
    });
  });

  describe('a security update', () => {
    test.each(['LOW', 'MODERATE', 'HIGH', 'UNKNOWN'])(
      'for an advisory rated %s waits 7 days',
      async (advisory) => {
        const update = { advisory, newVersion: '1.2.4', packageName: 'lodash' };

        expect(await proposed({ ...update, ageDays: 6 })).toBeUndefined();
        expect(await proposed({ ...update, ageDays: 8 })).toBe('1.2.4');
      },
    );

    test.each(['CRITICAL', 'critical'])(
      'for an advisory rated %s is proposed the day it is published',
      async (advisory) => {
        expect(
          await proposed({
            advisory,
            ageDays: 0,
            newVersion: '1.2.4',
            packageName: 'lodash',
          }),
        ).toBe('1.2.4');
      },
    );

    test('for a critical advisory is proposed even when the fix is a major', async () => {
      expect(
        await proposed({
          advisory: 'CRITICAL',
          ageDays: 0,
          newVersion: '2.0.0',
          packageName: 'lodash',
        }),
      ).toBe('2.0.0');
    });
  });

  describe('does not apply to', () => {
    test.each(['@inthememory/eslint-config', '@vusion/ui'])(
      'a release published by %s',
      async (packageName) => {
        expect(
          await proposed({ ageDays: 0, newVersion: '2.0.0', packageName }),
        ).toBe('2.0.0');
      },
    );

    test.each(['@inthememory/eslint-config', '@vusion/ui'])(
      'a security update of %s, whatever the severity',
      async (packageName) => {
        expect(
          await proposed({
            advisory: 'LOW',
            ageDays: 0,
            newVersion: '1.2.4',
            packageName,
          }),
        ).toBe('1.2.4');
      },
    );
  });

  describe('digest updates', () => {
    test.each(['digest', 'pinDigest'])(
      'carry no minimum release age for a %s update',
      async (updateType) => {
        const config = repositoryConfig();
        const rule = await applyPackageRules(
          mergeChildConfig(config, {
            depName: 'actions/checkout',
            packageName: 'actions/checkout',
            updateType,
          }),
          'update-type',
        );

        expect(rule.minimumReleaseAge).toBeNull();
      },
    );
  });
});
