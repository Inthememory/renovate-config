# Group Cube.js by package name

`groupCubeJS` matched npm packages by `matchSourceUrls` only. `@cubejs-client/core` was opened as its own PR (shelf-intelligence#2156, 2026-12-09) while `@cubejs-backend/*` and the Docker images moved in the group, which left the client behind the server until someone merged it.

We group the `@cubejs-client/*` and `@cubejs-backend/*` scopes by package name, in addition to the source URL.

`automergeNPM` stays limited to `aws-sdk`. Pull request #823 widened it to every npm runtime dependency, minor and patch, and this change puts that limit back. A runtime bump merged by the bot reaches production on its own in repositories that deploy `main` automatically (VINTELPL-571). The shared pnpm plugin already applies a one-day release age and `trustPolicy: no-downgrade`, and that is not yet the accepted bar for automerging runtime dependencies across the company. Widening waits until that bar is agreed.

## Considered Options

- Keep the widening from #823, with the 0.x and prerelease exceptions — rejected: it automerges runtime code that deploys without a person, which is the finding in VINTELPL-571.
- Automerge patch only — rejected for the same reason. `shelf-intelligence` carried that rule locally and removes it alongside this change.

## Consequences

- Cube.js client and server npm packages move in one PR. The group also holds the `cubejs/cube` and `cubejs/cubestore` Docker images. None of them automerge.
- A repository that extended `recommended` or `default` does not automerge runtime dependency updates, other than `aws-sdk`.
- `shelf-intelligence` deletes its local "automerge every patch" rule rather than relying on this preset.
