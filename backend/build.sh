#!/bin/sh
# Build the single-file Worker bundle the estate deploy path
# uploads (cf-worker-deploy.py takes one module file). The
# bundle inlines src/worker.js + src/core.js + the client
# governor/dials modules it imports — one governor semantics,
# client and server, by construction.
set -e
cd "$(dirname "$0")"
mkdir -p dist
npx --yes esbuild src/worker.js --bundle --format=esm --platform=neutral \
  --outfile=dist/worker.js
node --check dist/worker.js
echo "dist/worker.js built: $(wc -c < dist/worker.js) bytes, syntax OK"
