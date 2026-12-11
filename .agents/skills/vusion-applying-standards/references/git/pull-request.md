# Title a pull request

The pull request title is the squash commit header. Write it as a commit.

## Intention

**Why this standard exists:** So that the history of `main` stays readable and CI does not reject the title. A squash merge uses the title as the commit header, so it must follow the same format as any commit.

## Key points

### Title: It becomes the squash commit header, so it follows the [Commit](./commit.md) header rule

Write the title as `type(scope): subject`. CI checks it with the same commitlint config (the shared `pr.yml` of [project-config](https://github.com/Inthememory/project-config)). The subject must not be sentence-case, start-case, pascal-case or upper-case, so start it lowercase (`add`, not `Add`). The 72-character subject limit counts a ticket suffix such as `(VINTELPL-484)`. A leading `ABC-123: ` is also accepted, because CI strips it before the check.

## Reference example

```text
✅ feat(zero-ops-worker): close a Signal Work Item when its PR is merged (VINTELPL-484)
❌ feat(zero-ops-worker): Close a Signal Work Item when its pull request is merged (VINTELPL-484)
```

## Errors to avoid

| Error | Why it’s a problem | Prefer |
| ----- | ------------------ | ------ |
| **Capitalized PR title subject ("Add feature")** | Rejected by CI (`subject-case`); the title is the squash commit header | Start the subject lowercase, and keep it ≤72 chars with any ticket suffix. |

## More information

- Branch and review flow: [Workflow](./workflow.md)
- Header format and commit messages: [Commit](./commit.md)
