# Flux Helm charts and OCI repositories: 7-day cooldown, one PR each

Flux `HelmRelease` charts and `OCIRepository` sources are deployed straight to clusters, so we want the newest version that has been public for more than seven days, and one reviewable pull request per resource.

The `flux` preset sets `minimumReleaseAge` to `7 days` for `flux` manager updates on the `helm` and `docker` datasources, and turns off `separateMajorMinor`, `separateMinorPatch` and `separateMultipleMajor` for them. Renovate's default `internalChecksFilter` is `strict`, so it proposes the newest version that already passed the age gate instead of waiting for the latest one. Major, minor and patch bumps of the same chart or image therefore land in one branch.

The rule is opt-in and must be extended after `default`, because it overrides the security preset's 2-day cooldown. The preset does not set `flux.managerFilePatterns`. That array is mergeable: a repository value is concatenated with the preset, so it cannot replace a pattern chosen here. The `flux` manager still reads `gotk-components.yaml` by default. The repository adds the files it wants scanned.

```json title="renovate.json"
{
  "extends": [
    "github>Inthememory/renovate-config:default",
    "github>Inthememory/renovate-config//preset/flux"
  ],
  "flux": {
    "managerFilePatterns": ["/(^|/)apps/flux-catalog/.+\\.ya?ml$/"]
  }
}
```

## Considered Options

- Apply the 7-day cooldown to every `flux` update — rejected: `GitRepository` and system manifest updates are not Helm or OCI artifacts, and digest updates have no release timestamp ([ADR 0003](0003-digest-updates-release-age.md)).
- Match on `depTypes` (`HelmRelease`, `OCIRepository`) — rejected: datasources are the stable contract, and they also cover Helm charts pulled from OCI registries.
- Group the updates under one `groupName` — rejected: that opens one PR for all resources, the opposite of the goal.
- Set `managerFilePatterns` to every YAML file and let a repository override the path — rejected: `managerFilePatterns` is concatenated, so the wide pattern would keep matching every YAML file.

## Consequences

- A chart or image released less than seven days ago is never proposed.
- An `OCIRepository` is updated from `ref.tag` and `ref.digest` together. The tag bump waits seven days and rewrites the digest in the same pull request. A new digest on the same tag is ignored: republishing a tag is unreviewed content, and the pinned digest stays until the tag itself changes.
- `GitRepository` and system manifest updates keep the default cooldowns.
