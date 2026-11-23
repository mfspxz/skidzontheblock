#!/bin/sh
# Deploy skidz-governor (the flagship block) the estate way:
# build the bundle, then ONE cf-worker-deploy.py run declaring
# the Worker's whole settings surface — D1, the ZoneRoom
# Durable Object binding, the v1-zones migration, every var,
# and the operator secret BY NAME: the helper verifies it
# exists live, then omits it from the upload, which the API
# preserves (a secret entry without its value is refused,
# error 10021; the value itself never passes through a
# deploy — set/rotate it only through set-secret.py).
#
# The migration is declared permanently: the helper sees
# ZoneRoom already namespaced under this script and skips the
# step, so this command is the deploy on first run and every
# redeploy alike. Values mirror the live settings (read back
# 2026-11-23, Wave 13) — change config HERE, never by one-off.
set -e
cd "$(dirname "$0")"
sh build.sh
python3 "$HOME/workspace/skills/cloudflare/bin/cf-worker-deploy.py" \
  --script skidz-governor \
  --file dist/worker.js \
  --account 243aabef9144fd3b8dd334cb19319e75 \
  --compat-date 2024-11-01 \
  --d1 39e813dd-93e4-4540-a382-3b8d959645cc:DB \
  --do ZONE:ZoneRoom \
  --migration v1-zones:ZoneRoom \
  --var RATE_LIMIT_MAX=120 \
  --var RATE_LIMIT_WINDOW_S=60 \
  --var STORE_PAYMENT_PROVIDER=none \
  --var BLOCK_ID=flagship \
  --var 'BLOCK_NAME=SkidZ Flagship — DTES' \
  --var OPERATOR_KEY_ID=75ccedf234d3b665 \
  --var OPERATOR_PUBLIC_KEY=8vwkDLshxDdbSTpsu_p7N_J-g1khdakxg67OiSshb18 \
  --var 'FEDERATION_PEERS=[{"blockId": "gastown", "name": "Gastown (operator test block)", "baseUrl": "https://gastown.cutecity.cc", "operatorKeyId": "310d718b2b214ca6", "operatorPublicKey": "YcxA6KgGDb80-BUN0Uxkd0f2oEDWKoNGMGMnxcwGXhc", "trustWeight": 0.5, "enabled": true, "carry": true}]' \
  --secret OPERATOR_PRIVATE_KEY_JWK
