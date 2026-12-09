# Group Cube.js by name and automerge npm runtime minor and patch

`shelf-intelligence` merged about twelve `cubejs monorepo` PRs by hand between 2026-10-19 and 2026-12-04 (v1.8.8 to v1.8.37), each with green CI. Two gaps kept a human in the loop.

First, `automergeNPM` only covered `aws-sdk`, so no other runtime dependency automerged. `shelf-intelligence` worked around it with a local patch-only rule in its own `renovate.json`.

Second, `groupCubeJS` matched npm packages by `matchSourceUrls` only. `@cubejs-client/core` was opened as its own PR (#2156, 2026-12-09) while `@cubejs-backend/*` and the Docker images moved in the group, which left the client behind the server until someone merged it.

We group the `@cubejs-client/*` and `@cubejs-backend/*` scopes by package name, in addition to the source URL.

We widen `automergeNPM` to every npm runtime dependency, for minor and patch updates, once CI is green. Two exception rules follow it and turn automerge off again: a current version that starts with `0.` (a 0.x minor may break) and a prerelease current version (`-alpha`, `-beta`, `-rc`). Renovate applies `packageRules` in order and the last match wins, so exceptions placed after the rule override it. A repository adds its own exceptions the same way, with a `packageRule` after its `extends`. Major updates never automerge.

## Considered Options

- A dedicated `automergeCubeJS` preset — rejected: it would cover one family of packages while every other runtime dependency stays manual, and a second automerge preset to maintain.
- A separate `automergeNPMPatch` preset next to `automergeNPM` — rejected: two presets for the same manager and dependency type.
- Automerge patch only, as `shelf-intelligence` did locally — rejected: the manual Cube.js merges were mostly minor updates.
- Keep the patch rule in each repository — rejected: every repository would carry its own copy.

## Consequences

- Cube.js client and server npm packages move in one PR and are eligible to automerge when CI is green.
- Minor and patch updates of runtime dependencies merge without review in every repository that extends `recommended` or `default`. A repository that wants review for a package sets `automerge: false` for it after its `extends`.
- Updates of 0.x and prerelease packages stay manual, so a beta such as `@orpc/*` 2.0.0-beta.x is no longer automerged.
- The `cubejs monorepo` group also contains the `cubejs/cube` and `cubejs/cubestore` Docker images, which this preset does not automerge. A branch only automerges when all its updates may, so the group PR still waits for a human until the images are handled.
- A repository that already carries a local patch rule, such as `shelf-intelligence`, can delete it.
