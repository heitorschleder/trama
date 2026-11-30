#!/bin/sh
# Packs the package, installs the tarball into a throwaway copy of test/fixtures/consumer and checks
# that it type-checks and renders there. Run after `npm run build`.
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

tarball=$(cd "$root" && npm pack --silent --pack-destination "$work")
cp -R "$root/test/fixtures/consumer/." "$work/app"
cd "$work/app"
react=$(node -p "require('$root/package.json').devDependencies.react")
npm install --silent --no-audit --no-fund "$work/$tarball" "react@$react" "react-dom@$react" \
  "@types/react@$(node -p "require('$root/package.json').devDependencies['@types/react']")" \
  "typescript@$(node -p "require('$root/package.json').devDependencies.typescript")"
npx tsc -p tsconfig.json
node render.mjs
