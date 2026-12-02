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

#### Monorepo with apps and libraries

By convention, deployable apps live in `apps/` and libraries in `packages/`. Apps should pin every direct dependency (exact versions): the lock file already makes installs reproducible, and pinning makes each direct upgrade a dedicated PR instead of riding along in lock file maintenance. Libraries keep the default policy. Add the `pinApps` preset on top of `default`:

```json title="renovate.json"
{
  "extends": [
    "github>Inthememory/renovate-config:default",
    "github>Inthememory/renovate-config//preset/pinApps"
  ]
}
```

Renovate opens a "Pin dependencies" PR for any range already present in `apps/**`. To keep new dependencies exact, also set `save-exact=true` in `.npmrc`.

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
