# Where documentation lives

Every topic has **one home**. `confluence-updater` mirrors a repository page into Confluence. Other places do not keep a second copy.

## Intention

**Why this standard exists:** The same topic was written in Confluence, in
`hivemind`, and in `vusion-intelligence-platform`, and the three versions
disagreed. Readers did not know which one was true. This standard gives each
kind of documentation one home, one kind of editor, and one way to stay up to
date.

## Key points

### One home per topic

Engineering standards and architecture decisions live in `hivemind`. One
  repository holds the technical standards, so every other repository follows
  them and the code does not drift.

  Retailer specifications and the detailed pipeline documentation live next to
  the code that writes them, in `vusion-intelligence-platform`. That repository
  is the frontier between business standards and technical standards.

  Confluence holds the business decisions made with the client.

  Everywhere else, name the page in `confluence-updater` so it mirrors the
  repository page into Confluence. Do not write a second copy by hand.

  Notion is ignored. A Notion page that must be kept moves to Confluence.

### The home is where its editors already work

Platform pages and retailer pages live in the repositories. They are mirrored
  to the central Confluence space, so everyone can read them there.

### Code and its documentation change in the same pull request

A pull request that changes a model, a business rule, a contract, or a
  customer delivery also changes its page. CI checks enforce this. Reviewers
  send the pull request back otherwise.

### Repository pages are read-only in Confluence

`confluence-updater` writes the Confluence copy. The copy starts with
  "Generated from &lt;repository&gt;/&lt;path&gt;. Do not edit here." An edit made in
  Confluence is overwritten at the next publish.

### Every home has an owner

Any engineer can edit the code and the documentation. Code owners validate
  the pull request and check that the documentation follows the change. The
  same rule applies to the Confluence business pages. At least once a quarter,
  the owners review the documentation and the code together and check that they
  still agree.

### Plain English

The goal of documentation is to be specific and clear. Write it so a junior
  engineer who does not have English as their first language can understand it.
  Use short sentences, one idea per sentence, and the words in the glossary.

## Reference example

| What you are writing | Home | Who edits |
| --- | --- | --- |
| Architecture, infrastructure, ADRs | `hivemind/architecture/` | Engineers, by pull request |
| Data platform: layers, naming, contracts with the app, business rule types, external sharing, staging and production | `hivemind/data-platform/` | Engineers, by pull request |
| Product language, requirements, product decisions, how solutions, domains and data domains fit | `hivemind/domains/<domain>/`, and `hivemind/domains/README.md` for the overview | Product and engineers, by pull request |
| A client project specification still being written, with its frozen sources | `hivemind/apps/<project>-spec/`, published on the site under Projects as a draft. What becomes platform truth moves to `hivemind/domains/<domain>/`. See [ADR 0013](../../docs/adr/0013-a-client-project-specification-lives-in-apps-as-a-draft.md) | Product and engineers, by pull request |
| Engineering standards and principles | `hivemind/standards/`, `hivemind/principles/` | Engineers, by pull request |
| Generic inbound data contract (what any retailer must send) | `hivemind/data-platform/` | Engineers, by pull request |
| One retailer: contract annex, mappings, business rule register, runbook, known issues, delivery channel | Indexed in `vusion-intelligence-platform/docs/retailers/README.md`. The file stays next to the code. Mirrored to Confluence `VINTEL`, folder Retailers. | Engineers, in the pull request that changes the code |
| Model and column descriptions | dbt `.yml` / `.md` next to the model in `vusion-intelligence-platform` | Engineers, in the same pull request |
| Consultant guides, analysis playbooks, KPI glossary, training | Confluence `VINTEL` | Business teams, directly |
| Solutions catalog, source catalog, target catalog, how data is sent and received, security and data isolation | `hivemind/data-platform/`, mirrored to Confluence `VINTEL` | Engineers, by pull request |
| Sales and client pages, the sales status of a solution | Confluence `VINTEL` | Sales, Account Management, Product, directly |
| Client onboarding process and RACI | `hivemind/data-platform/data-layers/`, mirrored to Confluence `VINTEL` | Any engineer, Account Management or Product, by pull request |
| Engineering steps for a new client: landing zone, source audit, Slack, data flow | Skill `vip-onboard-client` in `vusion-intelligence-platform`, at `.cursor/skills/vip-onboard-client/`. The runbook is `projects/vusion-intelligence-platform/docs/onboarding.md` | Engineers, in the pull request that changes the pipeline |
| Strategy, North star | Confluence `VINTEL` | Leadership, directly |

**Example of a link instead of a copy**, in a Confluence business page:

```markdown
The data layers are explained in the `hivemind` Data Layers page.
In short: analysts read Gold today, and `marts` and `metrics` after the move
to the Data Vault.
```

## Errors to avoid

| Error | Why it is a problem | Prefer |
| ----- | ------------------- | ------ |
| Copying a `hivemind` page into Confluence by hand | The copy is wrong the next time `hivemind` changes | Publish it with `confluence-updater` |
| Editing a page marked "Generated from …" in Confluence | The next publish overwrites the edit | Change the repository page by pull request |
| Writing retailer details in `hivemind` | `hivemind` describes the platform, not one client | The index `vusion-intelligence-platform/docs/retailers/README.md`, and the file next to the code |
| Writing platform rules in a retailer folder | Other retailers never find them | `hivemind/data-platform/` |
| Changing a model without updating its page | Documentation drifts from the code | Same pull request, enforced by CI |
| A Confluence page with no owner | Nobody reviews it, it goes stale | Name a code owner, and review it every quarter |
| Leaving a page in Notion | Notion is not a home. Readers will not look there | Move a page that must be kept to Confluence. Ignore the rest |

## More information

### How is this checked?

- `CODEOWNERS` in both repositories routes every documentation change to its owner.
  - CI in `vusion-intelligence-platform` fails a pull request that changes a retailer's models and does not change that retailer's documentation, unless a code owner applies the `no-docs-needed` label.
  - The Publish Confluence workflow runs `confluence-updater` on every commit to `main`. It reads the GitHub secrets `CU_USER`, `CU_SECRET`, and `CU_FQDN`.
  - Once a quarter, each owner reviews the pages they own, together with the code.

### Why not keep everything in Confluence?

Repository pages change in the same pull request as the code, are reviewed
  by code owners, and feed the agent skills. A Confluence page cannot do
  that. Confluence holds the business decisions, and the mirror of the
  repository pages. See [ADR 0011](../../docs/adr/0011-documentation-lives-where-its-editors-work.md).
