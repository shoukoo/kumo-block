#!/usr/bin/env bash
# Usage: scripts/release.sh [new-version]
#   scripts/release.sh          release the version already in manifest.json
#   scripts/release.sh 0.2.0    bump to 0.2.0, then release
set -euo pipefail
cd "$(dirname "$0")/.."

[ -f .env ] || { echo "Missing .env: run 'cp .env.example .env' and add your AMO API keys." >&2; exit 1; }
[ -z "$(git status --porcelain)" ] || { echo "Commit or stash your changes first." >&2; exit 1; }

if [ $# -ge 1 ]; then
  VERSION="$1"
  node -e '
    const fs = require("fs");
    for (const f of ["manifest.json", "package.json"]) {
      const j = JSON.parse(fs.readFileSync(f));
      j.version = process.argv[1];
      fs.writeFileSync(f, JSON.stringify(j, null, 2) + "\n");
    }' "$VERSION"
  git commit -qam "Release $VERSION"
fi
VERSION="$(node -p 'require("./manifest.json").version')"

if git rev-parse -q --verify "refs/tags/v$VERSION" >/dev/null; then
  echo "v$VERSION was already released. Pass a new version, e.g. scripts/release.sh 0.2.0" >&2
  exit 1
fi

echo "==> Lint"
npm run -s lint

echo "==> Build dist/kumo-block-$VERSION.xpi"
npm run -s build

echo "==> Publish v$VERSION to addons.mozilla.org"
npm run -s publish

git tag "v$VERSION"
echo "==> Done. Tagged v$VERSION. Review status: https://addons.mozilla.org/developers/addons"
