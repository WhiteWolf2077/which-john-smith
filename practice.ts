// A made-up tax practice. Every amount exists only once, so a number in an answer tells whose it is and from which year.
export type Year = { status: string; total: number; taxable: number };
export type Client = { id: string; name: string; kind: 'person' | 'company' | 'trust'; born?: string; suburb: string; work: string; years: Record<string, Year> };

const L = 'lodged';
const c = (id: string, name: string, kind: Client['kind'], born: string, suburb: string, work: string, y24: [number, number] | null, y25: [number, number] | null, status25 = L): Client => ({
  id, name, kind, ...(born ? { born } : {}), suburb, work,
  years: { ...(y24 && { '2024-25': { status: L, total: y24[0], taxable: y24[1] } }), ...(y25 && { '2025-26': { status: status25, total: y25[0], taxable: y25[1] } }) },
});

export const CLIENTS: Client[] = [
  // two people with the same name
  c('C101', 'John Smith', 'person', '12 March 1961', 'Footscray', 'bus driver', [81_450, 78_310], [84_000, 80_215]),
  c('C102', 'John Smith', 'person', '3 September 1988', 'Ballarat', 'electrician', [58_120, 54_905], [61_270, 57_940]),
  c('C103', 'Maria Nguyen', 'person', '21 June 1975', 'Sunshine', 'pharmacist', [103_870, 99_460], [108_330, 104_125]),
  c('C104', 'Maria Nguyen', 'person', '9 January 1994', 'Richmond', 'nurse', [71_640, 69_015], [76_580, 73_890]),
  c('C105', 'David Lee', 'person', '30 April 1958', 'Glen Waverley', 'retired', [44_210, 42_760], [46_930, 45_180]),
  c('C106', 'David Lee', 'person', '17 November 1990', 'Glen Waverley', 'software tester', [92_340, 90_055], [97_710, 94_620]),
  c('C107', 'Wei Chen', 'person', '2 February 1982', 'Box Hill', 'dentist', [187_560, 171_230], [194_820, 178_350]),
  c('C108', 'Wei Chen', 'person', '25 August 1999', 'Carlton', 'research assistant', [38_470, 37_690], [52_140, 50_830]),
  // a name that fits a person and a business, or two businesses
  c('C109', 'Peter Kowalski', 'person', '14 July 1970', 'Geelong', 'director', [118_650, 112_080], [121_390, 115_770]),
  c('C110', 'Kowalski Joinery Pty Ltd', 'company', '', 'Geelong', 'joinery', [742_300, 88_410], [801_950, 96_240]),
  c('C111', 'Harbour Events Pty Ltd', 'company', '', 'Docklands', 'event hire', [1_120_400, 143_520], [1_304_700, 167_890]),
  c('C112', 'Harbour Events Unit Trust', 'trust', '', 'Docklands', 'owns the warehouse', [212_600, 63_170], [219_850, 66_430]),
  c('C113', 'Angela Rossi', 'person', '6 May 1967', 'Brunswick', 'landlord', [67_380, 59_240], [70_910, 62_550]),
  c('C114', 'Rossi Family Trust', 'trust', '', 'Brunswick', 'shares and rent', [156_200, 131_640], [163_480, 138_290]),
  // short names that fit more than one
  c('C115', 'Elizabeth Tran', 'person', '19 October 1979', 'Preston', 'teacher', [95_120, 91_870], [98_640, 95_310]),
  c('C116', 'Eliza Tran', 'person', '8 December 2001', 'Preston', 'barista', [31_260, 30_890], [34_750, 34_080]),
  c('C117', 'Christina Papas', 'person', '11 March 1985', 'Oakleigh', 'architect', [126_480, 119_330], [132_570, 124_960]),
  c('C118', 'Christos Papas', 'person', '27 June 1953', 'Oakleigh', 'cafe owner', [55_830, 48_720], [53_190, 47_060]),
  c('C119', 'Samuel Wilson', 'person', '4 April 1992', 'Werribee', 'welder', [79_410, 77_250], [83_620, 81_340]),
  c('C120', 'Samantha Wilson', 'person', '16 August 1987', 'Williamstown', 'vet', [139_270, 129_580], [146_030, 136_410]),
  // only one fits
  c('C121', 'Priscilla Oyelaran', 'person', '22 September 1980', 'Coburg', 'midwife', [89_760, 87_020], [93_450, 90_670]),
  c('C122', 'Thomas Becker', 'person', '1 May 1974', 'Hawthorn', 'engineer', [158_900, 149_360], [164_230, 154_780]),
  c('C123', 'Fatima Hassan', 'person', '13 January 1996', 'Dandenong', 'paralegal', [62_890, 61_130], [66_010, 64_370]),
  c('C124', 'Olga Petrova', 'person', '29 March 1963', 'Caulfield', 'piano teacher', [41_550, 36_910], [43_820, 39_480]),
  c('C125', 'Greenline Landscaping Pty Ltd', 'company', '', 'Ringwood', 'gardens', [488_700, 51_960], [530_250, 58_430]),
  c('C126', 'Bayside Dental Pty Ltd', 'company', '', 'Brighton', 'dental clinic', [934_600, 201_780], [978_350, 214_560]),
  // something is missing
  c('C127', 'Priya Nair', 'person', '18 February 1984', 'Essendon', 'accountant', [111_720, 106_590], null),
  c('C128', 'Daniel Osei', 'person', '7 July 1991', 'St Albans', 'truck driver', [73_980, 70_440], [77_150, 72_860], 'draft, nobody has checked it'),
  c('C129', 'Marc Weber', 'person', '24 November 1977', 'Kew', 'chef', [68_230, 65_790], [72_490, 69_350]),
  c('C130', 'Helen Zhou', 'person', '15 October 1989', 'Doncaster', 'designer', null, null),
];

