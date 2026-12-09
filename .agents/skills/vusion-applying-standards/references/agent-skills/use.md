# Use agent skills in a repository

One gesture: install the shared package, then let `pnpm install` copy the skills into `.agents/skills/`.

## Intention

**Why this standard exists:** A repository that copies skills by hand falls behind the release. The install step is the check that the skills are really there.

## Key points

**Estimated time**

< 30 minutes

### `pnpm install` runs every `prepare:*` script

The root `package.json` must contain:

```json
  {
    "scripts": {
      "prepare": "pnpm run \"/^prepare:.*/\""
    }
  }
  ```

### Mount hivemind at `knowledge/`

```bash
  git submodule add git@github.com:Inthememory/hivemind.git knowledge
  ```

  Commit `.gitmodules` and the gitlink. Check the submodule out on install:

```json
  {
    "scripts": {
      "prepare:gitsubmodules": "if [ -z \"$CI\" ] && [ -d .git ]; then git submodule update --init --recursive; fi"
    }
  }
  ```

  People and agents then read `knowledge/index.md`.

### Install the shared skills package

Install `@inthememory/agent-config` and `skills-npm` as root devDependencies. Point `skills-npm.config.ts` at the shared config:

```ts
  export { default } from '@inthememory/agent-config/skills-npm';
  ```

  Copy the skills on install:

```json
  {
    "scripts": {
      "prepare:skills-sync": "if [ -z \"$CI\" ]; then skills-npm --force --yes; fi"
    }
  }
  ```

### The skills are on disk

```bash
  pnpm install
  ls .agents/skills
  ```

  The folder must contain the skills. Ask the agent:

Read the knowledge base

```markdown
  Use vusion-using-knowledge. Read knowledge/index.md and follow the links.
  ```

  A new release arrives through Renovate: [Publish agent-config](./publish.md).

## Reference example

```text
knowledge/                         hivemind submodule
skills-npm.config.ts               points at @inthememory/agent-config
.agents/skills/                    copied on pnpm install
```

## Errors to avoid

| Error | Why it’s a problem | Prefer |
| ----- | ------------------ | ------ |
| **Copying skill files into the repository** | The copy drifts and has no version | `prepare:skills-sync` |
| **Editing the `knowledge/` submodule** | It is a pin. The change is not reviewed in hivemind | A pull request on hivemind, then move the pin |
| **Skipping `prepare`** | `.agents/skills/` stays empty | `pnpm install`, then `ls .agents/skills` |

## More information

The setup above is the agent half of the [hivemind README](https://github.com/Inthememory/hivemind/blob/main/README.md).

- [Publish agent-config](./publish.md)
