# Publish agent-config

One gesture: release `@inthememory/agent-config`. Renovate carries that release to the other repositories.

## Intention

**Why this standard exists:** A merged skill is not a delivered skill. Experimental work must stay unpublished, and a published package must move by itself. Copying skill files by hand creates a copy nobody updates.

## Key points

**Estimated time**

The Friday release, or a few minutes to start one by hand

### Only three folders are published

`skills/vendor/`, `skills/stable/`, and `skills/deprecated/`. `skills/experimental/` is not. A merge does not change that.

### The release versions the package from the commits

It validates, then versions `@inthememory/agent-config` from the conventional commits and publishes it. It runs every Friday. To ship sooner: Actions → Release → `next`.

### Renovate opens the update. Nobody copies files.

Renovate opens the update pull request in each repository. After that merge, follow [Use agent skills in a repository](./use.md).

## Reference example

```text
main ──► Friday release (or Actions → Release → next)
      ──► @inthememory/agent-config
      ──► Renovate pull request in each repository
```

## Errors to avoid

| Error | Why it’s a problem | Prefer |
| ----- | ------------------ | ------ |
| **Expecting the skill to be live on merge** | Experimental is never published, and stable waits for a release | Wait for Friday, or start `next` |
| **Copying skill files into a repository** | The copy drifts and has no version | Let Renovate bump the package |
| **Publishing an unproven skill** | Everyone receives it | Keep it in `experimental/` until it proves useful |

## More information

- [Add an external agent skill](./add-external.md)
- [Create a new skill](./create.md)
- [Use agent skills in a repository](./use.md)
