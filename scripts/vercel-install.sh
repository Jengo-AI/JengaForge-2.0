#!/bin/sh
set -eu
# Some clean Vercel workers supply a dependency-cache symlink before it exists.
# Only remove a dangling link in the checkout; never remove an existing cache.
if [ -L node_modules ] && [ ! -e node_modules ]; then
  unlink node_modules
fi
mkdir -p node_modules
exec npx --yes bun@1.4.5 install --frozen-lockfile --ignore-scripts
