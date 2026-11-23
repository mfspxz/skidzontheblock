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
    this.identities = new Map(); // id -> {key_id, public_key, envelope_count, stain_count, note_count, paper_count, created_at}
    this.stains = new Map();   // stain_id -> {account_id, zone, x, y, at, cause, tier, char_name, replay_ref, views, created_at}
    this.replays = new Map();  // replay_ref -> log (JSON text)
    this.notes = new Map();    // note_id -> {account_id, zone, x, y, at, parts, ratings, rep_issued, created_at}
    this.noteRatings = new Set(); // `${note_id}|${rater_id}`
    this.grants = new Map();   // grant_id -> {note_id, account_id, amount, claimed_at, created_at}
    this.papers = new Map();   // paper_id -> {account_id, masthead, issue_no, published_at, pages, zone_distribution, home_zone, effective_zones, print_cost, envelope, created_at}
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
        key_id: args[1], public_key: args[2], envelope_count: 0, stain_count: 0,
        note_count: 0, paper_count: 0, created_at: args[3],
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
    if (text === S.identityBumpNote) {
      const row = this.identities.get(args[0]);
      if (row) row.note_count = (row.note_count || 0) + 1;
      return null;
    }
    if (text === S.identityBumpPaper) {
      const row = this.identities.get(args[0]);
      if (row) row.paper_count = (row.paper_count || 0) + 1;
      return null;
    }
    // WO-104 notes registry.
    const noteRow = (id, n) => ({
      note_id: id, account_id: n.account_id, zone: n.zone, x: n.x, y: n.y, at: n.at,
      parts: n.parts, ratings: n.ratings, rep_issued: n.rep_issued,
    });
    if (text === S.noteInsert) {
      const [note_id, account_id, zone, x, y, at, parts, created_at] = args;
      if (this.notes.has(note_id)) throw new Error('UNIQUE constraint failed: notes');
      this.notes.set(note_id, {
        account_id, zone, x, y, at, parts, ratings: 0, rep_issued: 0, created_at,
      });
      return null;
    }
    if (text === S.noteGet) {
      const n = this.notes.get(args[0]);
      return mode === 'first' ? (n ? noteRow(args[0], n) : null) : (n ? [noteRow(args[0], n)] : []);
    }
    if (text === S.notesByZone) {
      const rows = [...this.notes.entries()]
        .filter(([, n]) => n.zone === args[0])
        .sort((a, b) => b[1].at - a[1].at)
        .map(([id, n]) => noteRow(id, n));
      return mode === 'first' ? (rows[0] || null) : rows;
    }
    if (text === S.noteRateInsert) {
      this.noteRatings.add(`${args[0]}|${args[1]}`);
      return null;
    }
    if (text === S.noteRatingGet) {
      const hit = this.noteRatings.has(`${args[0]}|${args[1]}`);
      return mode === 'first' ? (hit ? { note_id: args[0] } : null) : (hit ? [{ note_id: args[0] }] : []);
    }
    if (text === S.noteBumpRatings) {
      const n = this.notes.get(args[0]);
      if (n) n.ratings += 1;
      return null;
    }
    if (text === S.noteBumpRepIssued) {
      const n = this.notes.get(args[1]);
      if (n) n.rep_issued += args[0];
      return null;
    }
    if (text === S.grantInsert) {
      const [grant_id, note_id, account_id, amount, created_at] = args;
      if (this.grants.has(grant_id)) throw new Error('UNIQUE constraint failed: rep_grants');
      this.grants.set(grant_id, { note_id, account_id, amount, claimed_at: null, created_at });
      return null;
    }
    if (text === S.grantsForAccount) {
      const rows = [...this.grants.entries()]
        .filter(([, g]) => g.account_id === args[0] && g.claimed_at === null)
        .sort((a, b) => a[1].created_at - b[1].created_at)
        .map(([grant_id, g]) => ({
          grant_id, note_id: g.note_id, account_id: g.account_id, amount: g.amount,
        }));
      return mode === 'first' ? (rows[0] || null) : rows;
    }
    if (text === S.grantClaim) {
      const g = this.grants.get(args[1]);
      if (g && g.account_id === args[2] && g.claimed_at === null) g.claimed_at = args[0];
      return null;
    }
    // WO-105 press registry.
    const paperRow = (id, p) => ({
      paper_id: id, account_id: p.account_id, masthead: p.masthead, issue_no: p.issue_no,
      published_at: p.published_at, pages: p.pages, zone_distribution: p.zone_distribution,
      home_zone: p.home_zone, effective_zones: p.effective_zones, print_cost: p.print_cost,
      envelope: p.envelope,
    });
    if (text === S.paperInsert) {
      const [paper_id, account_id, masthead, issue_no, published_at, pages,
        zone_distribution, home_zone, effective_zones, print_cost, envelope, created_at] = args;
      if (this.papers.has(paper_id)) throw new Error('UNIQUE constraint failed: papers');
      for (const p of this.papers.values()) {
        if (p.account_id === account_id && p.masthead === masthead && p.issue_no === issue_no) {
          throw new Error('UNIQUE constraint failed: papers (account_id, masthead, issue_no)');
        }
      }
      this.papers.set(paper_id, {
        account_id, masthead, issue_no, published_at, pages, zone_distribution,
        home_zone, effective_zones, print_cost, envelope, created_at,
      });
      return null;
    }
    if (text === S.paperGet) {
      const p = this.papers.get(args[0]);
      return mode === 'first' ? (p ? paperRow(args[0], p) : null) : (p ? [paperRow(args[0], p)] : []);
    }
    if (text === S.paperByIssue) {
      for (const [id, p] of this.papers.entries()) {
        if (p.account_id === args[0] && p.masthead === args[1] && p.issue_no === args[2]) {
          return mode === 'first' ? paperRow(id, p) : [paperRow(id, p)];
        }
      }
      return mode === 'first' ? null : [];
    }
    if (text === S.papersAll) {
      const rows = [...this.papers.entries()]
        .sort((a, b) => b[1].created_at - a[1].created_at)
        .map(([id, p]) => paperRow(id, p));
      return mode === 'first' ? (rows[0] || null) : rows;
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
