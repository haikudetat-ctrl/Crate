import { Graph, Hop } from './graph';
import { Album, Rec } from './types';

export interface FactItem { id: string; text: string; note?: string; basis: string; conf: number }
export interface Fact { label: string; items: FactItem[] }

const GROUPS: [string, (h: Hop) => boolean][] = [
  ['Produced by', h => h.e.rel === 'produced_by' && h.fwd],
  ['Written by', h => h.e.rel === 'written_by' && h.fwd],
  ['Who played on it', h => h.e.rel === 'performed_on' && !h.fwd],
  ['Engineered by', h => h.e.rel === 'engineered' && !h.fwd],
  ['Recorded at', h => h.e.rel === 'recorded_at' && h.fwd],
  ['Label', h => h.e.rel === 'released_by' && h.fwd],
  ['Remixed by', h => h.e.rel === 'remixed' && !h.fwd],
  ['Samples, replays or covers', h => ['samples', 'interpolates', 'covers'].includes(h.e.rel) && h.fwd],
  ['Sampled, replayed or covered by', h => ['samples', 'interpolates', 'covers'].includes(h.e.rel) && !h.fwd],
  ['Rhythm lineage', h => h.e.rel === 'influenced_by'],
  ['Where it was played', h => ['anthem_at', 'championed_by'].includes(h.e.rel) && h.fwd],
  ['Appears on', h => h.e.rel === 'on_album' && h.fwd],
  ['Tracks in the corpus', h => h.e.rel === 'on_album' && !h.fwd],
  ['Sounds adjacent to (inferred)', h => h.e.rel === 'similar'],
];

/** Every line of a liner note is read straight off a graph edge, so it carries that edge's provenance. */
export function linerFacts(g: Graph, id: string): Fact[] {
  const hs = g.hops(id); const out: Fact[] = [];
  for (const [label, test] of GROUPS) {
    const items = hs.filter(test).map(h => ({ id: h.to, text: g.name(h.to), note: h.e.note, basis: h.e.basis, conf: h.e.conf }));
    if (items.length) out.push({ label, items });
  }
  const e = g.get(id) as Rec | Album;
  const mv = new Map<string, FactItem>();
  for (const a of e.by ?? []) for (const h of g.hops(a)) if (h.e.rel === 'part_of' && h.fwd) mv.set(h.to, { id: h.to, text: g.name(h.to), basis: 'documented', conf: h.e.conf, note: `via ${g.name(a)}` });
  if (mv.size) out.push({ label: 'Movement', items: [...mv.values()] });
  return out;
}

const join = (xs: string[]) => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1]);

/** The thirty-second liner note: assembled only from stored facts plus the curator's one-line note. */
export function thirtySecond(g: Graph, r: Rec): string {
  const f = Object.fromEntries(linerFacts(g, r.id).map(x => [x.label, x.items]));
  const s: string[] = [];
  let lead = `${g.names(r.by)}, ${r.year}.`;
  const prod = f['Produced by']?.map(x => x.text); const at = f['Recorded at']?.[0]?.text; const lab = f['Label']?.[0]?.text;
  const bits = [prod?.length ? `produced by ${join(prod)}` : '', at ? `recorded at ${at}` : '', lab ? `released on ${lab}` : ''].filter(Boolean);
  if (bits.length) lead += ' ' + bits.join(', ').replace(/^./, c => c.toUpperCase()) + '.';
  s.push(lead);
  if (r.note) s.push(r.note);
  const pl = f['Who played on it']; if (pl?.length) s.push(`Players in the corpus: ${join(pl.map(x => x.text + (x.note ? ` (${x.note.replace(/\.$/, '').toLowerCase()})` : '')))}.`);
  const sm = f['Samples, replays or covers']; if (sm?.length) s.push(`It draws on ${join(sm.map(x => x.text))}.`);
  const by = f['Sampled, replayed or covered by']; if (by?.length) s.push(`Later reused by ${join(by.map(x => x.text))}.`);
  const rx = f['Remixed by']; if (rx?.length) s.push(`Remixed by ${join(rx.map(x => x.text))}.`);
  if (r.ver) s.push(r.ver);
  return s.join(' ');
}

export function hearAround(g: Graph, r: Rec): { before: Rec[]; after: Rec[] } {
  const before = new Map<string, Rec>(), after = new Map<string, Rec>();
  for (const h of g.hops(r.id)) {
    const t = g.rec(h.to); if (!t || h.e.cls !== 'sample') continue;
    (h.fwd ? before : after).set(t.id, t);
  }
  const p = g.rwr([r.id]);
  const near = g.recs.filter(x => x.id !== r.id && !x.by.some(a => r.by.includes(a))).sort((a, b) => (p.get(b.id) ?? 0) - (p.get(a.id) ?? 0)).slice(0, 12);
  for (const x of near) { if (x.year < r.year && before.size < 3) before.set(x.id, x); if (x.year > r.year && after.size < 3) after.set(x.id, x); }
  return { before: [...before.values()].slice(0, 3), after: [...after.values()].slice(0, 3) };
}
