---
name: vusion-writing-pull-requests
description: 'Use when writing a pull request body or title.'
---

# Writing pull requests

The reader is a person from another squad. After the header alone, they can explain why the pull request exists. Everything below the header is read on demand.

1. Read [`assets/template.md`](assets/template.md). It is the shape of the body: the header under Summary, then Evidence. When the target repository has its own pull request template, that one wins: see [Repository template](#repository-template).
2. Gather the change the caller names. A commit is that commit. A branch or a pull request is every commit from the merge base with its target branch to the head. Work that is not committed is not in the pull request. When a spec or a plan exists (a ticket, a PRD, a spec page, a plan file), take why from the spec and what changed from the plan, and check both against the diff.
3. Write the header: [The header](#the-header).
4. Add a block below the header only when it has something to say: [Below the header](#below-the-header).
5. Return the body as Markdown, starting at its first heading. When a title is asked for, add it: [Title](#title). Opening the pull request stays with the caller.

The body grows with the change: a change of a few lines is usually the header and Evidence, nothing more. Write short sentences in the repository's domain language. [`references/examples.md`](references/examples.md) holds a worked example.

## The header

### Opening sentences

Two or three sentences, in this order: what was wrong or missing, what this pull request does, the outcome. Background the reader needs first goes in [How this works](#how-this-works), not in a fourth sentence. Write them for someone who has never opened this repository. Name each thing by what it does for people ("the documentation site", "the install step", "the pricing job"), so these sentences carry no backticks. Files, branches, functions, flags, packages, commands, internal terms and acronyms come next, in the picture, the Impact and Risk lines and the blocks below, named exactly so a reviewer can find them.

```text
✅ Client profiles were missing from the documentation site, so people had to open the repository to read them. This pull request publishes them in a new section, behind the same login. Anyone who can sign in can now read them.
```

### Picture

When the change is a flow or a structure, show how with one picture right after the sentences. Pick the smallest view that makes the key point clear:

- Logic or an algorithm as pseudocode:

```text
on(save)
  if content is unchanged
    return cached result
  write new content
  return fresh result
```

- Runtime control flow as a call tree:

```text
submitForm
  createSession
    persistPrompt
    launchAgent
  navigateToSession
```

- UI structure as a component tree, with the state and module boundaries that matter:

```text
<SessionPage> (apps/example/src/routes/session.tsx)
  useSessionEvents()
  <SessionToolbar>
    <RunSkillButton> (packages/ui)
```

- File responsibility or a broad refactor as a shallow file tree:

```text
src/
├── commands/       # parses user actions
├── sessions/       # owns session state
└── transport/      # sends API requests
```

- Component interaction, control flow, or data flow with Mermaid:

```mermaid
sequenceDiagram
    participant User
    participant UI
    participant Daemon
    User->>UI: choose command
    UI->>Daemon: send expanded prompt
    Daemon-->>UI: stream result
```

- A `diff` when the point is what changes and the surrounding shape already exists. Match its shape to the topic: a file tree, a call tree, a component tree, or control flow.

```diff
 src/
 ├── commands/
+│   └── show-me.ts       # expands the slash command
 ├── sessions/
-└── transport.ts
+└── transport/
+    ├── client.ts
+    └── stream.ts
```

```diff
 on(save)
-  write content
+  if content is unchanged
+    return cached result
+  write new content
+  invalidate cache
```

- The whole block, when most of it is new, when omitted context would hide ownership or order, or when the reader needs a copyable target shape.

Keep only the calls, files, props, states and boundaries the reader needs. One picture is usually enough. For a change of a few lines, those lines under their file name are often the smallest picture.

### How this works

One paragraph on where the change sits and how that part normally behaves, stopping before the problem, in the plain words of the opening sentences. Write it only when the opening sentences leave an outsider unable to place the change. Otherwise leave the line out.

### Impact

Who or what changes after merge: people, squads, services, agents, consumers of a package, stored data. Name the widest reach and the condition that limits it. One line, usually one sentence, so the reader knows at once whether it touches them. Why it changes belongs elsewhere.

### Risk

One line, in three parts. The reader decides whether to merge from it.

1. **Level:** low, medium or high. Weigh how likely a failure is, how far it reaches (Impact), and how hard it is to undo.
2. **Walk-back:** easy or hard, and how. Reverting code or text is easy. Deleted or migrated data, a package already installed by consumers, a message already sent, or a decision other teams build on is hard: say what a revert does not restore.
3. **Left out:** what this pull request deliberately does not do, when a reader could expect it.

```text
**Risk:** low. Easy to walk back: revert this pull request and reinstall the skills. It leaves the other skills unchanged.
```

## Below the header

Each block has a plain heading and appears only when it has something to say: what a reviewer would miss without it, not a restatement of the header. Put them between Summary and Evidence, in this order:

- **Cause:** the precise cause and the numbers that matter, when the opening sentences simplify them.
- **Before and after:** a table of behaviour, when behaviour changes. Include what stays the same.
- **Alternatives rejected:** only the options that were actually weighed, each with why it lost.
- **Where to start:** on a large diff, where to start the review, what to skim, and the remaining minors.

Evidence always appears. It answers "can I check this?":

- What was run and its result: the command or check and its outcome, before and after when both were observed, a screenshot for a visible change.
- What did not run, or that nothing was run. A CI run still in progress is running, not passed.
- Reading the diff, a picture, or a changed test that nobody ran explains the change. Report it as not run.

When the text uses an internal term or an acronym, end the body with a collapsed glossary of the few an outsider would stop on, one short line each. Take the definitions from the repository's glossary when it has one:

```markdown
<details>
<summary>Glossary</summary>

- **Term:** definition.
</details>
```

## Title

The title becomes the squash commit on `main`. Write a conventional commit, `type(scope): subject (KEY-123)`. The subject says the outcome in plain words, starts lowercase, and ends with the Jira key when one exists. The subject, key included, fits in 72 characters.

## Repository template

GitHub reads a template from `.github/`, the root, or `docs/` of the target repository (`pull_request_template.md` in any case, or a file under `PULL_REQUEST_TEMPLATE/`), then from the organisation's `.github` repository. When one exists, keep its headings and required lines, remove its comments, and put the header at its top: the opening sentences, Impact and Risk go in its first section. Where its first heading is an abbreviation, write a plain one such as "Summary".
