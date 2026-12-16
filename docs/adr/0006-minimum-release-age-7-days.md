# Minimum release age is 7 days

The [Maintain dependencies](https://github.com/Inthememory/hivemind/blob/main/standards/productivity/maintain-dependencies/page.md) standard says a third-party release with a publish date is taken only once it is 7 days old, and that every path that can take a release uses the same age. The `security` preset waited 2 days (7 for majors) and exempted every vulnerability alert. The pnpm plugin waits as long as `@inthememory/pnpm-plugin-config` says. A path that proposes a younger release than the other path accepts is out of standard.

We set `minimumReleaseAge` to `7 days` for every update type and drop the separate rule for majors. A security update waits 7 days too: `vulnerabilityAlerts.minimumReleaseAge` is `7 days` instead of the Renovate default `null`.

The age does not apply to:

- a release published by Inthememory or Vusion (the `@inthememory/*` and `@vusion/*` scopes), in the regular path and in the security path;
- a release with no publish date: digest and pin-digest updates, lock file maintenance and git submodules, which [ADR 0001](0001-git-submodules-age-and-automerge.md), [0002](0002-lock-file-maintenance-release-age.md) and [0003](0003-digest-updates-release-age.md) already exempt;
- a security update for an advisory that the advisory itself rates critical. Renovate reads the severity from the GitHub or OSV advisory and puts the advisory (GHSA or CVE) in the pull request body.

Renovate applies `vulnerabilityAlerts` as a forced override after every `packageRule`, and the `force` option is rejected in a repository config. A `packageRule` therefore cannot set `minimumReleaseAge: null` for a critical advisory: the forced `7 days` wins. The rules inside `vulnerabilityAlerts.packageRules` set `internalChecksFilter: none` instead, which makes the lookup take the release without the age check, and `statusCheckWhen.minimumReleaseAge: never`, which stops Renovate from posting a pending `renovate/stability-days` status on that branch.

`test/minimum-release-age.spec.ts` runs Renovate's own rule engine and `filterInternalChecks` against the preset, so a change in Renovate that breaks this ordering fails the test.

## Considered Options

- Leave `vulnerabilityAlerts.minimumReleaseAge` at `null` — rejected: an ordinary security update would be proposed on day 0, younger than the pnpm plugin accepts it, and the standard says only a critical advisory skips the age.
- Set `7 days` for every security update and skip nothing — rejected: the standard exempts a critical advisory, and a Renovate that holds it back leaves only a manual override.
- A `packageRule` with `minimumReleaseAge: null` for critical advisories — rejected: the forced `vulnerabilityAlerts` value overrides it. The test proves it.

## Consequences

- Renovate proposes a third-party release on day 7. A third-party non-major merged at the end of its 7-day merge window is about 14 days old, as in the standard.
- A critical advisory update, an Inthememory or Vusion release, a digest and a lock file maintenance PR are proposed before day 7.
- The pnpm plugin must also wait 7 days (`minimumReleaseAge: 10080`), or a pull request Renovate opens on day 7 and a person editing a manifest on day 1 disagree. Raise the two in the same release train.
- `internalChecksFilter: none` also skips `minimumConfidence` for the exempt security updates. The preset does not set `minimumConfidence`.
