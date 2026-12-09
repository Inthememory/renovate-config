# The post-upgrade hook runs scripts only, not a make target

[ADR 0004](0004-post-upgrade-hook-convention.md) made the hook run two commands: the repository's `make post-upgrade` target when it exists, then every executable `.renovate/post-upgrade*` file. We drop the first. Tracked in [VINTELPL-592](https://ses-esl.atlassian.net/browse/VINTELPL-592) under [VINTELPL-452](https://ses-esl.atlassian.net/browse/VINTELPL-452).

A `post-upgrade` target in a `Makefile` looks like any other developer command, but Renovate runs it, in the Renovate image, with no zsh, Python or `uv`. A developer who edits the target cannot tell it is coupled to a bot's runtime, and the target already needed workarounds for that runtime (a scoped `SHELL`, installing its own Python and `uv`). A file in `.renovate/` says what runs it, and its name is the contract.

The preset keeps one command, in branch mode, with the same data file:

```sh
for f in .renovate/post-upgrade*; do if [ -f "$f" ] && [ -x "$f" ]; then "$f" || exit 1; fi; done
```

A repository that wants a Makefile target for local use can call it from its script. Renovate does not.

## Considered Options

- Keep both commands — rejected: the hidden coupling above, and a second command to allowlist and to keep in sync between `renovate-config` and `zero-ops`.
- Keep the `make` command but document the coupling — rejected: the developer reading the `Makefile` still does not see it.

## Consequences

- A repository opts in only with an executable `.renovate/post-upgrade*` file. A `post-upgrade` Makefile target is not run.
- The VuOps allowlist holds one exact string for the hook. The `make` entry is removed in `zero-ops` ([VINTELPL-593](https://ses-esl.atlassian.net/browse/VINTELPL-593)). Merge this change first: while the preset still sent the `make` command, removing the entry would fail `renovate/artifacts` on every Renovate PR.
- The silent skip of a broken target, accepted in ADR 0004, no longer exists.
- The other consequences of ADR 0004 stand: no dependencies are installed before the hook, `postUpgradeTasks` is not mergeable, and Mend-hosted runs show a failed `renovate/artifacts` check.
