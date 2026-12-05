#!/usr/bin/env node
// WO-401 — OPERATOR KEYGEN (operator kit; spec 8.1/8.3).
// An operator is a human with a key: this tool generates
// the block's Ed25519 operator keypair. The PUBLIC half
// is config (OPERATOR_PUBLIC_KEY / OPERATOR_KEY_ID Worker
// vars, printed below and safe to share — peer blocks
// need it to verify your block's attestations and
// endorsements). The PRIVATE half is a secret: it is
// written ONLY to the file named by --private-out (mode
// 600), which the operator feeds to the kit's set-secret
// step (OPERATOR_PRIVATE_KEY_JWK) and then deletes or
// vaults. It is never printed, never committed.
//
// Usage:
//   node tools/operator_keygen.mjs --block <blockId> \
//     --private-out <path>
import { writeFileSync, chmodSync } from 'node:fs';
import { keyIdFor } from '../backend/src/noter.js';

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 2) {
    args[argv[i].replace(/^--/, '')] = argv[i + 1];
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));
if (!args.block || !args['private-out']) {
  console.error('usage: operator_keygen.mjs --block <blockId> --private-out <path>');
  process.exit(2);
}

const pair = await globalThis.crypto.subtle.generateKey(
  { name: 'Ed25519' }, true, ['sign', 'verify'],
);
const publicJwk = await globalThis.crypto.subtle.exportKey('jwk', pair.publicKey);
const privateJwk = await globalThis.crypto.subtle.exportKey('jwk', pair.privateKey);

writeFileSync(args['private-out'], `${JSON.stringify(privateJwk)}\n`, { mode: 0o600 });
chmodSync(args['private-out'], 0o600);

console.log(JSON.stringify({
  blockId: args.block,
  OPERATOR_KEY_ID: keyIdFor(publicJwk.x),
  OPERATOR_PUBLIC_KEY: publicJwk.x,
  privateKeyFile: args['private-out'],
  nextStep: 'set OPERATOR_PRIVATE_KEY_JWK from the private file with set-secret.py, '
    + 'then vault or delete the file. Never commit it.',
}, null, 2));
