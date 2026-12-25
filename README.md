# Inthememory Renovate configuration

[![License][license-image]][license-url]

> Renovate configuration presets

## Getting Started - App Installation

- [for GitHub](https://docs.renovatebot.com/install-github-app/)
- [for GitLab](https://docs.renovatebot.com/install-gitlab-app/)
- go to [Renovate Dashboard](https://app.renovatebot.com/dashboard) to add your project,
- accept Renovate Bot PR

## Features

- ✅ Automerge only when safe
  - When a Dev-class dependency (npm `devDependencies` or pnpm named catalog `dev`) is self-validated by CI
  - When project is following semantic-versioning and well maintained
  - When a git submodule points at github.com/Inthememory/* (digest PRs automerge once CI is green)
  - When a Project-config package (npm published from github.com/Inthememory/project-config) updates major, minor, or patch (one PR per package once CI is green)
- ⏳ A third-party release is proposed only once it is 7 days old ([Maintain dependencies](https://github.com/Inthememory/hivemind/blob/main/standards/productivity/maintain-dependencies/page.md), [ADR 0006](docs/adr/0006-minimum-release-age-7-days.md)). The pnpm plugin must use the same age
  - An ordinary security update waits 7 days too
  - A release published by Inthememory or Vusion skips the wait
  - A security update for an advisory rated critical skips the wait; the pull request names the advisory
- 🔗 Git submodules skip the release-age wait (commit pointers are not published releases; delay would stall updates forever on a busy source branch)
- 🔒 Lock file maintenance skips the release-age wait (those branches have no release timestamp, so the stability check stays pending and automerge never finishes)
- 📌 Digest updates (pinned GitHub Actions, Docker images) skip the release-age wait (a digest has no release timestamp, so the stability check stays pending and automerge never finishes)
- ⎈ Flux (opt-in `preset/flux`): HelmChart and OCIRepository only move to a version released more than 7 days ago, with one PR per resource. The repository adds `flux.managerFilePatterns` for its own path (see [ADR 0006](docs/adr/0006-flux-helm-oci-release-age.md))
- 🚄 Focus on productivity
  - The configuration should not overburden the team by creating a great amount of PR, it should be a safe way to automate and save time
- ✓ Main Supported Technologies
  - NodeJS
  - Docker
  - React Native & Ionic (no upgrade for native dependencies)
- 🗓️ Scheduled to run outside working hours (night and weekend)

## Usage

### 1. Select repository archetype : Application / Library / Legacy ?

#### Legacy repository _(unmaintained or untested)_

For an unmaintained or untested repository include the configuration (will disable automerge and limit maximum PR). Add a safe guard that avoids too many pull request and disables auto merge.

```json title="renovate.json"
{
  "extends": [
    "github>Inthememory/renovate-config:safeLegacy"
  ]
}
```

Later, when the PR amount is lower and the application you should remove to `safeLegacy.json`

#### General purpose

For other kind of repository, libraries, monorepo, etc (dev dependencies, and all dependencies under `apps/`, will be pinned), use this configuration:

```json title="renovate.json"
{
  "extends": ["github>Inthememory/renovate-config:default"]
}
```

#### Monorepo with apps and libraries

By convention, deployable apps live in `apps/` and libraries in `packages/`. The `default` configuration includes the `pinApps` preset: every direct dependency under `apps/**` is pinned (exact versions), while libraries keep the default policy. The lock file already makes installs reproducible; pinning makes each direct upgrade a dedicated PR instead of riding along in lock file maintenance.

Renovate opens a "Pin dependencies" PR for any range already present in `apps/**`. To keep new dependencies exact, also set `save-exact=true` in `.npmrc`. `pinApps` can also be extended on its own: `github>Inthememory/renovate-config//preset/pinApps`.

### Post-upgrade hook

The `postUpgrade` preset is part of `default` through `_base`, so no extra config is needed. Once per branch, after every update (lock file maintenance included) and before the commit, Renovate runs:

```sh
for f in .renovate/post-upgrade*; do if [ -f "$f" ] && [ -x "$f" ]; then "$f" || exit 1; fi; done
```

That runs every executable `.renovate/post-upgrade*` file in alphabetical order, in any language through its shebang, and stops at the first failure. Whatever the hook changes is committed to the Renovate PR. See [ADR 0004](docs/adr/0004-post-upgrade-hook-convention.md) and [ADR 0005](docs/adr/0005-post-upgrade-scripts-only.md).

To opt in, commit an executable script with a shebang (`git add --chmod=+x .renovate/post-upgrade.sh`). Scripts take no arguments: the upgrades are a JSON array in the file named by `$RENOVATE_POST_UPGRADE_COMMAND_DATA_FILE`.

```bash title=".renovate/post-upgrade.sh"
#!/usr/bin/env bash
set -euo pipefail
jq -r '.[].depName' "$RENOVATE_POST_UPGRADE_COMMAND_DATA_FILE"
```

The hook is a directory, not a `Makefile` target, on purpose: a developer who opens `.renovate/` sees what Renovate runs. A `make post-upgrade` target is not run.

Limits:

- Renovate installs no dependencies before the hook, so install your own tools. `uv` also needs Python first: `install-tool python <version>`, then `install-tool uv <version>`.
- The hook runs in the Renovate image. `bash`, `git`, `jq`, `make` and `install-tool` are there, but `zsh`, Python and `uv` are not.
- A non-zero exit fails the `renovate/artifacts` check. The PR still opens.
- A repository-level `postUpgradeTasks` replaces the preset's. If you override it, list the command again.
- Mend-hosted Renovate cannot run the hook, so its PRs show a failed `renovate/artifacts` check.

### Post-upgrade commands

The VuOps allowlist accepts a command that starts with `make`, `npm`, `pnpm`, `bun`, `yarn`, or `bundle`, and runs it in a shell. That is acceptable. The command is in `renovate.json`, and the `Makefile` or script it calls is in the repository, so both are pull-request reviewed before they can run. After merge, that code runs as the Renovate process. It is the same trust as any other merged script. pnpm's `allowBuilds` list still decides which dependency install scripts may run. The repository's own `postinstall` still runs.

Keep it that way:

- Review every change to a `postUpgradeTasks` command, a `Makefile`, and `.renovate/post-upgrade*`. A repository without that review must not be on this runner.
- Add a new allowlist entry as one exact string, anchored at both ends. An entry anchored only at the start (`^pnpm`) also allows `pnpm … && something-else` while the shell is on.
- Do not set `dangerouslyAllowAllBuilds`, and do not reinstall with every dependency script enabled. Approve a dependency build by name in `allowBuilds`.
- Do not give the hook tokens beyond what the runner already has for that repository.

### Step 3: Add assignees (important)

Renovate will create many pull request. If something fails or a human action is required, there must be an owner to avoid a stock of waiting pull requests

Assign a person

```json title="renovate.json"
{
  // ...
  "assigneeSampleSize": 2, // Number of person to pick
  "assignees": ["john_doe"] // the github username
}
```

Assign a team

```json title="renovate.json"
{
  // ...
  "assigneeSampleSize": 2, // Number of person to pick
  "assignees": ["team:maintainers"] // 'team:' + the github team slug
}
```

> [Read the documentation](https://docs.renovatebot.com/configuration-options/) to improve your configuration.

## License

[UNLICENSED][license-url] © VusionIntelligence

[license-image]: https://img.shields.io/badge/license-MIT-green.svg?style=flat-square
[license-url]: ../../LICENSE
