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
    this.wallPieces = new Map(); // piece_id -> {account_id, surface_id, zone, strokes, drips, precip_mm, at, witnessed, status, covers_id, covered_by, buffed_at, buffed_by, envelope, created_at}
    this.wallLetters = [];     // {letter_id, account_id, kind, piece_id, by_account, surface_id, at, created_at}
    this.wallGrants = new Map(); // grant_id -> {piece_id, account_id, amount, claimed_at, created_at}
    this.wallBuffs = [];       // {dawn_key, piece_id, by_member, account_id, created_at}
    this.cognitionCalls = [];  // {call_id, account_id, npc_id, kind, mode, model, provider, tokenizer, line_id, cost, seal, at, created_at}
    this.entitlements = [];    // {entry_id, account_id, seq, sku_id, action, source, ref, prev, seal, created_at}
    this.parties = new Map();  // party_id -> {host, zone, night_key, starts_at, ends_at, created_at, closed_at, result}
    this.partyEntrants = [];   // {party_id, account_id, entry_seq, entry_seal, entered_at}
    this.attestations = new Map(); // attestation_id -> {account_id, dest_block, envelope, issued_at, expires_at, created_at}
    this.arrivals = [];        // {arrival_id, attestation_id, account_id, home_block, raw_rep, weighted_rep, weight, locker, arrived_at, created_at}
    this.defederations = new Map(); // peer_block -> {revoke_carried, envelope, created_at}
    this.carries = new Map();  // carry_id -> {source_block, paper_id, author, zone, carried_by, record, endorsement, created_at}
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
    if (text === S.archivedAll) {
      const rows = this.archived
        .filter(r => r.account_id === args[0])
        .sort((a, b) => (a.life_index - b.life_index) || (a.seq - b.seq))
        .map(r => ({
          life_index: r.life_index, seq: r.seq, type: r.type,
          data: r.data, prev: r.prev, seal: r.seal,
        }));
      return mode === 'first' ? (rows[0] || null) : rows;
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
        note_count: 0, paper_count: 0, wall_count: 0, cognition_count: 0, store_count: 0,
        party_count: 0, travel_count: 0, created_at: args[3],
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
    if (text === S.identityBumpWall) {
      const row = this.identities.get(args[0]);
      if (row) row.wall_count = (row.wall_count || 0) + 1;
      return null;
    }
    if (text === S.identityBumpCognition) {
      const row = this.identities.get(args[0]);
      if (row) row.cognition_count = (row.cognition_count || 0) + 1;
      return null;
    }
    if (text === S.identityBumpStore) {
      const row = this.identities.get(args[0]);
      if (row) row.store_count = (row.store_count || 0) + 1;
      return null;
    }
    if (text === S.identityBumpParty) {
      const row = this.identities.get(args[0]);
      if (row) row.party_count = (row.party_count || 0) + 1;
      return null;
    }
    if (text === S.identityBumpTravel) {
      const row = this.identities.get(args[0]);
      if (row) row.travel_count = (row.travel_count || 0) + 1;
      return null;
    }
    // WO-402 federation.
    if (text === S.attestationInsert) {
      const [attestation_id, account_id, dest_block, envelope, issued_at, expires_at, created_at] = args;
      if (this.attestations.has(attestation_id)) {
        throw new Error('UNIQUE constraint failed: federation_attestations');
      }
      this.attestations.set(attestation_id, {
        account_id, dest_block, envelope, issued_at, expires_at, created_at,
      });
      return null;
    }
    if (text === S.attestationGet) {
      const a = this.attestations.get(args[0]);
      return mode === 'first'
        ? (a ? { attestation_id: args[0], ...a } : null)
        : (a ? [{ attestation_id: args[0], ...a }] : []);
    }
    if (text === S.attestationCount) {
      return mode === 'first' ? { n: this.attestations.size } : [{ n: this.attestations.size }];
    }
    if (text === S.arrivalInsert) {
      const [arrival_id, attestation_id, account_id, home_block, raw_rep,
        weighted_rep, weight, locker, arrived_at, created_at] = args;
      if (this.arrivals.some(a => a.attestation_id === attestation_id)) {
        throw new Error('UNIQUE constraint failed: federation_arrivals.attestation_id');
      }
      this.arrivals.push({
        arrival_id, attestation_id, account_id, home_block, raw_rep,
        weighted_rep, weight, locker, arrived_at, created_at,
      });
      return null;
    }
    const arrivalRow = (a) => ({
      arrival_id: a.arrival_id, attestation_id: a.attestation_id,
      account_id: a.account_id, home_block: a.home_block, raw_rep: a.raw_rep,
      weighted_rep: a.weighted_rep, weight: a.weight, locker: a.locker,
      arrived_at: a.arrived_at,
    });
    if (text === S.arrivalByAttestation) {
      const a = this.arrivals.find(x => x.attestation_id === args[0]);
      return mode === 'first' ? (a ? arrivalRow(a) : null) : (a ? [arrivalRow(a)] : []);
    }
    if (text === S.arrivalsForAccount) {
      const rows = this.arrivals
        .filter(a => a.account_id === args[0])
        .sort((a, b) => b.arrived_at - a.arrived_at)
        .map(arrivalRow);
      return mode === 'first' ? (rows[0] || null) : rows;
    }
    if (text === S.arrivalsAll) {
      const rows = [...this.arrivals]
        .sort((a, b) => a.arrived_at - b.arrived_at)
        .map(arrivalRow);
      return mode === 'first' ? (rows[0] || null) : rows;
    }
    if (text === S.defederationInsert) {
      const [peer_block, revoke_carried, envelope, created_at] = args;
      this.defederations.set(peer_block, { revoke_carried, envelope, created_at });
      return null;
    }
    if (text === S.defederationGet) {
      const d = this.defederations.get(args[0]);
      return mode === 'first'
        ? (d ? { peer_block: args[0], ...d } : null)
        : (d ? [{ peer_block: args[0], ...d }] : []);
    }
    if (text === S.defederationsAll) {
      const rows = [...this.defederations.entries()]
        .map(([peer_block, d]) => ({ peer_block, ...d }));
      return mode === 'first' ? (rows[0] || null) : rows;
    }
    // WO-403 press carries.
    const carryRow = (id, c) => ({
      carry_id: id, source_block: c.source_block, paper_id: c.paper_id,
      author: c.author, zone: c.zone, carried_by: c.carried_by,
      record: c.record, endorsement: c.endorsement,
    });
    if (text === S.carryInsert) {
      const [carry_id, source_block, paper_id, author, zone, carried_by,
        record, endorsement, created_at] = args;
      if (this.carries.has(carry_id)) throw new Error('UNIQUE constraint failed: press_carries');
      for (const c of this.carries.values()) {
        if (c.source_block === source_block && c.paper_id === paper_id) {
          throw new Error('UNIQUE constraint failed: press_carries (source_block, paper_id)');
        }
      }
      this.carries.set(carry_id, {
        source_block, paper_id, author, zone, carried_by, record, endorsement, created_at,
      });
      return null;
    }
    if (text === S.carryGet) {
      const c = this.carries.get(args[0]);
      return mode === 'first' ? (c ? carryRow(args[0], c) : null) : (c ? [carryRow(args[0], c)] : []);
    }
    if (text === S.carryByPaper) {
      for (const [id, c] of this.carries.entries()) {
        if (c.source_block === args[0] && c.paper_id === args[1]) {
          return mode === 'first' ? carryRow(id, c) : [carryRow(id, c)];
        }
      }
      return mode === 'first' ? null : [];
    }
    if (text === S.carriesByZone) {
      const rows = [...this.carries.entries()]
        .filter(([, c]) => c.zone === args[0])
        .sort((a, b) => b[1].created_at - a[1].created_at)
        .map(([id, c]) => carryRow(id, c));
      return mode === 'first' ? (rows[0] || null) : rows;
    }
    if (text === S.carriesAll) {
      const rows = [...this.carries.entries()].map(([id, c]) => carryRow(id, c));
      return mode === 'first' ? (rows[0] || null) : rows;
    }
    if (text === S.carryCount) {
      return mode === 'first' ? { n: this.carries.size } : [{ n: this.carries.size }];
    }
    // WO-302 block parties.
    const partyRow = (id, p) => ({
      party_id: id, host: p.host, zone: p.zone, night_key: p.night_key,
      starts_at: p.starts_at, ends_at: p.ends_at, created_at: p.created_at,
      closed_at: p.closed_at, result: p.result,
    });
    if (text === S.partyInsert) {
      const [party_id, host, zone, night_key, starts_at, ends_at, created_at] = args;
      if (this.parties.has(party_id)) throw new Error('UNIQUE constraint failed: parties');
      this.parties.set(party_id, {
        host, zone, night_key, starts_at, ends_at, created_at, closed_at: null, result: null,
      });
      return null;
    }
    if (text === S.partyGet) {
      const p = this.parties.get(args[0]);
      return mode === 'first' ? (p ? partyRow(args[0], p) : null) : (p ? [partyRow(args[0], p)] : []);
    }
    if (text === S.partiesByZone) {
      const rows = [...this.parties.entries()]
        .filter(([, p]) => p.zone === args[0])
        .sort((a, b) => b[1].starts_at - a[1].starts_at)
        .slice(0, args[1])
        .map(([id, p]) => partyRow(id, p));
      return mode === 'first' ? (rows[0] || null) : rows;
    }
    if (text === S.entrantInsert) {
      const [party_id, account_id, entry_seq, entry_seal, entered_at] = args;
      if (this.partyEntrants.some(e => e.party_id === party_id && e.account_id === account_id)) {
        throw new Error('UNIQUE constraint failed: party_entrants');
      }
      this.partyEntrants.push({ party_id, account_id, entry_seq, entry_seal, entered_at });
      return null;
    }
    if (text === S.entrantGet) {
      const e = this.partyEntrants.find(x => x.party_id === args[0] && x.account_id === args[1]);
      return mode === 'first' ? (e || null) : (e ? [e] : []);
    }
    if (text === S.entrantsForParty) {
      const rows = this.partyEntrants
        .filter(e => e.party_id === args[0])
        .sort((a, b) => a.entered_at - b.entered_at);
      return mode === 'first' ? (rows[0] || null) : rows;
    }
    if (text === S.partyClose) {
      const p = this.parties.get(args[2]);
      if (p && p.closed_at === null) { p.closed_at = args[0]; p.result = args[1]; }
      return null;
    }
    // WO-201 entitlement ledger.
    if (text === S.entitlementInsert) {
      const [entry_id, account_id, seq, sku_id, action, source, ref, prev, seal, created_at] = args;
      if (this.entitlements.some(e => e.entry_id === entry_id)) {
        throw new Error('UNIQUE constraint failed: entitlements');
      }
      if (this.entitlements.some(e => e.account_id === account_id && e.seq === seq)) {
        throw new Error('UNIQUE constraint failed: entitlements (account_id, seq)');
      }
      this.entitlements.push({ entry_id, account_id, seq, sku_id, action, source, ref, prev, seal, created_at });
      return null;
    }
    if (text === S.entitlementsForAccount) {
      const rows = this.entitlements
        .filter(e => e.account_id === args[0])
        .sort((a, b) => a.seq - b.seq)
        .map(e => ({
          entry_id: e.entry_id, account_id: e.account_id, seq: e.seq, sku_id: e.sku_id,
          action: e.action, source: e.source, ref: e.ref, prev: e.prev, seal: e.seal,
        }));
      return mode === 'first' ? (rows[0] || null) : rows;
    }
    // WO-106 walls registry.
    const pieceRow = (id, p) => ({
      piece_id: id, account_id: p.account_id, surface_id: p.surface_id, zone: p.zone,
      strokes: p.strokes, drips: p.drips, precip_mm: p.precip_mm, at: p.at,
      witnessed: p.witnessed, status: p.status, covers_id: p.covers_id,
      covered_by: p.covered_by, buffed_at: p.buffed_at, buffed_by: p.buffed_by,
      envelope: p.envelope,
    });
    if (text === S.pieceInsert) {
      const [piece_id, account_id, surface_id, zone, strokes, drips, precip_mm, at,
        witnessed, status, covers_id, envelope, created_at] = args;
      if (this.wallPieces.has(piece_id)) throw new Error('UNIQUE constraint failed: wall_pieces');
      this.wallPieces.set(piece_id, {
        account_id, surface_id, zone, strokes, drips, precip_mm, at, witnessed,
        status, covers_id, covered_by: null, buffed_at: null, buffed_by: null,
        envelope, created_at,
      });
      return null;
    }
    if (text === S.pieceGet) {
      const p = this.wallPieces.get(args[0]);
      return mode === 'first' ? (p ? pieceRow(args[0], p) : null) : (p ? [pieceRow(args[0], p)] : []);
    }
    if (text === S.piecesByZone || text === S.piecesBySurface || text === S.pieceLiveOnSurface) {
      const key = text === S.piecesByZone ? 'zone' : 'surface_id';
      const rows = [...this.wallPieces.entries()]
        .filter(([, p]) => p[key] === args[0] && (text !== S.pieceLiveOnSurface || p.status === 'live'))
        .sort((a, b) => a[1].at - b[1].at)
        .map(([id, p]) => pieceRow(id, p));
      return mode === 'first' ? (rows[0] || null) : rows;
    }
    if (text === S.pieceSetCovered) {
      const p = this.wallPieces.get(args[1]);
      if (p) { p.status = 'covered'; p.covered_by = args[0]; }
      return null;
    }
    if (text === S.pieceSetCovers) {
      const p = this.wallPieces.get(args[1]);
      if (p) p.covers_id = args[0];
      return null;
    }
    if (text === S.pieceSetBuffed) {
      const p = this.wallPieces.get(args[2]);
      if (p) { p.status = 'buffed'; p.buffed_at = args[0]; p.buffed_by = args[1]; }
      return null;
    }
    if (text === S.letterInsert) {
      const [letter_id, account_id, kind, piece_id, by_account, surface_id, at, created_at] = args;
      if (this.wallLetters.some(l => l.letter_id === letter_id)) {
        throw new Error('UNIQUE constraint failed: wall_letters');
      }
      this.wallLetters.push({ letter_id, account_id, kind, piece_id, by_account, surface_id, at, created_at });
      return null;
    }
    if (text === S.lettersForAccount) {
      const rows = this.wallLetters
        .filter(l => l.account_id === args[0])
        .sort((a, b) => b.created_at - a.created_at)
        .slice(0, 100)
        .map(l => ({
          letter_id: l.letter_id, account_id: l.account_id, kind: l.kind,
          piece_id: l.piece_id, by_account: l.by_account, surface_id: l.surface_id, at: l.at,
        }));
      return mode === 'first' ? (rows[0] || null) : rows;
    }
    if (text === S.wallGrantInsert) {
      const [grant_id, piece_id, account_id, amount, created_at] = args;
      if (this.wallGrants.has(grant_id)) throw new Error('UNIQUE constraint failed: wall_grants');
      this.wallGrants.set(grant_id, { piece_id, account_id, amount, claimed_at: null, created_at });
      return null;
    }
    if (text === S.wallGrantsForAccount) {
      const rows = [...this.wallGrants.entries()]
        .filter(([, g]) => g.account_id === args[0] && g.claimed_at === null)
        .sort((a, b) => a[1].created_at - b[1].created_at)
        .map(([grant_id, g]) => ({
          grant_id, piece_id: g.piece_id, account_id: g.account_id, amount: g.amount,
        }));
      return mode === 'first' ? (rows[0] || null) : rows;
    }
    if (text === S.wallGrantClaim) {
      const g = this.wallGrants.get(args[1]);
      if (g && g.account_id === args[2] && g.claimed_at === null) g.claimed_at = args[0];
      return null;
    }
    if (text === S.buffCountForDawn) {
      const n = this.wallBuffs.filter(b => b.dawn_key === args[0]).length;
      return mode === 'first' ? { n } : [{ n }];
    }
    if (text === S.buffInsert) {
      const [dawn_key, piece_id, by_member, account_id, created_at] = args;
      if (this.wallBuffs.some(b => b.dawn_key === dawn_key && b.piece_id === piece_id)) {
        throw new Error('UNIQUE constraint failed: wall_buffs');
      }
      this.wallBuffs.push({ dawn_key, piece_id, by_member, account_id, created_at });
      return null;
    }
    // WO-107 cognition receipt log.
    if (text === S.cognitionInsert) {
      const [call_id, account_id, npc_id, kind, mode, model, provider, tokenizer,
        line_id, cost, seal, at, created_at] = args;
      if (this.cognitionCalls.some(c => c.call_id === call_id)) {
        throw new Error('UNIQUE constraint failed: cognition_calls');
      }
      this.cognitionCalls.push({
        call_id, account_id, npc_id, kind, mode, model, provider,
        tokenizer, line_id, cost, seal, at, created_at,
      });
      return null;
    }
    if (text === S.cognitionSpent) {
      const spent = this.cognitionCalls
        .filter(c => c.account_id === args[0] && c.npc_id === args[1])
        .reduce((sum, c) => sum + c.cost, 0);
      return mode === 'first' ? { spent } : [{ spent }];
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
