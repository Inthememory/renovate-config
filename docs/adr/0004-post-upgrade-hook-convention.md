# One post-upgrade hook for every repository

> **Superseded in part by [ADR 0005](0005-post-upgrade-scripts-only.md):** the `make post-upgrade` command described below was dropped. Only the `.renovate/post-upgrade*` loop remains.

Some files must be regenerated when Renovate updates a dependency, and Renovate only commits what its post-upgrade tasks write. Two cases failed. The skills refresh presets (`skillsNpmLock`, `skillsLock`) ran commands the VuOps runner's allowlist rejects, and they needed tools Renovate never installs. In Vusion Intelligence Platform, `requirements/runtime.txt` was never regenerated after `uv.lock` updates, so CI failed on VIP #1044, #1065 and #1068. Adding one preset rule and one allowlist entry per case does not scale. Tracked in [VINTELPL-452](https://ses-esl.atlassian.net/browse/VINTELPL-452).

We add one `postUpgrade` preset, part of `_base`, that runs once per branch (`executionMode: "branch"`) after every update, lock file maintenance included, before the commit:

```sh
if make -r -n post-upgrade >/dev/null 2>&1; then make post-upgrade; fi
for f in .renovate/post-upgrade*; do if [ -f "$f" ] && [ -x "$f" ]; then "$f" || exit 1; fi; done
```

The first runs the repository's `post-upgrade` Makefile target when it exists. The probe uses `make -r -n`: without `-r`, GNU Make's built-in rules (`%: %.sh`, `%: %.c`) make a root `post-upgrade.sh` or `post-upgrade.c` pass the probe, and `make post-upgrade` then builds a `post-upgrade` file that Renovate commits. The second runs every executable file matching `.renovate/post-upgrade*`, in alphabetical order, and stops at the first failure. That match is deliberately loose: the files are the repository's own reviewed code, with the same trust as any merged script (see the trust rules in the README). The upgrades are passed as JSON in the file named by `RENOVATE_POST_UPGRADE_COMMAND_DATA_FILE`. Every changed file is committed to the PR. The VuOps allowlist holds these two exact strings only, with no loose regex, and the shell executor stays on because both commands are shell syntax.

## Considered Options

- One preset rule per case — rejected: every new derived file needs a preset and an allowlist change.
- A loose `.renovate/post-upgrade.*` allowlist regex — rejected: the loop already covers it, a regex only adds surface.
- Keep the skills presets — rejected: they cannot work without installed dependencies.

## Consequences

- A repository opts in by adding a `post-upgrade` Makefile target or an executable `.renovate/post-upgrade*` file. No Renovate config change is needed.
- Renovate installs no dependencies before the hook, so the hook installs its own tools (for example `install-tool uv <version>`). The preset stays tool-free.
- A non-zero exit fails the `renovate/artifacts` check. The PR still opens.
- A `post-upgrade` target whose dry run fails (a missing prerequisite, a broken `include`) is skipped without an error, so the check stays green. Accepted: telling "no target" from "broken target" needs a more complex allowlisted command, and the consuming repository's own CI still catches a stale derived file.
- `postUpgradeTasks` is not mergeable: a repository-level or `packageRules` `postUpgradeTasks` replaces the preset's, so an override must list both commands again.
- Mend-hosted Renovate blocks custom commands, so PRs it opens on these repositories show a failed `renovate/artifacts` check. Accepted.
- `skillsNpmLock` is retired (it was never allowlisted on VuOps, so it never ran there) and `skillsLock` is deleted (no repository used it).
