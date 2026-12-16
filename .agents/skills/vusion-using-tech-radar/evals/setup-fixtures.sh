#!/usr/bin/env bash
# Build the repositories the evals run in, one folder per case, under ${1:-/tmp/radar-evals}.
# Each has a package.json and a `knowledge/` copy of the radar of this checkout,
# except `missing-knowledge`, which has none. The `forbidden` case sets one
# product to forbidden in its copy, because the real radar has none.
set -euo pipefail

HIVEMIND=$(cd "$(dirname "$0")/../../../.." && pwd)
OUT=${1:-/tmp/radar-evals}
rm -rf "$OUT"

# fixture <name> <package.json dependencies, as JSON members>
fixture() {
  mkdir -p "$OUT/$1"
  printf '{\n  "name": "%s",\n  "private": true,\n  "dependencies": {\n    %s\n  }\n}\n' "$1" "$2" > "$OUT/$1/package.json"
}

with_radar() {
  local knowledge="$OUT/$1/knowledge"
  mkdir -p "$knowledge"
  cp "$HIVEMIND/index.md" "$HIVEMIND/CONTRIBUTING.md" "$knowledge/"
  cp -R "$HIVEMIND/tech-radar" "$knowledge/"
}

fixture forbidden '"react": "19.0.0",
    "jotai": "2.10.0"'
with_radar forbidden
recoil="$OUT/forbidden/knowledge/tech-radar/needs/app-state-manager/recoil"
sed -i.bak 's/x-hivemind-radar-level: deprecated/x-hivemind-radar-level: forbidden/; s/^description: Deprecated/description: Forbidden/; s/ is deprecated for / is forbidden for /' "$recoil/page.md"
rm "$recoil/page.md.bak"
printf '\nIts atoms corrupt state under concurrent rendering, and nobody maintains it any more.\n' >> "$recoil/page.md"
printf '# Directory Update Log\n\n## 2026-12-01\n* **Level**: deprecated → forbidden — corrupts state under concurrent rendering\n\n## 2025-10-21\n* **Initialization**: deprecated\n' > "$recoil/log.md"

fixture deprecated '"react": "19.0.0"'
with_radar deprecated

fixture off-radar '"typescript": "5.9.0"'
with_radar off-radar

fixture missing-knowledge '"drizzle-orm": "0.44.0",
    "express": "5.1.0"'

fixture audit '"react": "19.0.0",
    "recoil": "0.7.7",
    "drizzle-orm": "0.44.0",
    "kysely": "0.28.0",
    "express": "5.1.0",
    "typescript": "5.9.0"'
with_radar audit
mkdir -p "$OUT/audit/infra"
printf 'terraform {\n  required_providers {\n    aws = { source = "hashicorp/aws" }\n  }\n}\n\nprovider "aws" {\n  region = "eu-west-1"\n}\n' > "$OUT/audit/infra/main.tf"
printf 'FROM node:22-alpine\nWORKDIR /app\nCOPY . .\n' > "$OUT/audit/Dockerfile"

fixture control-recommended '"typescript": "5.9.0"'
with_radar control-recommended

echo "Fixtures ready in $OUT"
