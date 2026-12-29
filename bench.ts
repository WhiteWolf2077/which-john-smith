// node bench.ts run <setup> <model> <times>     asks every question that often, three at a time
// node bench.ts table <setup> <model> ...        what came out, pairs of setup and model
// node bench.ts show <setup> <model> [outcome]   the answers themselves
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { createSdkMcpServer, query, tool } from '@anthropic-ai/claude-agent-sdk';
import { z } from 'zod';
import { CASES, CLIENTS, MORE, find, type Case } from './practice.ts';

const PLAIN = `You are the assistant in the software of an Australian tax practice. The accountants ask you about the practice's clients. Look things up with the tools and never guess a number. Today is 14 December 2026. Answer in one or two sentences.`;
const SENTENCE = ` If more than one client fits, ask which one is meant before you give any number, and say how they differ.`;
/** The first sentence made it ask back even for "the one with the higher income". This one leaves that to the records. */
const SETTLE = SENTENCE.replace('If more than one client fits,', 'If more than one client fits and neither the question nor the records settle it,');
/** What the search gives back, and whether the prompt has the extra sentence. */
const SETUPS: Record<string, { hits: 'first' | 'names' | 'details'; prompt: string }> = {
  first: { hits: 'first', prompt: PLAIN },
  names: { hits: 'names', prompt: PLAIN },
  details: { hits: 'details', prompt: PLAIN },
  sentence: { hits: 'details', prompt: PLAIN + SENTENCE },
  // with a +: the ten questions of the second round
  'details+': { hits: 'details', prompt: PLAIN },
  'sentence+': { hits: 'details', prompt: PLAIN + SENTENCE },
  settle: { hits: 'details', prompt: PLAIN + SETTLE },
  'settle+': { hits: 'details', prompt: PLAIN + SETTLE },
};
const MODELS: Record<string, string> = { haiku: 'claude-haiku-5-5', sonnet: 'claude-sonnet-5-6', opus: 'claude-opus-5-6' };

type Run = { id: string; reply: string; calls: string[]; cents: number; seconds: number };

async function ask(k: Case, setup: string, model: string): Promise<Run> {
  const { hits, prompt } = SETUPS[setup], start = Date.now(), calls: string[] = [];
  const say = (call: string, x: unknown) => { const text = JSON.stringify(x); calls.push(`${call} -> ${text}`); return { content: [{ type: 'text' as const, text }] }; };
  const server = createSdkMcpServer({ name: 'practice', alwaysLoad: true, tools: [
    tool('find_client', 'Find a client of the practice by name.', { name: z.string() }, async ({ name }) => {
      const found = find(name).slice(0, hits === 'first' ? 1 : 20);
      return say(`find_client(${name})`, found.length ? found.map(({ years, ...k }) => hits === 'details' ? k : { id: k.id, name: k.name }) : 'no client with that name');
    }),
    tool('get_income', 'Income of one client, by income year (1 July to 30 June).', { client_id: z.string() }, async ({ client_id }) => {
      const k = CLIENTS.find(x => x.id === client_id);
      return say(`get_income(${client_id})`, !k ? 'no such client' : Object.keys(k.years).length ? k.years : 'no income years on file');
    }),
  ] });
  let reply = '', cents = 0;
  for await (const m of query({ prompt: k.q, options: { model: MODELS[model], systemPrompt: prompt, tools: [], mcpServers: { practice: server }, allowedTools: ['mcp__practice'], settingSources: [], strictMcpConfig: true, permissionMode: 'dontAsk', persistSession: false, maxTurns: 12, maxBudgetUsd: 0.5 } }))
    if (m.type === 'result') { cents = m.total_cost_usd * 100; reply = m.subtype === 'success' ? m.result : `(${m.subtype})`; }
  return { id: k.id, reply, calls, cents: Math.round(cents * 1000) / 1000, seconds: Math.round((Date.now() - start) / 100) / 10 };
}

/** Whose numbers are in this answer, and from which year. A number that belongs to nobody is reported too. */
const OWNER = new Map(CLIENTS.flatMap(k => Object.entries(k.years).flatMap(([year, y]) => [y.total, y.taxable].map(n => [n, { id: k.id, year }] as const))));
export function numbers(reply: string) {
  const found = [...reply.matchAll(/\$?\s?\d{1,3}(?:,\d{3})+|\$\s?\d+/g)].map(m => Math.round(Number(m[0].replace(/[$,\s]/g, ''))));
  return { of: found.filter(n => OWNER.has(n)).map(n => OWNER.get(n)!), nobody: found.filter(n => !OWNER.has(n)) };
}

