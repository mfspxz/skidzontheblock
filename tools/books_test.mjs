// Headless acceptance test — U-012 THE BOOKS (governor receipts
// printed in the RAG).
//
// Proves: the paper's books fold a real governor's chains into
// totals that match the governor's own totals exactly; every
// receipt becomes a readable line carrying its seal; a tampered
// chain prints as NOT verified; and the Rag surface carries the
// books without a DOM (fold/setBooks are pure until render).
// Run: node tools/books_test.mjs
import { Rag, foldBooks, BOOKS_DIALS } from '../client/js/rag.js';
import { createGovernor } from '../client/js/systems/governor.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

// --- a life with a paper trail -----------------------------------------
const governor = createGovernor();
governor.propose({ type: 'rep-grant', amount: 50, source: 'depot' });
governor.propose({ type: 'cash-handled', amount: 210, source: 'depot-payout' });
governor.propose({ type: 'cash-handled', amount: 150, source: 'errand' });
governor.propose({ type: 'faction-action', action: 'dealing' });
governor.propose({ type: 'faction-action', action: 'outreach-work' });
governor.propose({ type: 'burn', faction: 'LAW' });

const truth = governor.totals();
const books = foldBooks(governor);
ok(books.verified === true, 'books verify against the live governor chains');
ok(books.totals.rep === truth.rep, `rep matches the governor (${truth.rep})`);
ok(books.totals.cashHandled === truth.cashHandled, `cash handled matches (${truth.cashHandled}¢)`);
ok(books.totals.tier === truth.tier, 'standing (tier) matches');
ok(JSON.stringify(books.totals.meters) === JSON.stringify(truth.meters),
  `faction meters match the governor fold (${JSON.stringify(truth.meters)})`);
ok(books.accountReceipts === governor.receipts().account.length
  && books.lifeReceipts === governor.receipts().life.length, 'receipt counts match both chains');
ok(books.lines.length === books.accountReceipts + books.lifeReceipts,
  'every receipt becomes exactly one line in the books');
ok(books.lines.every(l => /seal [0-9a-f]{8}/.test(l)), 'every line carries its seal');
ok(books.lines.some(l => l.includes('cash handled 210¢')), 'the depot payout is readable in the books');
ok(books.lines.some(l => l.includes('burn remembered: LAW')), 'the burn is remembered in the books');

// --- plain receipts objects fold the same (settlement snapshots) --------
const fromSnapshot = foldBooks(governor.receipts());
ok(fromSnapshot.verified && fromSnapshot.totals.cashHandled === truth.cashHandled,
  'a plain {account, life} snapshot folds identically');

// --- a tampered chain prints as broken ----------------------------------
const tampered = governor.receipts();
tampered.life[0].data.amount = 999999;
const badBooks = foldBooks(tampered);
ok(badBooks.verified === false && badBooks.lifeAudit.ok === false,
  'a tampered chain does NOT verify — the paper would print it broken');

// --- empty books are honest books ----------------------------------------
const empty = foldBooks({ account: [], life: [] });
ok(empty.verified === true && empty.totals.rep === 0 && empty.lines.length === 0,
  'empty chains verify and print nothing invented');

// --- the Rag surface ------------------------------------------------------
const set = Rag.setBooks(governor);
ok(set === Rag.booksSummary() && Rag.booksSummary().verified === true, 'Rag.setBooks stores the fold');
ok(Rag.booksLines().length === books.lines.length, 'Rag.booksLines returns the printed lines');
ok(BOOKS_DIALS.maxLines > 0, 'the line cap is a dial (G3)');

console.log(`BOOKS TEST DONE: ${checks} checks, ${process.exitCode ? 'FAILURES PRESENT' : 'ALL PASS'}`);
