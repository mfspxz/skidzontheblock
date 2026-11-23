// Owns THE CUTE CITY RAG reader (RFC-001's paper, RFC-002's
// dogfood: the issue is real signed game data, not a mock).
// Loads data/rag/issue-001.json, renders it into the #menu
// section as a newsprint overlay. R reads / closes the paper.
// If the issue file can't load, the fallback front page says
// the boxes are empty — labelled, never faked (RFC-002 D2).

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

export const Rag = { init, load, headlines, setOpen, get isOpen() { return open; } };
