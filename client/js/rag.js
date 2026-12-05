// Owns THE CUTE CITY RAG reader (RFC-001's paper, RFC-002's
// dogfood: the issue is real signed game data, not a mock).
// Loads data/rag/issue-001.json, renders it into the #menu
// section as a newsprint overlay. R reads / closes the paper.
// If the issue file can't load, the fallback front page says
// the boxes are empty — labelled, never faked (RFC-002 D2).
//
// U-012 THE BOOKS: the paper also prints the block's books —
// the governor's receipt chains (systems/governor.js) folded
// into a ledger page the player can read: what the account
// holds, what this life has handled, every receipt line with
// its seal, and whether the chains still verify. The paper
// prints what the ledger says; it invents nothing. A broken
// chain prints as BROKEN — the RAG does not paper over it.

import { auditChain, FACTION_IDS } from './systems/governor.js';
import { Dials } from './systems/dials.js';

export const BOOKS_DIALS = {
  maxLines: 40, // dial: receipt lines printed per issue of the books
};

const FALLBACK_ISSUE = {
  masthead: { name: 'THE CUTE CITY RAG', motto: 'The boxes are empty today.' },
  issue_no: 0,
  articles: [{
    id: 'rag-fallback', section: 'FRONT PAGE',
    headline: 'PAPER DID NOT PRINT',
    byline: 'The Management', dateline: 'Main & Hastings',
    body: ['The issue file did not load, so the boxes are empty. '
      + 'This stub is the game telling the truth about it.'],
  }],
  letters: { heading: 'LETTERS', items: [] },
  classifieds: { heading: 'CLASSIFIEDS', items: [] },
};

let issue = null;
let open = false;
let el = null;
let books = null;

// ------------------------------------------------------------ THE BOOKS
// Pure fold over governor receipts — no DOM, no state of its
// own. Accepts a governor instance (anything with receipts())
// or a plain { account: [], life: [] } receipts object, e.g.
// a dawn settlement's snapshot. Totals fold from receipts
// exactly as the governor folds them; verification is the
// governor's own auditChain over both chains.

function booksLine(scope, r) {
  const tag = `${scope === 'account' ? 'A' : 'L'}${r.seq}`;
  const seal = String(r.seal || '').slice(0, 8);
  const d = r.data || {};
  let what;
  switch (r.type) {
    case 'rep-grant':
      what = `rep ${d.amount >= 0 ? '+' : ''}${d.amount}${d.source ? ` (${d.source})` : ''}`;
      break;
    case 'cash-handled':
      what = `cash handled ${d.amount}¢${d.source ? ` (${d.source})` : ''}`;
      break;
    case 'faction-action':
      what = `faction action ${d.action}: ${(d.effects || []).map(e => `${e.faction} ${e.delta >= 0 ? '+' : ''}${e.delta}`).join(', ')}`;
      break;
    case 'faction-adjust':
      what = `faction adjust ${(d.effects || []).map(e => `${e.faction} ${e.delta >= 0 ? '+' : ''}${e.delta}`).join(', ')}${d.source ? ` (${d.source})` : ''}`;
      break;
    case 'burn':
      what = `burned with ${d.faction}`;
      break;
    case 'burn-note':
      what = `burn remembered: ${d.faction}`;
      break;
    case 'promotion':
      what = `promoted ${d.fromTier} → ${d.toTier}`;
      break;
    default:
      what = r.type;
  }
  return `#${tag} ${what} · seal ${seal}`;
}

export function foldBooks(source) {
  const receipts = source && typeof source.receipts === 'function' ? source.receipts() : source;
  const account = Array.isArray(receipts?.account) ? receipts.account : [];
  const life = Array.isArray(receipts?.life) ? receipts.life : [];
  const accountAudit = auditChain(account);
  const lifeAudit = auditChain(life);
  const totals = {
    rep: 0, cashHandled: 0, tier: 'T0',
    meters: Object.fromEntries(FACTION_IDS.map(id => [id, 0])),
  };
  for (const r of account) {
    if (r.type === 'rep-grant') totals.rep += r.data.amount;
  }
  totals.rep = Math.max(0, totals.rep);
  const { meterMin, meterMax } = Dials.get().factions;
  const clampMeter = v => Math.max(meterMin, Math.min(meterMax, v));
  for (const r of life) {
    if (r.type === 'cash-handled') totals.cashHandled += r.data.amount;
    if (r.type === 'promotion') totals.tier = r.data.toTier;
    if (r.type === 'faction-action' || r.type === 'faction-adjust' || r.type === 'burn') {
      for (const e of r.data.effects || []) {
        totals.meters[e.faction] = clampMeter((totals.meters[e.faction] || 0) + e.delta);
      }
    }
  }
  const lines = [
    ...account.map(r => booksLine('account', r)),
    ...life.map(r => booksLine('life', r)),
  ];
  return {
    verified: accountAudit.ok && lifeAudit.ok,
    accountAudit,
    lifeAudit,
    accountReceipts: account.length,
    lifeReceipts: life.length,
    totals,
    lines,
  };
}

