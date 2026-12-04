# Choose the right name (variable, type, class, etc.)

Good names make code easy to reason about. Poor naming slows delivery and makes maintenance and evolution costly.

## Intention

**Why this standard exists:** To optimize code for the reader—another teammate or yourself in six months. Names are part of the design; they should reflect intent clearly and consistently.

> *There are only two hard things in Computer Science: cache invalidation and naming things.*
> — Phil Karlton

**Requirements**

Use **English** for names and technical vocabulary (avoid *franglish* or approximate translations).

## Key points

**Estimated time**

About 1 minute for a local rename; up to ~30 minutes when you need to research domain vocabulary or align with an external standard.

### Self-explanatory

- Prefer names that state *what* something is or *what* it does without reading the implementation.
    - If a name needs a comment to be understood, consider renaming.
  - Avoid abbreviations or acronyms unless they are very common and universally understood.

  **Exception — `_` as a parameter:** In some languages or pipeline-style code, `_` is tolerated for a “passed-through” or ignored first argument (e.g. unary callbacks). It is not encouraged; explicit names are still preferred when they add clarity. See the first FAQ under [More information](#-more-information) below.

### Concise

Shorter names are often easier to scan, but never at the expense of meaning. If the “right” name is very long, treat that as a design smell: simplify the abstraction first.

  If a long name is still justified after that, prefer **clarity over brevity**.

### aA Right casing

Wrong casing hurts discoverability and can hide bugs. Follow the language and project style guide for identifiers.

  **Acronyms:** Use the idiomatic rules of each language (do not invent ad-hoc “Title Case” for acronyms inside identifiers).

  | Context | Case rule | PascalCase example | camelCase example | Common mistake |
  | ------- | --------- | ------------------ | ----------------- | -------------- |
  | JavaScript / TypeScript (strict acronym style) | Treat acronym as one unit | `HTMLView` | `htmlView` | `HtmlView` |
  | Ruby (same idea) | Treat acronym as one unit | `HTMLView` | `htmlView` | `HtmlView` |

  For formatting (quotes, semicolons, Prettier, etc.), see the [*TypeScript style guide*](./typescript-style-guide.md). Identifier **casing** and **acronyms** stay in this standard.

### Avoid plurals in names

Prefer **singular** when the plural does not add information:

  - **Directories / categories:** The folder is a *kind* of thing (`user`, `invoice`), not “many users” by virtue of its name.
  - **Modules:** A module usually defines a *type* or *area*; functions inside may handle one or many instances—plural module names often confuse that.
  - **Consistency:** A simple “default to singular” rule scales better than mixing pluralization rules.

  When you mean a **collection**, say so explicitly: `PersonList`, `PersonGroup`, `KPIList`, `ButtonGroup`, etc., instead of overloading plurals (especially with acronyms and compound words).

  [Additional rationale](#-reference-example)

### Use existing standards

Most concepts already have established names in the domain, in public schemas, or in well-known APIs. Reuse that vocabulary instead of inventing parallel terms—easier onboarding and fewer mismatches with data models and integrations.

  [Further references](#more-naming-resources)

## Reference example

**Type vs collection**

| Situation | Prefer | Avoid |
| --------- | ------ | ----- |
| Single record type | `Person` | `Persons` (as the type name) |
| Several people in one structure | `PersonList`, `PersonGroup`, … | `Persons` (ambiguous) |
| UI grid of KPI entities | `KPIGrid`, `KPIList` (singular *KPI* in the compound) | `KPIsGrid`, `kpis` (awkward plural + acronym) |
| View backed by HTML | `HTMLView` / `htmlView` (per language rules) | `HtmlView` (non-standard acronym casing in strict JS/TS style) |

**Pipeline with tolerated `_` (illustrative only):**

```ts
export const doubledLengths = ['foobar']
  .map((_) => `${_}baz`)
  .map((_) => _.length)
  .map((_) => _ * 2);
```

Prefer named parameters where each step has a distinct meaning.

## Errors to avoid

Renaming fields in **databases** and **public APIs** is expensive. Invest extra time up front; migrations and client breakage are costly.

| Error | Why it’s a problem | Prefer |
| ----- | ------------------ | ------ |
| **Franglish or sloppy translation** | Readers guess wrong meaning; mismatches with English docs and APIs | Correct English domain terms |
| **`kpis`, `KPIsGrid`** | KPI plural is awkward; “grid of KPI” is clearer with singular *KPI* in the compound | `KPIGrid`, `KPIList`, or domain-specific names |
| **`type Persons` for one person shape** | Name suggests a collection, not a single entity | `Person` for one record type; `PersonList` / `PersonGroup` for collections |
| **`HtmlView` in strict JS/TS acronym style** | Inconsistent with language conventions; hurts search and reviews | `HTMLView` / `htmlView` per style guide |
| **Plural module or folder names “because there are many files”** | Suggests runtime multiplicity, not structure | Singular category or domain name unless the name truly denotes a set |

## More information

### Why is `_` tolerated as a short argument?

Most of the time, explicit names win. In chained pipelines or unary callbacks, some codebases use `_` when the value is only forwarded or the name would repeat without adding information. Use sparingly and only where the team already recognizes the convention.

### Which case should I use in code?

Follow the project formatter and the [*TypeScript style guide*](./typescript-style-guide.md).

### Why avoid plurals?

- **Easy to mistype:** One `s` can separate `Button` and `Buttons` and hide bugs.
  - **Irregular or confusing forms:** *data/datum*, *baby/babies*, *scenario/scenarios*—mixed with `class` vs table naming, it gets messy.
  - **Acronyms:** `KPIs` is worse than a named collection such as `KPIList`.
  - **Compounds:** `VisibleItemsTabsButton` is harder to parse than a singular, explicit compound such as `VisibleItemTabButton`.

### What are permitted common acronyms and abbreviations?

Use **commonly accepted** short forms when they are widely understood among software developers—do not invent project-specific abbreviations.

  **Well-known word abbreviations** — prefer the short form over the full spelling:

  | Prefer | Not |
  | ------ | --- |
  | `config` | `configuration` |
  | `id` | `identifier` |
  | `info` | `information` |
  | `spec` | `specification` |
  | `stats` | `statistics` |

  **Commonly accepted acronyms and short forms** —
  - Web domain (API, CSS, HTML, etc.)
  - Unit (km, px, etc.)
  - Date (UTC, ISO, etc.)
  - Time (ms, s, etc.)
  - Currency (USD, EUR, etc.)

  **Unit abbreviations** — for quantities, use standard unit suffixes as in [AIP-141](https://google.aip.dev/141), for example `distance_km` (not `distance_kilometers`) and `width_px` (not `width_pixels`).
