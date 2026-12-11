# Integrate with a short-lived branch

One trunk, short branches, frequent merges. The daily flow is a short-lived branch and a pull request—not a long-lived feature branch, and not GitFlow.

## Intention

**Why this standard exists:** So that `main` stays the only integration line and stays releasable. Long-lived branches and a second "development" line hide conflict until merge day and leave the team integrating in the dark. Trunk-Based Development with short-lived branches keeps integration continuous and the reviewable unit small.

## Key points

### One trunk: `main` is the only integration branch

Start from current `main` and merge back to `main`. There is no `develop` line and no feature branch that lives as a second trunk. Every change lands on the same line the team releases from.

### Short-lived branch: one change, merge the same day (two days max)

The branch carries one change. Merge it the same day when you can; two days is the ceiling. Delete the branch after merge. Do not reuse it. Age is the smell that the change was too large or unfinished work was left on a releasable path.

### Pull request: review and green CI before merge

Open a pull request for every short-lived branch. Review and green CI run before the merge. A red or unfinished change does not land on `main`. Commit messages stay on the [Commit](./commit.md) standard, and the pull request title follows the [Pull request](./pull-request.md) standard.

### Data platform production follows `main`

A data platform change is tested on the staging environment. Production changes only when a code owner merges it to `main`. A branch that is not `main` does not change production. The rule is [Staging and production](../../../data-platform/staging-and-production.md).

### Split when it will not fit: slice or keep unfinished work off trunk

A change that cannot merge inside the short window is sliced into smaller merges, or unfinished work is kept off the releasable path (behind a flag or behind an incomplete surface the product does not yet expose). The branch does not age while the team waits for a big bang.

## Reference example

Below is one **good day** on trunk. Two short branches leave `main` and return the same day.

```text
main  ●────●────────────●────────────●────►
       \    \          /            /
        \    ●──●─────●  PR #2     /
         \   feat/rate-limit      /
          ●──●────●──────────────●  PR #1
          fix/login-typo
                 ▲                    ▲
                 │                    └── Branch deleted after merge
                 └── Same-day merge; CI green; review done
```

1. Branch from current `main`.
2. Make one change; keep commits on the [Commit](./commit.md) standard.
3. Open the pull request; wait for review and green CI.
4. Merge to `main`; delete the branch.

## Errors to avoid

| Error | Why it’s a problem | Prefer |
| ----- | ------------------ | ------ |
| **Long-lived feature branch (days or weeks)** | Conflicts pile up; review grows unreadable; trunk stays blind | Split the work; merge within a day, two days at most |
| **GitFlow (`develop` + release trains for daily work)** | Two integration lines; daily work waits for a train | One trunk: branch from `main`, merge to `main` |
| **Branch kept or reused after merge** | Stale history; next change inherits noise | Delete after merge; open a new branch for the next change |
| **Pull request left open until the diff rots** | Review cost rises; conflicts return | Merge the same day, or close and re-slice |
| **Merge that leaves `main` unreleasable** | Trunk is the release line; a broken trunk blocks everyone | Land only when CI is green and the product path stays releasable |

## More information

### What about committing straight to trunk?

Committing straight to trunk is the other published Trunk-Based Development style. Here it is the exception: review goes through a pull request, so the default flow is a short-lived branch.

### What about a release line or a hotfix?

When a release line is needed, cut it from `main` and take only fixes onto it. A hotfix uses the same short-lived branch pattern back onto the line that needs the fix (and onto `main` when the fix must live there too).
