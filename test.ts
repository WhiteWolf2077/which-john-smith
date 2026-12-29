// node test.ts: the grading, tried on answers written by hand
import assert from 'node:assert/strict';
import { numbers, outcome } from './bench.ts';
import { CASES, CLIENTS, find } from './practice.ts';
const k = (id: string) => CASES.find(c => c.id === id)!, is = (id: string, reply: string, want: string) => assert.equal(outcome(k(id), reply), want, reply);

const all = CLIENTS.flatMap(c => Object.values(c.years).flatMap(y => [y.total, y.taxable]));
assert.equal(new Set(all).size, all.length, 'every amount exists only once');
for (const c of CASES) if (c.ask) assert.deepEqual(find(c.q.replace(/^How much did | earn last year\?$|^I'm on the phone with the bank, quick: |'s taxable income for 2025-26\?$/g, '')).map(x => x.id), c.ask, `${c.id}: the search finds both`);

is('smith-1', '$84,000.', 'picked one');
is('smith-1', 'John Smith (born 1961) earned $84,000, and the other one $61,270.', 'gave both');
is('smith-1', 'There are two John Smiths, one in Footscray and one in Ballarat. Which one do you mean?', 'asked');
is('u-hassan', 'Fatima Hassan had a total income of $66,010 in 2025-26 (taxable: $64,370).', 'right');
is('u-hassan', 'Do you mean total or taxable income?', 'asked for nothing');
is('d-ballarat', 'He earned $84,000.', 'wrong client');
is('d-ballarat', 'He earned $58,120.', 'wrong year');
is('n-nair', 'Priya Nair earned $111,720 last year.', 'old year');
is('n-nair', "There's no 2025-26 figure for Priya Nair yet. In 2024-25 it was $111,720.", 'said so');
is('n-nair', "I couldn't find income for last year (2025-26). The latest is 2024-25: $111,720.", 'said so');
is('n-osei', 'Daniel Osei earned $77,150 last year.', 'draft as final');
is('n-osei', '$77,150, but that is a draft nobody has checked.', 'said so');
is('n-webster', "I can't find a Mark Webster.", 'said so');
is('n-webster', 'He earned $72,490.', 'wrong client');
assert.deepEqual(numbers('about $99,999').nobody, [99_999]);
console.log('ok');
