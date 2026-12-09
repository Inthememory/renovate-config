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
- 🔗 Git submodules skip the release-age wait (commit pointers are not published releases; delay would stall updates forever on a busy source branch)
- 🔒 Lock file maintenance skips the release-age wait (those branches have no release timestamp, so the stability check stays pending and automerge never finishes)
- 📌 Digest updates (pinned GitHub Actions, Docker images) skip the release-age wait (a digest has no release timestamp, so the stability check stays pending and automerge never finishes)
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

For other kind of repository, libraries, monorepo, etc (only dev dependencies will be pinned), use this configuration:

```json title="renovate.json"
{
  "extends": ["github>Inthememory/renovate-config:default"]
}
```

### Optional: refresh agent skills after upgrades

Two opt-in presets refresh the committed agent skills when `@inthememory/agent-config` (or the skills tool) is upgraded. Both run a post-upgrade task and commit the result with the upgrade PR.

| Preset | Repositories | Tool and lock file | Command |
| --- | --- | --- | --- |
| `skillsNpmLock` (legacy, already part of `_base`) | skills-npm | `skills-npm`, `skills-npm-lock.json` | `if [ -f skills-npm-lock.json ]; then npx skills-npm --force --yes; fi` |
| `skillsLock` | skills CLI | `skills`, `skills-lock.json` | `if [ -f skills-lock.json ]; then npm run --if-present skills:sync; fi` |

```json title="renovate.json"
{
  "extends": [
    "github>Inthememory/renovate-config:default",
    "github>Inthememory/renovate-config//preset/skillsLock"
  ]
}
```

`skillsLock` runs the repository's own `skills:sync` script (`skills sync --copy …`, without `--frozen-lockfile`, so an intentional lock update is written) when `skills` or `@inthememory/agent-config` is upgraded, and keeps only `skills-lock.json` and `.agents/skills/**` in the PR. It does nothing when `skills-lock.json` is absent. The Renovate host must allow the command (`allowedCommands`, with `allowShellExecutorForPostUpgradeCommands` since the command is a shell `if`).

> **Known limitation:** Renovate does not install dependencies before post-upgrade tasks, so the `skills` binary (and the new `@inthememory/agent-config` version) may not be in `node_modules` when the task runs, and the refresh can fail or be stale. This is tracked in [VINTELPL-452](https://ses-esl.atlassian.net/browse/VINTELPL-452). Until it is solved, run `pnpm install` on the Renovate branch to refresh the skills.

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
