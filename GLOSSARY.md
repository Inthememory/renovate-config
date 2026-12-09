# Renovate config

Shared Renovate presets that decide which dependency updates are safe to automate across Inthememory repositories.

## Language

**Dev-class dependency**:
A version declared as npm `devDependencies` or in the pnpm named catalog `dev` (`pnpm.catalog.dev`). Same automerge, labeling, commit-prefix, and pin policy apply to both.
_Avoid_: Dev dependency (when meaning only `package.json`), catalog dependency (when meaning any catalog)

**pnpm.catalog.dev**:
Renovate's depType for entries in the pnpm named catalog `dev`. Not the default catalog or any other named catalog.
_Avoid_: pnpm.catalog, catalog.dev (as a Renovate matcher without the `pnpm.` prefix)

**Post-upgrade hook**:
The convention that, after Renovate updates a branch, runs the repository's `make post-upgrade` target when it exists, then every executable `.renovate/post-upgrade*` file. Set by the `postUpgrade` preset.
_Avoid_: Post-upgrade task (when meaning the convention rather than Renovate's `postUpgradeTasks` option)

**Project-config package**:
An npm package published from the Inthememory/project-config repository.
_Avoid_: @inthememory package, Vusion monorepo package
