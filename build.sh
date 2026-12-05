#!/usr/bin/env bash
set -euo pipefail

rm -rf _site
mkdir -p _site
cp index.html _site/index.html
cp robots.txt _site/robots.txt
cp sitemap.xml _site/sitemap.xml
cp google*.html _site/ 2>/dev/null || true

for dir in *-template; do
  if [ -f "$dir/package.json" ]; then
    echo "=== Building $dir ==="
    (
      cd "$dir"
      if [ ! -d "node_modules" ]; then
        npm install --legacy-peer-deps --no-audit --no-fund
      fi
      npx vite build --base="/$dir/"
    )
    mkdir -p "_site/$dir"
    cp -r "$dir/dist/." "_site/$dir/"
    if [ -d "$dir/screenshots" ]; then
      mkdir -p "_site/$dir/screenshots"
      cp -r "$dir/screenshots/." "_site/$dir/screenshots/"
    fi
    if [ -f "$dir/prompt.md" ]; then
      cp "$dir/prompt.md" "_site/$dir/prompt.md"
    fi
  fi
done

echo "=== Build complete: _site/ ready ==="