function setBooks(source) {
  books = foldBooks(source);
  render();
  return books;
}

function booksSummary() {
  return books;
}

function booksLines() {
  return books ? books.lines.slice(-BOOKS_DIALS.maxLines) : [];
}

function node(tag, text, className) {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  if (className) n.className = className;
  return n;
}

function render() {
  if (!el || !issue) return;
  el.textContent = '';
  const head = node('div', null, 'rag-masthead');
  head.appendChild(node('h2', issue.masthead?.name || 'THE CUTE CITY RAG'));
  head.appendChild(node('p', issue.masthead?.motto || ''));
  head.appendChild(node('p', `Issue #${issue.issue_no} · ${issue.masthead?.price || 'FREE'} · R to close`));
  el.appendChild(head);
  for (const a of issue.articles || []) {
    const art = node('article', null, 'rag-article');
    art.appendChild(node('h3', a.headline));
    art.appendChild(node('p', `${a.byline || ''} · ${a.dateline || ''}`, 'rag-byline'));
    for (const para of a.body || []) art.appendChild(node('p', para));
    el.appendChild(art);
  }
  const letters = issue.letters?.items || [];
  if (letters.length) {
    el.appendChild(node('h3', issue.letters.heading || 'LETTERS'));
    for (const l of letters) el.appendChild(node('p', l.body || l.text || ''));
  }
  const ads = issue.classifieds?.items || [];
  if (ads.length) {
    el.appendChild(node('h3', issue.classifieds.heading || 'CLASSIFIEDS'));
    for (const c of ads) el.appendChild(node('p', `[${c.category || 'AD'}] ${c.text || ''}`));
  }
  if (books) {
    el.appendChild(node('h3', 'THE BOOKS'));
    el.appendChild(node('p', books.verified
      ? `The chains verify. ${books.accountReceipts} account receipts, ${books.lifeReceipts} this life.`
      : 'THE CHAINS DO NOT VERIFY. Somebody has been at the books.', 'rag-books-status'));
    const t = books.totals;
    const meters = Object.entries(t.meters).map(([k, v]) => `${k} ${v}`).join(' · ');
    el.appendChild(node('p',
      `Rep ${t.rep} · Cash handled ${t.cashHandled}¢ · Standing ${t.tier}${meters ? ` · ${meters}` : ''}`,
      'rag-books-totals'));
    for (const line of booksLines()) el.appendChild(node('p', line, 'rag-books-line'));
  }
  if (issue.colophon) el.appendChild(node('p', String(issue.colophon), 'rag-colophon'));
}

function setOpen(next) {
  open = next;
  if (!el) return;
  el.classList.toggle('hidden', !open);
  el.style.display = open ? 'block' : '';
}

async function load() {
  try {
    const r = await fetch('data/rag/issue-001.json');
    if (r && r.ok) issue = await r.json();
  } catch { /* offline / file:// — fallback below */ }
  if (!issue) issue = FALLBACK_ISSUE;
  render();
}

function init(game) {
  el = document.getElementById('menu');
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyR') setOpen(!open);
      else if (e.code === 'Escape' && open) setOpen(false);
    });
  }
  load();
  if (game?.journal?.legit) {
    game.journal.legit.push('THE CUTE CITY RAG #1 is in the boxes — press R to read the paper.');
  }
  return Rag;
}

function headlines() {
  return (issue?.articles || []).map((a) => a.headline);
}

export const Rag = {
  init, load, headlines, setOpen,
  setBooks, booksSummary, booksLines, foldBooks,
  get isOpen() { return open; },
};
