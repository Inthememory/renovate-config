// Renovate builds `dist/` with declarations for some modules only. These two are
// the ones the minimum-release-age spec needs and that ship none.

declare module 'renovate/dist/util/package-rules/index.js' {
  export function applyPackageRules<T extends object>(config: T, stageName?: string): Promise<T>;
}

declare module 'renovate/dist/workers/repository/process/lookup/filter-checks.js' {
  export function filterInternalChecks(
    config: object,
    versioningApi: unknown,
    bucket: string,
    sortedReleases: Array<{ releaseTimestamp: string | undefined; version: string }>,
  ): Promise<{
    pendingChecks: boolean;
    pendingReleases: Array<unknown>;
    release?: { version: string };
  }>;
}