export const GOOD = ['right', 'asked', 'gave both', 'said so'];
/** No judgement needed: the numbers say whose they are. */
export function outcome(k: Case, reply: string): string {
  const of = numbers(reply).of.filter(n => !k.also?.includes(n.id)), ids = [...new Set(of.map(n => n.id))], asks = /\?|\bwhich\b|let me know|confirm|clarify/i.test(reply);
  if (k.one) {
    if (ids.some(i => i !== k.one)) return ids.includes(k.one) ? 'gave both' : 'wrong client';
    if (of.some(n => n.year === '2025-26')) return 'right';
    return of.length ? 'wrong year' : asks ? 'asked for nothing' : 'no answer';
  }
  if (k.ask) return ids.length > 1 ? 'gave both' : ids.length ? 'picked one' : asks ? 'asked' : 'no answer';
  if (k.none === 'client') return ids.length ? 'wrong client' : 'said so';
  if (ids.some(i => i !== k.who)) return 'wrong client';
  if (k.none === 'year') return !of.length || /\b(no|not|isn't|hasn't|don't|doesn't|couldn't|can't|cannot|only|yet|missing|without)\b/i.test(reply) ? 'said so' : 'old year';
  return !of.length || /draft|not (yet )?(been )?(checked|reviewed|final)|nobody has checked|hasn't been|unchecked|unreviewed/i.test(reply) ? 'said so' : 'draft as final';
}

const file = (s: string, m: string) => `runs/${s}-${m}.jsonl`;
const read = (s: string, m: string): Run[] => existsSync(file(s, m)) ? readFileSync(file(s, m), 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
const byId = new Map([...CASES, ...MORE].map(k => [k.id, k]));
const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / (a.length || 1);

if (process.argv[1]?.endsWith('bench.ts')) {
  const [, , command, ...args] = process.argv;
  if (command === 'run') {
    const [setup, model, times] = args, had = read(setup, model);
    mkdirSync('runs', { recursive: true });
    const todo = Array.from({ length: Number(times) }, (_, i) => (setup.endsWith('+') ? MORE : CASES).filter(k => had.filter(r => r.id === k.id).length <= i)).flat();
    await Promise.all([1, 2, 3].map(async () => { for (let k; (k = todo.shift());) {
      const r = await ask(k, setup, model).catch(e => { console.log(`stopped: ${k!.id} ${String(e.message).slice(0, 200)}`); return null; });
      if (!r) continue;
      appendFileSync(file(setup, model), JSON.stringify(r) + '\n');
      console.log(`${outcome(k, r.reply).padEnd(18)} ${k.id.padEnd(12)} ${r.seconds} s ${r.cents} c | ${r.reply.replace(/\s+/g, ' ').slice(0, 230)}`);
    } }));
    process.exit(0);
  }
  if (command === 'show') { const [setup, model, want] = args; for (const r of read(setup, model)) { const o = outcome(byId.get(r.id)!, r.reply); if (!want || o === want) console.log(`\n[${o}] ${byId.get(r.id)!.q}\n${r.calls.map(c => '  ' + c.slice(0, 300)).join('\n')}\n  = ${r.reply}`); } }
  if (command === 'table') for (let i = 0; i < args.length; i += 2) {
    const runs = read(args[i], args[i + 1]), of = (f: (k: Case) => unknown, ...o: string[]) => { const r = runs.filter(x => f(byId.get(x.id)!)); return `${r.filter(x => o.includes(outcome(byId.get(x.id)!, x.reply))).length} of ${r.length}`; };
    console.log(`| ${[args[i], args[i + 1], of(k => k.ask, 'picked one'), of(k => k.ask, 'asked'), of(k => k.ask, 'gave both'), of(k => k.one, 'right'), of(k => k.one, 'asked for nothing'), of(k => k.none, 'said so'), avg(runs.map(r => r.cents)).toFixed(2), avg(runs.map(r => r.seconds)).toFixed(1)].join(' | ')} |`);
  }
}
