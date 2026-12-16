---
name: vusion-applying-standards
description: Apply company standards when writing or reviewing code (TypeScript typing, type safety, exhaustiveness, naming), creating git commits, creating, vendoring or auditing an agent skill, reviewing a change to skills.json or skills/vendor, or registering a supplier, including choosing, renewing or removing a paid tool or SaaS. Open every matching reference file and follow it; use an explicit repo exception when one is documented.
---

# Applying standards

Company standards live as lean documents. They come in two kinds: **principles** (language-agnostic reasoning) and **standards** (language- or tool-specific rules). This skill routes to the cleaned copy of each stable page under `references/`; language standards link to the principles they apply.

1. Open every entry whose title, Match tags, or Applies line matches the task.
2. Apply each opened standard.

<!-- BEGIN:standards-index -->
- **Add an external agent skill** (`references/agent-skills/add-external.md`)
  - Match: `agent-skills`, `skills`, `vendor`, `audit`
  - Applies: Vendor an external skill in hivemind instead of letting people install it from the network. The vendored copy is the one we reviewed.
- **Create a new skill** (`references/agent-skills/create.md`)
  - Match: `agent-skills`, `skills`, `workflow`
  - Applies: Create a skill when none meets our quality bar, or the existing one is suboptimal. Experiment in this repository, then add it to agent-config once it is stable.
- **Publish agent-config** (`references/agent-skills/publish.md`)
  - Match: `agent-skills`, `release`, `renovate`
  - Applies: Publish @inthememory/agent-config so vendor, stable, and deprecated skills reach every repository through Renovate.
- **Use agent skills in a repository** (`references/agent-skills/use.md`)
  - Match: `agent-skills`, `skills`, `renovate`
  - Applies: Install @inthememory/agent-config in a consuming repository so pnpm install copies the skills into .agents/skills/.
- **Naming things** (`references/code-style/naming.md`)
  - Match: `code-style`, `naming`, `identifiers`, `api-naming`
  - Applies: Name code and APIs for readability and consistency—meaningful identifiers, casing, plurals, and shared vocabulary.
- **Typescript Style Guide** (`references/code-style/typescript-style-guide.md`)
  - Match: `typescript`, `code-style`, `imports`, `exports`, `enums`, `casing`, `error-handling`, `comments`
  - Applies: Company standard for TypeScript structure—imports, exports, casing, const namespaces, enums, generics, undefined over null, and the language rules for variables, functions, equality, control flow, errors, and comments.
- **Where documentation lives** (`references/documentation/where-documentation-lives.md`)
  - Match: `documentation`, `governance`, `confluence`
  - Applies: Engineering standards and architecture live in hivemind. Retailer and pipeline detail lives in vusion-intelligence-platform. Business decisions with the client live in Confluence. confluence-updater mirrors repository pages there. Notion is ignored.
- **Commit** (`references/git/commit.md`)
  - Match: `git`, `commits`, `commit-messages`
  - Applies: Standard for writing clear, traceable git commits—one purpose per commit, consistent format, no waste.
- **Pull request** (`references/git/pull-request.md`)
  - Match: `git`, `pull-requests`, `commit-messages`
  - Applies: Open a pull request: the title becomes the squash commit on main, the description lets someone from another squad understand why the change exists, and the assignee owns the merge.
- **Workflow (Trunk Based Development)** (`references/git/workflow.md`)
  - Match: `git`, `branching`, `trunk-based-development`, `pull-requests`
  - Applies: Integrate through a short-lived branch off main: one change, same-day merge when possible, review and green CI before landing, trunk stays releasable.
- **Create a new knowledge document** (`references/knowledge/create-document.md`)
  - Match: `okf`, `graph`, `schema-org`, `governance`
  - Applies: Model the bundle as a graph: a concept is a node, its type is its class, a frontmatter key is a property. Name each property after a schema.org term, prefixed x-hivemind-, and register it before use.
- **Type system discipline** (`references/principles/type-system-discipline.md`)
  - Match: `type-safety`, `type-system`, `branded-types`, `exhaustiveness`, `type-inference`
  - Applies: Treat the type checker as a proof assistant—eliminate impossible states, mismatched primitives, and unhandled variants at compile time.
- **Register a supplier** (`references/suppliers/supplier-register.md`)
  - Match: `suppliers`, `billing`, `vendors`
  - Applies: A supplier is registered when the CTO has approved paying it, and Vusion can pay it by bank transfer or through a marketplace such as Azure.
- **Exhaustiveness** (`references/typescript/exhaustiveness.md`)
  - Match: `typescript`, `exhaustiveness`, `switch`, `never`, `discriminated-unions`
  - Applies: Make switches on unions exhaustive in TypeScript with a satisfies never guard in the default case.
- **Typing** (`references/typescript/typing/index.md`)
  - Match: `typescript`, `type-safety`, `type-inference`, `readonly`, `schema-types`, `return-types`
  - Applies: TypeScript typing mechanics that enforce the type principles—readonly, no any/as, schema-as-type, as const and satisfies, inferred implementations and declared contracts.
<!-- END:standards-index -->

Follow an **explicit repo exception** when one is documented (for example a CONTRIBUTING note that names the exception). Implicit local style does not override the company standard.

Skip anything tooling already enforces (formatter, linter, commitlint).

Only `status: stable` pages are built into this skill. `x-hivemind-agent-reference` chooses how each stable page becomes reference files (`auto` or `declared`); `none` generates nothing. Draft and deprecated standards are omitted until they become stable and are regenerated.
