# Digest updates skip minimum release age

Amended by [ADR 0006](0006-minimum-release-age-7-days.md): the waits quoted below are now 7 days.

`minimumReleaseAge` holds a branch on `renovate/stability-days` until its release timestamp is old enough. A digest update (a pinned GitHub Action such as `actions/setup-node`, or a pinned Docker image) moves a pin to a new commit or image digest. It is not a release, so it carries no release timestamp. With the default `minimumReleaseAgeBehaviour` of `timestamp-required`, that check stays pending, so the PR never goes green and automerge never finishes. `vusionlive#15743` waited on it from 2026-11-23.

We set `minimumReleaseAge` to `null` for `matchUpdateTypes: ["digest", "pinDigest"]` in the security preset. Version bumps still wait two days, and major bumps still wait seven. Vulnerability alerts and first-party packages were already exempt.

This follows [ADR 0001](0001-git-submodules-age-and-automerge.md) (git submodules) and [ADR 0002](0002-lock-file-maintenance-release-age.md) (lock file maintenance), which exempt the other update kinds without a release timestamp.

## Considered Options

- Set `minimumReleaseAgeBehaviour` to `timestamp-optional` on digest updates — rejected: Renovate's own `security:minimumReleaseAge*` presets clear the age instead, and ADR 0002 already chose that route.
- Keep the age gate and merge digest PRs by hand — rejected: the check cannot pass, so every digest PR would need a human.

## Consequences

- Digest PRs are no longer stuck on `renovate/stability-days`, and those that automerge (for example GitHub Actions) finish once CI is green.
- A digest PR can pin a commit or image younger than two days. The check never filtered it: it could only block the PR. The tag-to-digest mapping and consumer CI remain the controls.
- Version-bump PRs keep the two-day and seven-day cooldowns.
