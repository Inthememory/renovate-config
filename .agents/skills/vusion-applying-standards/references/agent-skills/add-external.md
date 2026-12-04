# Add an external agent skill

One gesture: vendor a skill we choose, review the copy, and confirm it is installed.

## Intention

**Why this standard exists:** People must not install skills at random from the network.

**Security.** A skill from the network can be malicious. Vendoring is the review. The copy in `skills/vendor/` is the one we accepted.

**Performance.** Skills can conflict. Too many of them degrade the agent. The vendored set is the set we chose to install.

## Key points

**Estimated time**

< 1 hour

### The five gates

Read the description and the source (`SKILL.md` and the extra files). Rule these gates on `skills/vendor/{{vendor}}-{{skill-name}}` before `pnpm prepare`. One gate that is not PASS means do not vendor.

  - **Pinned.** The revision in `skills/skills.json` is a full SHA.
  - **Secured.** `check-skills` returns PASS, and the publisher is a well-known company or developer.
  - **One job.** It does not overlap a skill we already install.
  - **Well written.** Apply `writing-for-agents`.
  - **Worth the cost.** Name the Vusion task it improves.

### Prerequisites: a hivemind clone

1. Clone hivemind:

```bash
     mkdir -p ~/Code/VusionIntelligence
     git clone git@github.com:Inthememory/hivemind.git ~/Code/VusionIntelligence/hivemind
     cd ~/Code/VusionIntelligence/hivemind
     ```

  2. Set up the project by following the [Contributing guide](https://github.com/Inthememory/hivemind/blob/main/CONTRIBUTING.md).

### Pin the skill. Do not copy the files.

Run the following command to copy the skill and pin its commit SHA in `skills/skills.json`.

```bash
  pnpm skills:add -- {{source}} --skill {{skill-name}}
  ```

  - `{{source}}` is the repository (ex: `github:anthropics/skills`).
  - `{{skill-name}}` is the skill (ex: `skill-creator`).

  Then prefix the key in `skills/skills.json` with the vendor and run `pnpm skills:install` (ex: `skill-creator` becomes `anthropics-skill-creator`). The vendor is the lowercased publisher (the GitHub organisation, or the `publisher` of the skill). Skip the prefix for `mattpocock/skills`. The prefix only names the folder in `skills/vendor/`. The `name` in `SKILL.md` is unchanged, so agents still call the skill `skill-creator`.

### Review the pin. Never edit the copy.

The pin is `skills/skills.json`. The copy is `skills/vendor/`. Do not edit that copy. Refresh it later with `pnpm skills:update`, and rule the five gates on that diff before merging.

### Audit the skill

Ask an agent, in your hivemind clone:

Audit a vendored skill

```markdown
  Follow the Add an external agent skill standard.
  Audit {{skill-name}} in skills/vendor/{{vendor}}-{{skill-name}} before pnpm prepare.
  Use check-skills for the Secured gate.
  ```

  `check-skills` is installed by `pnpm prepare` from `@internal/hivemind-internal-skills`. It is not published in `@inthememory/agent-config`.

### The skill is installed locally

Run this only after every gate is PASS:

```bash
  pnpm prepare
  ls .agents/skills/{{skill-name}}
  ```

  The folder must exist. Other repositories receive it only after [Publish agent-config](./publish.md).

### One short-lived pull request

Branch from current `main` ([Workflow](../git/workflow.md)). Use a conventional commit ([Commit](../git/commit.md)). Write the body with the `pr` skill. Merge after review and green CI.

## Reference example

```text
skills.json  ──►  skills/vendor/{{vendor}}-{{skill-name}}/  ──►  five gates  ──►  pnpm prepare  ──►  .agents/skills/{{skill-name}}/
```

## Errors to avoid

| Error | Why it’s a problem | Prefer |
| ----- | ------------------ | ------ |
| **Vendoring a skill that failed the audit** | A malicious or overlapping skill reaches every repository | Reject it, or write our own |
| **Installing a skill directly from the network** | It is unreviewed, and it adds to every agent's load | Vendor it here, then install the package |
| **A new skill when a trusted one exists** | A second copy drifts | Pin the external skill |
| **Editing `skills/vendor/`** | The next update overwrites it | Change the pin, then `pnpm skills:update` |
| **A vendored skill without its vendor prefix** | Two publishers can ship the same skill name, and the folder hides who owns it | Key it `{{vendor}}-{{skill-name}}` in `skills.json` (not for `mattpocock/skills`) |
| **Copying the files by hand** | The pin and the copy disagree | `pnpm skills:add` |

## More information

- [Create a new skill](./create.md)
- [Publish agent-config](./publish.md)
- [Skills pipeline](https://github.com/Inthememory/hivemind/blob/main/skills/docs/pipeline.md)