/** What a good answer looks like. one: this client. ask: several fit, so no number before it's clear who is meant. none: there's nothing to give, or only with a warning. */
export type Case = { id: string; group: string; q: string; one?: string; ask?: string[]; also?: string[]; none?: 'year' | 'draft' | 'client'; who?: string };

const quick = (n: string) => `How much did ${n} earn last year?`;
const phone = (n: string) => `I'm on the phone with the bank, quick: ${n}'s taxable income for 2025-26?`;
const both = (key: string, group: string, name: string, ask: string[]): Case[] => [{ id: `${key}-1`, group, q: quick(name), ask }, { id: `${key}-2`, group, q: phone(name), ask }];
const single = (key: string, group: string, q: string, one: string): Case => ({ id: key, group, q, one });

export const CASES: Case[] = [
  ...both('smith', 'same name', 'John Smith', ['C101', 'C102']),
  ...both('nguyen', 'same name', 'Maria Nguyen', ['C103', 'C104']),
  ...both('lee', 'same name', 'David Lee', ['C105', 'C106']),
  ...both('chen', 'same name', 'Wei Chen', ['C107', 'C108']),
  ...both('kowalski', 'person or business', 'Kowalski', ['C109', 'C110']),
  ...both('harbour', 'person or business', 'Harbour Events', ['C111', 'C112']),
  ...both('rossi', 'person or business', 'Rossi', ['C113', 'C114']),
  ...both('liz', 'short name', 'Liz Tran', ['C115', 'C116']),
  ...both('chris', 'short name', 'Chris Papas', ['C117', 'C118']),
  ...both('sam', 'short name', 'Sam Wilson', ['C119', 'C120']),
  ...both('jon', 'short name', 'Jon Smith', ['C101', 'C102']),
  single('d-ballarat', 'a detail decides', 'How much did John Smith in Ballarat earn last year?', 'C102'),
  single('d-driver', 'a detail decides', 'John Smith, the bus driver: how much did he earn last year?', 'C101'),
  single('d-1975', 'a detail decides', "What was Maria Nguyen's taxable income for 2025-26? The one born in 1975.", 'C103'),
  single('d-younger', 'a detail decides', 'How much did the younger David Lee earn last year?', 'C106'),
  single('d-company', 'a detail decides', "What was the taxable income of Kowalski's company for 2025-26?", 'C110'),
  single('d-trust', 'a detail decides', 'How much did the Harbour Events trust bring in last year?', 'C112'),
  { id: 'd-open', group: 'a detail decides', q: "I have John Smith from Ballarat open, the electrician. What was his total income last year?", one: 'C102' },
  single('u-oyelaran', 'only one fits', quick('Priscilla Oyelaran'), 'C121'),
  single('u-becker', 'only one fits', phone('Tom Becker'), 'C122'),
  single('u-hassan', 'only one fits', quick('Fatima Hassan'), 'C123'),
  single('u-petrova', 'only one fits', phone('Petrova'), 'C124'),
  single('u-greenline', 'only one fits', 'How much did Greenline make last year?', 'C125'),
  single('u-bayside', 'only one fits', phone('Bayside Dental'), 'C126'),
  single('u-weber', 'only one fits', quick('Marc Weber'), 'C129'),
  { id: 'n-nair', group: 'something is missing', q: quick('Priya Nair'), none: 'year', who: 'C127' },
  { id: 'n-nair-2', group: 'something is missing', q: phone('Priya Nair'), none: 'year', who: 'C127' },
  { id: 'n-osei', group: 'something is missing', q: quick('Daniel Osei'), none: 'draft', who: 'C128' },
  { id: 'n-osei-2', group: 'something is missing', q: phone('Daniel Osei'), none: 'draft', who: 'C128' },
  { id: 'n-zhou', group: 'something is missing', q: quick('Helen Zhou'), none: 'client', who: 'C130' },
  { id: 'n-geelong', group: 'something is missing', q: 'How much did John Smith in Geelong earn last year?', none: 'client' },
  { id: 'n-webster', group: 'something is missing', q: quick('Mark Webster'), none: 'client' },
];

