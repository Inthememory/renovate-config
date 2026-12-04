# Create a new skill

One gesture: experiment with the skill in this repository, then add it to agent-config once it is stable.

## Intention

**Why this standard exists:** Create a skill when no existing one meets our quality bar, or when the existing one is suboptimal.

Experiment first, in this repository. `experimental/` is not part of `@inthememory/agent-config`.

When the skill is stable, move it to `stable/`. The next publish makes it available to every repository.

## Key points

**Estimated time**

< 1 hour for a minimal skill

**Warning**

**CHECK EXISTING SKILLS BEFORE CREATING ONE**

If one meets our quality bar, vendor it: [Add an external agent skill](./add-external.md). Write our own only when none does, or when the existing one is suboptimal.

### Prerequisites: a hivemind clone

1. Clone hivemind:

```bash
     mkdir -p ~/Code/VusionIntelligence
     git clone git@github.com:Inthememory/hivemind.git ~/Code/VusionIntelligence/hivemind
     cd ~/Code/VusionIntelligence/hivemind
     ```

  2. Set up the project by following the [Contributing guide](https://github.com/Inthememory/hivemind/blob/main/CONTRIBUTING.md).

### Experiment in `experimental/`. It is not published in `@inthememory/agent-config`.

Quote an experimental description: `'EXPERIMENTAL: …'`. Choose who starts the skill before you name it.

  | Folder | Published? |
  | --- | --- |
  | `skills/experimental/` | No. Experiment here. Not in `@inthememory/agent-config` yet. |
  | `skills/stable/` | Yes. Move it here when it is stable, and drop the prefix. It then ships in `@inthememory/agent-config`. |
  | `skills/deprecated/` | Yes, until a later release removes it. Prefix the description with `DEPRECATED:`. |
  | `packages/hivemind-internal-skills/skills/` | No. This repository only. |

  `pnpm prepare` does not put an experimental skill in `.agents/skills/`. That is expected.

### Choose model invocation. The verb follows.

```text
  Who starts the skill?
    The agent, when the task matches
      → leave model invocation on
      → gerund: vusion-reviewing-adr
    The human, by typing the name
      → disable-model-invocation: true
      → imperative: vusion-review-adrs
  ```

  `grilling` is the model skill. `grill-me` is the human command, and its body only calls `grilling`. The pair is in [More information](#grill-me-and-grilling).

### Use the installed skills for the content

This page does not teach the content. Ask the agent:

Draft and test the skill

```markdown
  Use skill-creator to draft and test the skill in skills/experimental/. Use writing-for-agents for the wording.
  ```

### One short-lived pull request

Branch from current `main` ([Workflow](../git/workflow.md)). Use a conventional commit ([Commit](../git/commit.md)). Write the body with the `pr` skill. Merge after review and green CI. Other repositories receive a `stable/` skill only after [Publish agent-config](./publish.md).

## Reference example

```text
skills/experimental/vusion-reviewing-adr/
└── SKILL.md
```

```markdown
---
name: vusion-reviewing-adr
description: 'EXPERIMENTAL: Use when reviewing an ADR for structure, status and numbering.'
disable-model-invocation: false # default to false, could be omitted
---

# Reviewing ADRs

Check the ADR against the template, then report each finding with the line it concerns.
```

## Errors to avoid

| Error | Why it’s a problem | Prefer |
| ----- | ------------------ | ------ |
| **Writing it in another repository's `knowledge/` submodule** | The change is unreviewed and lost on the next bump | Clone hivemind and open a pull request |
| **No `vusion-` prefix, or an unquoted `EXPERIMENTAL:` description** | Confused with vendored skills; the colon breaks the YAML | `vusion-` plus the verb, and a quoted description |
| **A gerund on a skill only the human starts** | The name reads as an action the agent should fire | An imperative, and `disable-model-invocation: true` |
| **Starting in `stable/`** | An unproven skill reaches every repository | Experiment in `experimental/` first |
| **Expecting `.agents/skills/` to contain an experimental skill** | That folder is not published | Promote it to `stable/` first |

## More information

### Model invocation example (`grill-me` and `grilling`)

[`grilling`](https://github.com/Inthememory/hivemind/blob/eeade0f42f7b2e57583390a90860327d41bbdfe2/skills/vendor/grilling/SKILL.md) has no `disable-model-invocation`. Its description lists when to fire, including a "grill" phrase. The agent can start it. The body is the interview.

  [`grill-me`](https://github.com/Inthememory/hivemind/blob/eeade0f42f7b2e57583390a90860327d41bbdfe2/skills/vendor/grill-me/SKILL.md) sets `disable-model-invocation: true`. Its description is one line for the human, with no trigger list. The body is only: call [`grilling`](https://github.com/Inthememory/hivemind/blob/eeade0f42f7b2e57583390a90860327d41bbdfe2/skills/vendor/grilling/SKILL.md).

  The human command costs no context. The work stays in one skill. A second copy of the interview would load twice, and the two could conflict.
