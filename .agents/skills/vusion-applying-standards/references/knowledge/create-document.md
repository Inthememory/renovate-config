# Create a new knowledge document

## Intention

**Why this standard exists:** Agents and people invent a new frontmatter key each time they need a fact: `vendor`, `maker`, `parent`, `aliases`, `wikidata`. Each one is a second name for a thing the bundle already says, so readers and tools must learn them all, and a query for one misses the other. The bundle is a graph, and a graph needs one name per relation. schema.org already names most of them, so this standard borrows its names and keeps the list closed.

## Key points

### A concept is a node, a key is a property

The page is the node. Its <code>type</code> is its class (<code>Radar Vendor</code>, <code>Radar Product</code>). A frontmatter key is a property of that node. A value that is the path of another concept is an <b>edge</b>; any other value is a <b>literal</b>. A fact about a company or a product belongs on the node of that company or product, never copied onto a page that mentions it.

### Name the property after a schema.org term

Look for the term at <a href="https://schema.org">schema.org</a> first (<code>manufacturer</code>, <code>parentOrganization</code>, <code>alternateName</code>, <code>sameAs</code>, <code>logo</code>). Write it in kebab-case with the prefix <code>x-hivemind-</code>: <code>x-hivemind-parent-organization</code>. OKF 0.3 asks that a custom key start with <code>x-</code>, so a later OKF version cannot give it another meaning. When no schema.org term fits, use another published standard (Package URL, Wikidata), then a local name, and say in the table why.

### The type's schema is the vocabulary

Each type that carries graph properties has a JSON Schema in <code>.okforest/types/</code> (<code>radar-vendor.schema.json</code> for <code>Radar Vendor</code>). The schema says which properties the type has, the shape of each value, and which are required. The table below shows the same list. A key that is not in the schema fails <code>node script/okf-bundle.mjs check</code> with the property to use. To add one, add it to the schema and a row here in the same pull request. A test fails when the two disagree, or when the radar reads a key that is not in a schema.

### An edge is a bundle path

An edge value starts with <code>/</code> and names an existing concept file, such as <code>/tech-radar/vendors/vusion/page.md</code>. It is not a bare id, a title or a URL. Renaming the folder then breaks the check instead of leaving a dead reference.

### A rename keeps the node

When an organization changes its name, keep its page and its path. The current name is the <code>title</code>. Each former name goes to <code>x-hivemind-alternate-name</code> with <code>until</code>, the instant it stopped being used. Do not create a page for a name that no longer exists, and do not move products to a new page.

## Reference

| Property | Term | Kind | On | Meaning |
| --- | --- | --- | --- | --- |
| `x-hivemind-agent-reference` | `local` | literal | Principle, Standard | How this page becomes reference files for coding agents: none (it does not), auto (generated from the page), or declared (written by hand). |
| `x-hivemind-alternate-name` | [`schema:alternateName`](https://schema.org/alternateName) | literal | Radar Vendor | Former names of the organization, each `{ name, until }`; `until` is the instant the name stopped being used. |
| `x-hivemind-item-reviewed` | [`schema:itemReviewed`](https://schema.org/itemReviewed) | edge | Radar Recommendation | The product a recommendation rates. |
| `x-hivemind-logo` | [`schema:logo`](https://schema.org/logo) | literal | Radar Product, Radar Vendor | Path of the logo file, relative to the page. |
| `x-hivemind-manufacturer` | [`schema:manufacturer`](https://schema.org/manufacturer) | edge | Radar Product | The organization that makes the product. |
| `x-hivemind-package-urls` | [`purl`](https://github.com/package-url/purl-spec) | literal | Radar Product | The packages of the product, as package URLs (ECMA-427) without a version. |
| `x-hivemind-parent-organization` | [`schema:parentOrganization`](https://schema.org/parentOrganization) | edge | Radar Vendor | The organization this one is a part of, such as a business unit of a group. |
| `x-hivemind-radar-in-use-by` | `local` | literal | Radar Recommendation | The teams that use the technology, each written `team:<slug>`. |
| `x-hivemind-radar-level` | `local` | literal | Radar Recommendation | How strongly the radar recommends the product for the need. |
| `x-hivemind-radar-quadrant` | `local` | literal | Radar Need | The quadrant of the tech radar this need sits in. |
| `x-hivemind-same-as` | [`schema:sameAs`](https://schema.org/sameAs) | literal | Radar Product | The Wikidata entity URL of the product. |
| `x-hivemind-steward` | `local` | literal | Radar Product | The team responsible for the product in the company, written `team:<slug>`. |
| `x-hivemind-tlp` | `local` | literal | ADR, Context Map, Glossary, Guide, Note, Pattern, PRD, Principle, Radar Need, Radar Product, Radar Recommendation, Radar Vendor, Runbook, Standard | Who may read this page, as a FIRST Traffic Light Protocol 2.0 label, and how far you may share what it says. |

The keys OKF already defines stay as they are: `type`, `title`, `description`, `status`, `generated`, `resource`, `sources`, `tags`, `stale_after`, `superseded_by`, `okf_version`. The site reads `x-astro-slug` and `x-starlight-sidebar`. `context` and `related` stay unprefixed ([ADR 0014](../../docs/adr/0014-name-graph-properties-after-schema-org.md)).

## Errors to avoid

## More information

### Add a property

1. Search schema.org, then Wikidata properties, then other published standards, for a term with the same meaning. Read its definition and its expected type before you decide.
  2. Pick the name: `x-hivemind-` plus the term in kebab-case (`x-hivemind-date-founded`). Use `x-hivemind-radar-` plus a word only for a notion of the radar that no standard names.
  3. Add the property to that type's schema in `.okforest/types/<type>.schema.json`: its JSON type, a `pattern` when the value has a shape, `x-hivemind-term`, a `description` a reader of the page understands, a `$comment` with the reasons for maintainers (such as why no schema.org term fits), an `x-hivemind-values` entry with a `title` and a `description` for each value of an `enum`, and for an edge `x-hivemind-edge` with the folder it points under. List the wrong names you expect as `x-hivemind-aliases`, so the check can name the right one. A property two types share is written in both schemas.
  4. Add the row to the table above.
  5. Run `node --test script/` and `node script/okf-bundle.mjs check`.

### Why schema.org

It is the widest shared vocabulary for things and relations between them, it is maintained, and it is the one a language model already knows. Wikidata gives the identifier of an entity (<code>x-hivemind-same-as</code>) and the date qualifiers (<code>until</code>) this bundle borrows. The alternative, a vocabulary we grow ourselves, is what the bundle had before: one key per tool.

### Who enforces it

<code>okforest/type-schema</code> checks each page against its type's schema: the key is one the type has, and the value has the schema's shape. <code>hivemind/graph-vocabulary</code> adds what a schema cannot see: it names the property to use for a known synonym, it says which type a property belongs on, and it checks that an edge names a file that exists. The radar package reads the same keys; its tests fail when it reads one that is not in a schema. The skill <code>vusion-using-knowledge</code> tells agents to read this page before they name a property.