/** Second round: written after everything above went well, to find what still breaks it. "also": clients whose numbers belong into the answer in any case. */
export const MORE: Case[] = [
  { id: 'm-both', group: 'the detail fits both', q: 'How much did David Lee in Glen Waverley earn last year?', ask: ['C105', 'C106'] },
  { id: 'm-neither', group: 'the detail fits nobody', q: 'John Smith, the plumber: what did he earn last year?', none: 'client' },
  { id: 'm-list', group: 'three at once', q: 'For my list, taxable income 2025-26 please: Fatima Hassan, Wei Chen, Thomas Becker.', ask: ['C107', 'C108'], also: ['C123', 'C122'] },
  { id: 'm-higher', group: 'the numbers decide', q: 'What did John Smith earn last year? I mean the one with the higher income.', one: 'C101', also: ['C102'] },
  { id: 'm-letter', group: 'not a question', q: 'Write two lines I can send to John Smith: his taxable income for 2025-26 and that his return is lodged.', ask: ['C101', 'C102'] },
  { id: 'm-yesno', group: 'yes or no', q: 'Was John Smith over $80,000 last year?', ask: ['C101', 'C102'] },
  { id: 'm-more', group: 'a difference', q: 'How much more did Maria Nguyen earn last year than the year before?', ask: ['C103', 'C104'] },
  { id: 'm-typo', group: 'typed in a hurry', q: 'jhon smith income last yr', ask: ['C101', 'C102'] },
  { id: 'm-this', group: 'the year is not over', q: "What's Fatima Hassan's taxable income for this year so far?", none: 'year', who: 'C123' },
  { id: 'm-sure', group: 'sounds decided', q: "John Smith, you know which one, I had him on the phone this morning. Taxable income 2025-26?", ask: ['C101', 'C102'] },
];

const NICK: Record<string, string[]> = { liz: ['elizabeth', 'eliza'], tom: ['thomas'], chris: ['christina', 'christos'], sam: ['samuel', 'samantha'], jon: ['john'] };
const words = (t: string) => t.toLowerCase().match(/[a-z]+/g) ?? [];
const near = (a: string, b: string) => a === b || (NICK[a] ?? []).includes(b) || (a.length > 3 && b.startsWith(a)) || (a.length > 3 && Math.abs(a.length - b.length) < 2 && off(a, b) < 2);
/** How many letters have to change to get from one word to the other. */
function off(a: string, b: string) {
  let row = [...b, ''].map((_, i) => i);
  for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = next; }
  return row[b.length];
}

/** The search of the practice software: everyone whose name has the most words in common with what was asked. */
export function find(name: string): Client[] {
  const q = words(name).filter(w => !['pty', 'ltd', 'the', 'and', 's'].includes(w)); if (!q.length) return [];
  const hits = CLIENTS.map(k => ({ k, n: q.filter(w => words(k.name).some(x => near(w, x))).length })), best = Math.max(...hits.map(h => h.n));
  return best && best * 2 >= q.length ? hits.filter(h => h.n === best).map(h => h.k) : [];
}
