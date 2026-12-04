---
name: vusion-using-knowledge
description: Discover and route knowledge in Vusion repos that mount a knowledge/ git submodule (hivemind) for domain, architecture, data-platform, and engineering-standards decisions, while the main-repo docs/ tree owns system and toolchain scope. Use when a decision, domain term, product requirement, Lean standard, Principle, or open question needs capturing; when locating existing ADRs, PRDs, glossary, or research; or when unsure which documentation home applies. Pairs with domain-modeling, which owns glossary and ADR writing discipline.
---

# Using Knowledge

Vusion repos conventionally mount **hivemind** as a `knowledge/` git submodule.
That is the source of truth for domain, architecture, data-platform, and
engineering-standards knowledge. The consuming repo's own `docs/` tree is for
system, toolchain, and delivery scope.

This skill is **routing and discovery**. For the prose of a glossary entry or
an ADR, use `domain-modeling`. The house rules below are additional and required.
For authoring a Principle, use `vusion-writing-principle` from a hivemind
checkout, in a new PR (never edit `knowledge/` in place). For a Lean standard,
follow `standards/create-a-new-standard/page.md`.

## Two homes

Pick the home by **scope**, then the type.

1. **Main repo `docs/`** — monorepo toolchain, CI, packaging, tenancy,
   observability, delivery. System ADRs live in `docs/adr/`. These are not part
   of the hivemind bundle.
2. **`knowledge/` submodule (hivemind)** — one OKF bundle. Bounded-context
   language and decisions, cross-context architecture, data-platform vocabulary,
   product requirements, standards, principles, and draft research notes.

If `knowledge/` is missing, the submodule is not checked out. Tell the user.
Do not invent a parallel tree in `docs/`.

## Read the bundle

Open `knowledge/index.md` and follow the relative markdown links. Directory
`index.md` files are generated listings. `GLOSSARY-MAP.md` is the Context Map
concept, linked from that index. Directory names can differ from labels (for
example Edge Activation → `campaign-management/`). To answer a question from
the bundle, with each concept's trust tier, status and freshness, use
`okf-consume`.

## Where to write

| Kind | Home |
| --- | --- |
| ADR, one bounded context | `knowledge/domains/<ctx>/docs/adr/` |
| ADR, spans contexts | `knowledge/architecture/docs/adr/` |
| ADR, data platform | `knowledge/data-platform/docs/adr/` |
| ADR, standards or the bundle | `knowledge/standards/docs/adr/` |
| ADR, monorepo toolchain | `docs/adr/` |
| Domain term | owning `knowledge/domains/<ctx>/GLOSSARY.md` |
| Data-platform term | `knowledge/data-platform/glossary.md` |
| Engineering-standards term | `knowledge/standards/GLOSSARY.md` |
| Lean standard | `knowledge/standards/<topic>/<name>/page.md` or `knowledge/standards/<topic>/<name>.md` |
| Principle | `knowledge/principles/<name>/page.md` or `knowledge/principles/<name>.md` |
| PRD | `knowledge/domains/<ctx>/docs/prd/` or `knowledge/architecture/docs/prd/` |
| Unfinished note | `knowledge/research/` as `type: Note`, `status: draft` |

A glossary stays one file. Do not split it into one file per term.

## House rules

`okf-generate` owns the OKF format: frontmatter, file layout, templates and
validation. Use it to create or change a concept. On top of the format, this
bundle adds:

- `okf_version` sits only on the root `index.md`.
- `type` is one of `ADR`, `Glossary`, `PRD`, `Context Map`, `Guide`, `Note`,
  `standard`, `principle`, `pattern`, `Runbook`.
- `status` is `draft`, `stable` or `deprecated`. `stable` is the default for a
  decision that still holds. A decision superseded as a whole is `deprecated`
  and carries `superseded_by`. One superseded in part stays `stable`, and the
  description says what changed.
- `slug`, `sidebar` and `agent_reference` stay only on Lean standards and
  principles.

After adding or renaming a concept, regenerate the listings from the hivemind
repo root:

```bash
node scripts/okf-bundle.mjs write
```

CI runs `node scripts/okf-bundle.mjs check`.

## After writing

Update the context's `GLOSSARY.md` and `knowledge/GLOSSARY-MAP.md` when the
language changes. For Lean standards and Principles, update
`knowledge/standards/GLOSSARY.md`. Every directory `index.md` is a generated
listing, never a concept: edit the concept page and regenerate.

ADR numbers are **per directory**. `ls` the target home; never reuse a number
from another. Amend an ADR in place and add a row to its `## History` table
(`| <date> | <what changed> |`). A decision replaced by a new ADR becomes
`deprecated` with `superseded_by` pointing at the new one.

A Lean standard or Principle reaches agents only after hivemind publishes a
new `@inthememory/agent-config` that includes the regenerated references.

## Committing `knowledge/`

`knowledge/` has its own git history:

1. Commit inside the submodule (`git -C knowledge …`).
2. In the main repo, stage the pointer (`git add knowledge`) and commit it.
3. Push requires access to both the consuming repo and `Inthememory/hivemind`.

Edits under the consuming repo's `docs/` are ordinary commits. Only create
commits when the user asks.
