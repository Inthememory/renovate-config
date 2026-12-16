# Worked example

A pull request body written with [`assets/template.md`](../assets/template.md). The change is a real one: [#524](https://github.com/Inthememory/hivemind/pull/524), which publishes the `clients/` folder on the documentation site.

- The opening sentences name the site, the section and the login, never a file.
- The change is a file layout, so the picture is a `diff` of the shape that already exists. It carries the file names the sentences leave out.
- The sentences already place the change, so the body has no "How this works" line.
- Risk is low because a revert removes the section and nothing is stored. The research notes stay unpublished, so that is what it leaves out.
- The page appearing is the only behaviour change, and Evidence shows it, so the body has no before and after table. No internal term or acronym is left, so it has no glossary.

````markdown
## Summary

Client profiles were missing from the documentation site, so people who read every other page had to open the repository to read them. This pull request publishes them in a new Clients section, behind the same login as the rest of the site. Anyone who can sign in can now read a client profile.

```diff
 apps/site/
 ├── astro.config.mjs            # processedDirs
+│                               #   + '../../clients'
 ├── src/content.config.ts       # docs collection
+│                               #   + clients/**/*.md
 └── src/sidebar.mjs
+    └── buildClientsSidebar()   # new "Clients" section
 standards/docs/adr/
+├── 0009-…                      # the bundle covers clients/
+└── 0016-…                      # the section is published
 clients/unfi.md
+    # two links to research/ become plain text
```

**Impact:** everyone who can sign in to the documentation site sees a new Clients section. The profiles were already readable in the repository.

**Risk:** low. Easy to walk back: revert this pull request and the section leaves the site, with nothing stored to clean up. The research notes stay unpublished, so the two links from a profile to them become plain text.

## Evidence

- **Before:** the site build has no `/clients/unfi/` page.
  **After:** the site build produces `/clients/unfi/`.

```text
make lint     → passes
site tests    → 47 pass
site build    → /clients/unfi/ generated
```
````
