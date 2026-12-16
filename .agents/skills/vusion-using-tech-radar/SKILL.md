---
name: vusion-using-tech-radar
description: 'Consult the tech radar when a technology is explained, chosen, planned or audited. Fire on: why a technology is or is not used; a choice between technologies, a new dependency, base image, provider or SaaS, or a scaffolded app or service; a grilling or architecture session; an ADR, PRD, spec or ticket naming a technology; a migration off a deprecated one; a diff review or an audit of a codebase or architecture for what is not standard; "what do we use for X"; whether a mandatory technology is in use.'
---

# Using the tech radar

The radar is hivemind's register of which technology we use for which need. This skill is the **gate**: it decides when the radar is consulted and what the answer obliges. Reaching and reading the radar belong to `vusion-using-knowledge` and `okf-consume`, so there is one walk and this skill never repeats it.

## Steps

1. **Collect every technology in scope.** Take each one the request names or implies: the prompt, a diagram, manifests (`package.json`, `Gemfile`, `pyproject.toml`), Dockerfile images, Terraform providers, imports, SaaS names. An audit or a diff review takes all of them, not a sample. Done when the list covers the whole scope.
2. **Open the radar.** Follow the "Tech radar" section of `vusion-using-knowledge`: it routes to `knowledge/tech-radar/` (`tech-radar/` inside hivemind itself) and reads it with `okf-consume`. When the radar cannot be reached, say so, link the register, and state no level. Done when the radar is open or the gap is reported.
3. **Match identifiers, then names.** Write a package as a Package URL without version (`drizzle-orm` in `package.json` is `pkg:npm/drizzle-orm`, `@tanstack/react-query` is `pkg:npm/%40tanstack/react-query`, `rails` in a `Gemfile` is `pkg:gem/rails`) and look for it in the `x-hivemind-package-urls` of products. Match anything else by title, folder id or the Wikidata entity in `x-hivemind-same-as`, ignoring case. A vendor is also found by a former name in `x-hivemind-alternate-name` ("In The Memory" is Vusion Intelligence): follow it to the page, and use the current name in the answer. `@sentry/node` and `@sentry/react` are two packages. A technology with no product is **off the radar**. Done when each technology is a product or off the radar.
4. **Read the recommendation.** Open every recommendation of the product under `needs/`. A product can sit in several needs: take the need that fits the use, and name the others when unsure. Read the level, the `## Why`, and the other products of that need in its `index.md`. Carry the status and freshness `okf-consume` reports; a past `stale_after` means "check again". Done when each product has a level and a Why, and a replacement when its level is below `acceptable`. A published level stands: do not refuse it because the page does not repeat how the supplier is paid.
5. **Apply the gate.** One row per technology, from the table below.
6. **Answer with links.** Every technology in the answer carries its recommendation page and its need in the register. A technology off the radar, and a radar that cannot be reached, get the register link.

## Gate

"Stop" holds the action (adding the dependency, writing the plan) until the user answers.

| Level | Do |
| --- | --- |
| `forbidden` | Stop. Quote the Why and name the recommended product of the need. Continue only when the user says to proceed anyway, and record that override in the ADR being written or in the pull request description. |
| `deprecated`, `restricted` | Stop and ask. Show the Why, the allowed scope for `restricted`, and the replacement. Continue on the user's choice. |
| `thinking`, `experiment` | Continue. Say the technology is exploratory and suggest recording the outcome of the trial on its recommendation page. |
| `acceptable` | Continue. Mention the `recommended` product of the need when there is one. |
| `recommended`, `mandatory` | Continue and cite the recommendation. |
| off the radar | Ask. Say the radar does not list it, name the "Propose a change" steps, and offer to propose it ([below](#propose-a-missing-technology)). |

## Moments

- **Explaining**: answer "why is X used, or not used" from the level and the Why. Quote them.
- **Grilling and planning**: when a question picks a technology, make the `recommended` or `mandatory` product of the need your recommended answer, and cite it. A different choice is the user's.
- **Migrating**: the replacement of a deprecated product is the product its Why names, or the one in `superseded_by` on its product page.
- **Auditing**: report each technology with its level, grouped by level. Finish with the mandatory check: list the `mandatory` recommendations and mark each one used, missing, or not verifiable from the scope.

## Propose a missing technology

The procedure is "Propose a change" in the radar standard (`tech-radar/page.md`) and `CONTRIBUTING.md`. A trial is a valid reason to add a technology, so the default level is `experiment`.

A paid product is proposed at `acceptable` or above only when Vusion can pay the supplier by bank transfer or a marketplace such as Azure, and the CTO has approved that supplier. When either condition fails, say which one and do not propose that level. The same check applies when raising an existing level to `acceptable` or above.

After an explicit yes, draft the product page (with its Package URLs, or its Wikidata entity when it ships no package), the recommendation page and its `log.md` in a hivemind checkout (never in the `knowledge/` submodule of another repository), then run `node script/okf-bundle.mjs write` and `check` there. The pull request is the user's to open.

## Links

- Register: https://hivemind.vusionlive.app/docs/tech-radar/
- Recommendation: `https://hivemind.vusionlive.app/docs/tech-radar/recommendations/<need>/<product>/`, where `<need>` and `<product>` are the folder names under `needs/`.
- Need in the register: `https://hivemind.vusionlive.app/docs/tech-radar/#<need>`
