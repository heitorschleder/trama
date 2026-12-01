#!/bin/sh
# Builds the package and drops the tarball into <app-dir>/vendor/, replacing any older Trama tarball
# there. The apps install Trama from that file (the package is not published).
#   npm run vendor -- ../prosa/apps/web
set -eu
if [ $# -ne 1 ] || [ ! -f "$1/package.json" ]; then
  echo "usage: npm run vendor -- <app directory with a package.json>" >&2
  exit 64
fi
root=$(cd "$(dirname "$0")/.." && pwd)
app=$(cd "$1" && pwd)
mkdir -p "$app/vendor"
(cd "$root" && npm run --silent build >/dev/null)
rm -f "$app"/vendor/heitorschleder-trama-*.tgz
tarball=$(cd "$root" && npm pack --silent --pack-destination "$app/vendor")
echo "vendor/$tarball written. In $app run:"
echo "  npm install ./vendor/$tarball"
