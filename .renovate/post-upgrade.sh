#!/bin/sh
# Renovate post-upgrade hook (see docs/adr/0004-post-upgrade-hook-convention.md).
# Regenerates the synced skills when @inthememory/agent-config or skills is upgraded.
set -eu

fail() {
  echo "post-upgrade: $*" >&2
  exit 1
}

# Print the number of upgrades whose depName is exactly @inthememory/agent-config or skills.
# Exits non-zero when $1 is not a JSON array.
count_skills_upgrades() {
  if command -v jq >/dev/null 2>&1; then
    jq -e 'if type == "array" then map(select(.depName == "@inthememory/agent-config" or .depName == "skills")) | length else error("not an array") end' "$1"
  elif command -v node >/dev/null 2>&1; then
    node -e '
      const upgrades = JSON.parse(require("node:fs").readFileSync(process.argv[1], "utf8"));
      if (!Array.isArray(upgrades)) throw new Error("not an array");
      console.log(upgrades.filter((u) => u && ["@inthememory/agent-config", "skills"].includes(u.depName)).length);
    ' "$1"
  else
    fail "jq or node is required to read $1"
  fi
}

# Print the packageManager field of the package.json given as $1.
read_package_manager() {
  if command -v jq >/dev/null 2>&1; then
    jq -r '.packageManager // ""' "$1"
  elif command -v node >/dev/null 2>&1; then
    node -e 'console.log(JSON.parse(require("node:fs").readFileSync(process.argv[1], "utf8")).packageManager ?? "")' "$1"
  else
    fail "jq or node is required to read $1"
  fi
}

# Succeed only for an exact MAJOR.MINOR.PATCH version.
is_exact_version() {
  case "$1" in
    '' | *[!0-9.]* | *..* | .* | *.) return 1 ;;
  esac
  [ "$(printf '%s' "$1" | tr -cd '.' | wc -c)" -eq 2 ]
}

[ -n "${RENOVATE_POST_UPGRADE_COMMAND_DATA_FILE:-}" ] \
  || fail "RENOVATE_POST_UPGRADE_COMMAND_DATA_FILE is not set"
[ -f "$RENOVATE_POST_UPGRADE_COMMAND_DATA_FILE" ] \
  || fail "data file not found: $RENOVATE_POST_UPGRADE_COMMAND_DATA_FILE"

matches=$(count_skills_upgrades "$RENOVATE_POST_UPGRADE_COMMAND_DATA_FILE" 2>/dev/null) \
  || fail "invalid JSON upgrade array in $RENOVATE_POST_UPGRADE_COMMAND_DATA_FILE"

if [ "$matches" -eq 0 ]; then
  exit 0
fi

cd "$(dirname "$0")/.."

node_version=$(awk '$1 == "nodejs" { print $2; exit }' .tool-versions)
is_exact_version "$node_version" || fail "no exact nodejs version in .tool-versions"

package_manager=$(read_package_manager package.json 2>/dev/null) \
  || fail "cannot read the packageManager field of package.json"
pnpm_version=${package_manager#pnpm@}
pnpm_version=${pnpm_version%%+*}
case "$package_manager" in
  pnpm@*) ;;
  *) pnpm_version= ;;
esac
is_exact_version "$pnpm_version" \
  || fail "no exact pnpm version in the packageManager field of package.json"

install-tool node "$node_version"
install-tool pnpm "$pnpm_version"

pnpm install --frozen-lockfile --ignore-scripts
pnpm run skills:sync
