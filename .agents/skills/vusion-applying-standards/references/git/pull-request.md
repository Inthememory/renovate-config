# Open a pull request

The title becomes the squash commit on `main`. The description lets a reviewer from another squad understand the change. The assignee owns the merge.

## Intention

**Why this standard exists:** So that the history of `main` stays readable and CI does not reject the title. A squash merge uses the title as the commit header, so it follows the same format as any commit. It is also so that a reviewer from another squad does not pay a context switch on every pull request. The description tells them why the change exists, what it solves, how, and what can be checked. Finally, one named person owns getting the pull request merged, so it does not wait for someone to notice it.

## Key points

### Title: It becomes the squash commit header, so it follows the [Commit](./commit.md) header rule

Write the title as `type(scope): subject`. CI checks it with the same commitlint config (the shared `pr.yml` of [project-config](https://github.com/Inthememory/project-config)). The subject must not be sentence-case, start-case, pascal-case or upper-case, so start it lowercase (`add`, not `Add`). The 72-character subject limit counts a ticket suffix such as `(VINTELPL-484)`. A leading `ABC-123: ` is also accepted, because CI strips it before the check.

### Important (header): A person from another squad can explain why the pull request exists after the header alone

The top of the description answers these questions. The answers matter, not a template: headings, labels and order are yours.

- **Why does this pull request exist?** Two or three plain sentences: what was wrong or missing, what this pull request does, the outcome. No jargon and no code identifier.
- **Where does the change sit?** One paragraph on how that part normally behaves, stopping before the problem. Only when the sentences above do not place the change.
- **Who or what is affected after merge?** One line. This is the blast radius.
- **How risky is it?** One line: low, medium or high, whether undoing it is easy or hard and how, and what the pull request deliberately leaves out.
- **What does it look like?** When the change is a flow or a structure, a picture: pseudocode, a call tree, a component tree, a file tree, a Mermaid diagram, or a diff. It comes after the sentences, never instead of them.

### Other information: Read on demand, so include a block only when it has something to say

- The precise cause and the numbers that matter.
- A before and after table of behaviour, when behaviour changes.
- The alternatives that were actually rejected.
- On a large diff: where to start the review, what to skim, and the remaining minors.
- **Evidence:** before and after, how to verify, and the checks that did not run. It answers "can I check this", so it stays below the header.
- A collapsed glossary, when the text uses an internal term or an acronym.

### Assignee: You, from the moment you open it, until someone takes it over

The assignee is the owner of the merge: the person who gets the pull request reviewed, green and merged. GitHub leaves the field empty, so set it yourself (`gh pr create --assignee @me`). When someone else takes over, change the assignee.

## Reference example

```text
✅ feat(zero-ops-worker): close a Signal Work Item when its PR is merged (VINTELPL-484)
❌ feat(zero-ops-worker): Close a Signal Work Item when its pull request is merged (VINTELPL-484)
```

The fields of a pull request, laid out like the GitHub form. The description is one field with two zones, split by the dashed line:

```text
 Title                                                        Assignees
┌────────────────────────────────────────────────────────┐   ┌───────────────────────────────────┐
│ type(scope): subject (TICKET-123)                      │   │ @me, until someone takes it over. │
└────────────────────────────────────────────────────────┘   │ Owns the merge.                   │
 Description                                                 └───────────────────────────────────┘
┌────────────────────────────────────────────────────────┐
│ HEADER, read first                                     │
│ Why it exists, who or what is affected, how risky,     │
│ and a picture when it helps.                           │
│ ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄ │
│ THE REST, read on demand                               │
│ Cause, before and after, rejected alternatives,        │
│ where to start, evidence, glossary.                    │
└────────────────────────────────────────────────────────┘
```

A real description in this spirit: [vusion-intelligence-platform #1135](https://github.com/Inthememory/vusion-intelligence-platform/pull/1135). Its opening paragraph, impact and risk lines are the header. Its heading says "TL;DR": use a plain one instead.

## Errors to avoid

| Error | Why it’s a problem | Prefer |
| ----- | ------------------ | ------ |
| **A heading called "TL;DR"** | Not everyone knows the term | No heading, or a plain one such as "Summary". |

## More information

- Branch and review flow: [Workflow](./workflow.md)
- Header format and commit messages: [Commit](./commit.md)
