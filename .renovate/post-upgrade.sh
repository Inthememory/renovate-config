#!/bin/sh
# Refresh the committed skills after every Renovate update.
# mise installs Node from .tool-versions and pnpm from package.json.
set -eu

cd "$(dirname "$0")/.."

install-tool mise latest
export MISE_IDIOMATIC_VERSION_FILE_ENABLE_TOOLS=pnpm
mise install
mise exec -- pnpm install --frozen-lockfile --ignore-scripts
mise exec -- pnpm run skills:sync
