# Minimum release age is 7 days

The [Maintain dependencies](https://github.com/Inthememory/hivemind/blob/main/standards/productivity/maintain-dependencies/page.md) standard says a third-party release with a publish date is taken only once it is 7 days old, and that every path that can take a release uses the same age. The `security` preset waited 2 days (7 for majors) and exempted every vulnerability alert. Tracked in [VINTELPL-613](https://ses-esl.atlassian.net/browse/VINTELPL-613). This amends the two-day and seven-day waits in [ADR 0001](0001-git-submodules-age-and-automerge.md), [0002](0002-lock-file-maintenance-release-age.md) and [0003](0003-digest-updates-release-age.md); their exemptions stay.

`minimumReleaseAge` is `7 days` for every update type, and the separate rule for majors is gone. A security update waits 7 days too: `vulnerabilityAlerts.minimumReleaseAge` is `7 days` instead of the Renovate default `null`.

The age does not apply to:

- a release published by Inthememory or Vusion: the `@inthememory/*` and `@vusion/*` npm scopes, as a version bump and as a security update;
- a release with no publish date: digest and pin-digest updates, lock file maintenance and git submodules;
- a security update for an advisory the advisory itself rates critical. Renovate reads the severity from the GitHub or OSV advisory, and puts the advisory (GHSA or CVE) in the pull request body.

Renovate applies `vulnerabilityAlerts` as a forced override after every `packageRule`, and its validator rejects `force` in a repository config. A `packageRule` cannot set `minimumReleaseAge: null` for a critical advisory: the forced `7 days` wins. The two rules in `vulnerabilityAlerts.packageRules` set `internalChecksFilter: none` instead, so the lookup takes the release without the age filter. They also set `statusCheckWhen.minimumReleaseAge: never`, because the upgrade still carries the forced `7 days` and Renovate would otherwise post a pending `renovate/stability-days` status on that branch.

`test/minimum-release-age.spec.ts` runs Renovate's own `applyPackageRules` and `filterInternalChecks`, in the order of a real lookup, against the preset.

## Considered Options

- Leave `vulnerabilityAlerts.minimumReleaseAge` at `null` — rejected: an ordinary security update would be proposed on day 0, younger than the pnpm plugin accepts it. Only a critical advisory skips the age.
- Set `7 days` for every security update and skip nothing — rejected: the standard exempts a critical advisory, and Renovate would hold it back until someone overrides it by hand.
- A `packageRule` with `minimumReleaseAge: null` for critical advisories — rejected: the forced `vulnerabilityAlerts` value overrides it.

## Consequences

- Renovate proposes a third-party release on day 7. A non-major merged at the end of its 7-day merge window is about 14 days old, as in the standard.
- The pnpm plugin must also wait 7 days (`minimumReleaseAge: 10080`, [project-config#946](https://github.com/Inthememory/project-config/pull/946)). Until it does, a person can install on day 1 what Renovate proposes on day 7. This also carries lock file maintenance: it skips the age here because the branch has no publish date, and pnpm's age is the control for what the lock file installs.
- `internalChecksFilter: none` also skips `minimumConfidence` for the exempt security updates. The preset does not set `minimumConfidence`.
- Only the npm scopes count as Inthememory or Vusion. A GitHub Action, a Docker image or a Go module published by Inthememory still waits 7 days.
- An advisory rule matches a dependency by its locked version. A range with no locked version does not match, and then the update follows the ordinary path and waits 7 days. This is how Renovate matches every vulnerability alert, and it fails toward waiting.
