// FakeD1 — an in-memory stand-in for the D1 binding, used by
// the WO-101 node harness (tools/wo101_governor_test.mjs).
// Implements exactly the prepared-statement surface core.js
// issues (matched on the SQL constants it exports), with the
// same semantics: primary keys, the rate-counter upsert, and
// COUNT(DISTINCT life_index). If core.js grows a statement
// this fake does not know, prepare() throws — the fake can
// never silently pass a query it does not understand.

import { SQL } from '../src/core.js';

function normalize(sql) {
  return sql.replace(/\s+/g, ' ').trim();
}

export class FakeD1 {
  constructor() {
    this.accounts = new Map(); // id -> {envelope_head, created_at, updated_at}
    this.receipts = [];        // {account_id, scope, seq, type, data, prev, seal}
    this.archived = [];        // {account_id, life_index, seq, type, data, prev, seal}
    this.rates = new Map();    // `${id}|${window}` -> count
    this.identities = new Map(); // id -> {key_id, public_key, envelope_count, stain_count, created_at}
    this.stains = new Map();   // stain_id -> {account_id, zone, x, y, at, cause, tier, char_name, replay_ref, views, created_at}
    this.replays = new Map();  // replay_ref -> log (JSON text)
  }

  prepare(sql) {
    const text = normalize(sql);
    const db = this;
    return {
      _args: [],
      bind(...args) { this._args = args; return this; },
      async run() { db._exec(text, this._args, 'run'); return { success: true }; },
      async first() { return db._exec(text, this._args, 'first'); },
      async all() { return { results: db._exec(text, this._args, 'all') }; },
    };
  }

  async batch(stmts) {
    for (const stmt of stmts) await stmt.run();
    return stmts.map(() => ({ success: true }));
  }

  _exec(text, args, mode) {
    const S = Object.fromEntries(Object.entries(SQL).map(([k, v]) => [k, normalize(v)]));
    if (text === S.accountHead) {
      const row = this.accounts.get(args[0]);
      return mode === 'first' ? (row ? { envelope_head: row.envelope_head } : null) : [];
    }
    if (text === S.accountInsert) {
      if (!this.accounts.has(args[0])) {
        this.accounts.set(args[0], { envelope_head: args[1], created_at: args[2], updated_at: args[3] });
      }
      return null;
    }
    if (text === S.accountTouch) {
      const row = this.accounts.get(args[2]);
      if (row) { row.envelope_head = args[0]; row.updated_at = args[1]; }
      return null;
    }
    if (text === S.receiptsAll) {
      return this.receipts
        .filter(r => r.account_id === args[0])
        .sort((a, b) => (a.scope < b.scope ? -1 : a.scope > b.scope ? 1 : a.seq - b.seq))
        .map(r => ({ scope: r.scope, seq: r.seq, type: r.type, data: r.data, prev: r.prev, seal: r.seal }));
    }
    if (text === S.receiptInsert) {
      const [account_id, scope, seq, type, data, prev, seal] = args;
      if (this.receipts.some(r => r.account_id === account_id && r.scope === scope && r.seq === seq)) {
        throw new Error('UNIQUE constraint failed: receipts');
      }
      this.receipts.push({ account_id, scope, seq, type, data, prev, seal });
      return null;
    }
    if (text === S.archivedCount) {
      const idx = new Set(this.archived.filter(r => r.account_id === args[0]).map(r => r.life_index));
      return mode === 'first' ? { n: idx.size } : [{ n: idx.size }];
    }
    if (text === S.archiveInsert) {
      const [account_id, life_index, seq, type, data, prev, seal] = args;
      this.archived.push({ account_id, life_index, seq, type, data, prev, seal });
      return null;
    }
    if (text === S.lifeDelete) {
      this.receipts = this.receipts.filter(r => !(r.account_id === args[0] && r.scope === 'life'));
      return null;
    }
    if (text === S.rateUpsert) {
      const key = `${args[0]}|${args[1]}`;
      this.rates.set(key, (this.rates.get(key) || 0) + 1);
      return null;
    }
    if (text === S.rateRead) {
      const count = this.rates.get(`${args[0]}|${args[1]}`) || 0;
      return mode === 'first' ? { count } : [{ count }];
    }
    // WO-102 identities.
    if (text === S.identityGet) {
      const row = this.identities.get(args[0]);
      return mode === 'first'
        ? (row ? { account_id: args[0], ...row } : null)
        : (row ? [{ account_id: args[0], ...row }] : []);
    }
    if (text === S.identityInsert) {
      if (this.identities.has(args[0])) throw new Error('UNIQUE constraint failed: identities');
      this.identities.set(args[0], {
        key_id: args[1], public_key: args[2], envelope_count: 0, stain_count: 0, created_at: args[3],
      });
      return null;
    }
    if (text === S.identityBumpEnvelope) {
      const row = this.identities.get(args[0]);
      if (row) row.envelope_count += 1;
      return null;
    }
    if (text === S.identityBumpStain) {
      const row = this.identities.get(args[0]);
      if (row) row.stain_count += 1;
      return null;
    }
    // WO-103 haunting registry.
    const stainRow = (id, s) => ({
      stain_id: id, account_id: s.account_id, zone: s.zone, x: s.x, y: s.y, at: s.at,
      cause: s.cause, tier: s.tier, char_name: s.char_name, replay_ref: s.replay_ref, views: s.views,
    });
    if (text === S.stainInsert) {
      const [stain_id, account_id, zone, x, y, at, cause, tier, char_name, replay_ref, created_at] = args;
      if (this.stains.has(stain_id)) throw new Error('UNIQUE constraint failed: stains');
      this.stains.set(stain_id, {
        account_id, zone, x, y, at, cause, tier, char_name, replay_ref, views: 0, created_at,
      });
      return null;
    }
    if (text === S.stainGet) {
      const s = this.stains.get(args[0]);
      return mode === 'first' ? (s ? stainRow(args[0], s) : null) : (s ? [stainRow(args[0], s)] : []);
    }
    if (text === S.stainsByZone) {
      const rows = [...this.stains.entries()]
        .filter(([, s]) => s.zone === args[0])
        .sort((a, b) => b[1].at - a[1].at)
        .map(([id, s]) => stainRow(id, s));
      return mode === 'first' ? (rows[0] || null) : rows;
    }
    if (text === S.stainTouch) {
      const s = this.stains.get(args[0]);
      if (s) s.views += 1;
      return null;
    }
    if (text === S.stainCountZone) {
      const n = [...this.stains.values()].filter(s => s.zone === args[0]).length;
      return mode === 'first' ? { n } : [{ n }];
    }
    if (text === S.stainFadeCandidates || text === S.stainPrune) {
      const [zone, limit] = args;
      const candidates = [...this.stains.entries()]
        .filter(([, s]) => s.zone === zone && s.views === 0)
        .sort((a, b) => a[1].at - b[1].at)
        .slice(0, limit)
        .map(([stain_id]) => ({ stain_id }));
      if (text === S.stainPrune) {
        for (const c of candidates) this.stains.delete(c.stain_id);
        return null;
      }
      return mode === 'first' ? (candidates[0] || null) : candidates;
    }
    if (text === S.replayPut) {
      if (!this.replays.has(args[0])) this.replays.set(args[0], args[1]);
      return null;
    }
    if (text === S.replayGet) {
      const log = this.replays.get(args[0]);
      return mode === 'first' ? (log !== undefined ? { log } : null) : (log !== undefined ? [{ log }] : []);
    }
    throw new Error(`FakeD1: unknown SQL: ${text}`);
  }
}

export default FakeD1;
