# Group Cube.js by name and automerge minor and patch

`shelf-intelligence` merged about twelve `cubejs monorepo` PRs by hand between 2026-10-19 and 2026-12-04 (v1.8.8 to v1.8.37), each with green CI. Two gaps kept a human in the loop.

First, `automergeNPM` only covers `aws-sdk`, so no runtime dependency automerged. `shelf-intelligence` worked around it with a local patch-only rule in its own `renovate.json`.

Second, `groupCubeJS` matched npm packages by `matchSourceUrls` only. `@cubejs-client/core` was opened as its own PR (#2156, 2026-12-09) while `@cubejs-backend/*` and the Docker images moved in the group, which left the client behind the server until someone merged it.

We group the `@cubejs-client/*` and `@cubejs-backend/*` scopes by package name, in addition to the source URL. A new `automergeCubeJS` preset automerges minor and patch updates of the Cube.js npm packages and Docker images. A new `automergeNPMPatch` preset automerges patch updates of npm `dependencies`. Both are part of `automergeRecommended`. Majors, and minor updates of other runtime dependencies, stay manual.

## Considered Options

- Group only, leave Cube.js manual — rejected: grouping alone does not remove the twelve manual merges.
- Automerge minor updates of every runtime dependency — rejected: a minor can change behaviour, and only Cube.js has a track record of green, uneventful bumps here. Other monorepos can opt in with their own preset.
- Keep the patch rule in each repository — rejected: every repository would carry its own copy, and the Cube.js rule is the same everywhere.

## Consequences

- Cube.js client, server and Docker images move in one PR and merge themselves when CI is green. A broken minor is caught by CI or, if CI misses it, by the revert.
- Patch updates of runtime dependencies merge without review in every repository that extends `recommended` or `default`. Repositories that want review can set `automerge` back to `false` for a package.
- A repository that already carries a local patch rule, such as `shelf-intelligence`, can delete it.
- The Cube.js Docker image PR can still wait on `renovate/stability-days` if Docker Hub tags carry no release timestamp. That is a separate fix.
