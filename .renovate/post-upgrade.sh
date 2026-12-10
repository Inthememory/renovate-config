#!/bin/sh
# Refresh the committed skills after every Renovate update.
# mise installs Node from .tool-versions and pnpm from package.json.
# skills sync freezes skills-lock.json whenever CI is set, and Renovate sets CI=true
# for every command, so the sync asks for the lock update explicitly.
set -eu

cd "$(dirname "$0")/.."

install-tool mise latest
export MISE_IDIOMATIC_VERSION_FILE_ENABLE_TOOLS=pnpm
mise install
mise exec -- pnpm install --frozen-lockfile --ignore-scripts
mise exec -- pnpm run skills:sync --no-frozen-lockfile
