# Create a valid commit

One clear change, one clear message. History should read like a story, not a dump.

## Intention

**Why this standard exists:** So that every commit adds value and can be understood later without guessing. Same format every time, one logical change per commit, no noise or vague messages. The goal is a history that is easy to follow, revert, and use for learning.

## Key points

### Atomic: One purpose per commit

One logical change per commit. Include the tests/docs that validate that same change. Split only when changes are unrelated. Small, coherent batches are easier to review and revert.

### Meaningful title: Use a consistent format — `type(scope): short description` (Conventional commits)

Use the format as enforced by [@inthememory/commitlint-config](https://www.npmjs.com/package/@inthememory/commitlint-config) (see [package source](https://github.com/Inthememory/project-config/tree/main/packages/commitlint-config)). The convention is based on [Conventional Commits](https://www.conventionalcommits.org/). `type` is required; `scope` is recommended when it adds clarity.

### Outcome-oriented title: Describe the effect of applying the commit, not how it was done

The subject line should orient toward what the change *accomplishes*. Describe the effect that applying the commit has on the application.
  What is the resulting context, and how is the issue addressed or solved?
  When the subject line is not long enough to fully communicate the context, provide a longer explanation in the commit body.

### Concise yet precise: Use body when needed to provide context, rationale, or breaking changes

Use the body for context, rationale, or breaking changes. Keep the subject at 72 chars max, and the full header (`type(scope): subject`) at 100 chars max.

### Quality at source: Only commit when it’s “done”

Don’t push broken or half-done work. Build and tests should pass. This is **quality at source**: no defective work moving to the next step.

### Self-documentation: Write for your future self and others

Assume someone (or you in 6 months) will read this with no other context. The message should be enough to understand the change.

## Reference example

Below is one **good commit**. The arrows point to what each part is for.

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│ type(scope): short description in imperative mood                           │
├─────────────────────────────────────────────────────────────────────────────┤
│  ▲     ▲      ▲                                                             │
│  │     │      └── Outcome in one line (≤72 chars)                           │
│  │     └────────── Optional: area of the codebase                           │
│  └─────────────── feat|fix|docs|chore|...(see spec for the full list)       │
├─────────────────────────────────────────────────────────────────────────────┤
│  Blank line, then optional body: context, rationale, breaking changes.      │
│  Wrap at 72 characters. Bullet points are fine.                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Example:**

```text
feat(auth): limit login attempts per IP

Prevents brute-force attempts by limiting to 5 requests per minute per IP.
Uses in-memory store for now; can be swapped for Redis later.

- Add rateLimit middleware
- Return 429 when limit exceeded
```

[ See the full specification](https://github.com/Inthememory/project-config/blob/main/packages/commitlint-config/docs/spec.md)

## Errors to avoid

| Error | Why it’s a problem | Prefer |
| ----- | ------------------ | ------ |
| **Past tense ("Added feature")** | Inconsistent with imperative style used in most tools | Imperative: "Add feature" not "Added feature". |

## More information

### How to automate / enforce the standard adoption on a repository?

The recommended way is to use commitlint with [commitlint-config](https://github.com/Inthememory/project-config/blob/main/packages/commitlint-config/README.md) and a `commit-msg` git hook.
