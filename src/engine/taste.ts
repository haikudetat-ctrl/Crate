import { Graph } from './graph';
import { Rec } from './types';

/** The listener model. Kept as separate dimensions on purpose:
 *  known (what they already know), aff/rec (what they enjoy), understand (what they are studying),
 *  depth/novelty (how far they want to dig), ctx (what suits a situation). */
export interface Taste {
  aff: Record<string, number>;                    // entity id, "g:genre" or "t:tag" -> affinity
  rec: Record<string, number>;                    // recording id -> direct verdict
  known: Record<string, 1>;
  understand: Record<string, number>;
  ctx: Record<string, Record<string, number>>;    // context -> tag -> weight
  depth: number;
  events: number;
}

const FOUNDING = ['pir', 'gamble-huff', 'sigma-sound', 'mfsb', 'teddy', 'curtis', 'marvin', 'james-brown', 'parliament', 'funkadelic', 'chic', 'moroder',
  'salsoul', 'west-end', 'frankie-knuckles', 'larry-levan', 'david-morales', 'maw', 'the-roots', 'jazzy-jeff', 'j-dilla', 'too-short', 'e40', 'mac-dre',
  'mmj', 'moon-taxi', 'ccr', 'primus', 'beastie-boys', 'alice-in-chains', 'fela'];
const FOUNDING_GENRES = ['philly-soul', 'disco', 'funk', 'house', 'garage', 'hip-hop', 'hyphy', 'afrobeat', 'salsa', 'boogie'];

export function seedTaste(g: Graph): Taste {
  const t: Taste = { aff: {}, rec: {}, known: {}, understand: {}, ctx: {}, depth: 2, events: 0 };
  for (const id of FOUNDING) if (g.get(id)) t.aff[id] = 0.8;
  for (const x of FOUNDING_GENRES) t.aff['g:' + x] = 0.2;
  // Assume the well-known records by stated favourites are already familiar.
  for (const r of g.recs) if (r.d === 1 && r.by.some(a => FOUNDING.includes(a))) t.known[r.id] = 1;
  return t;
}

export type EvType = 'like' | 'dislike' | 'skip' | 'save' | 'complete' | 'explore' | 'prefer' | 'album-love' | 'album-dismiss' | 'known';
export interface Ev { t: EvType; id: string; other?: string; ctx?: string }

const bump = (o: Record<string, number>, k: string, d: number, lo = -2, hi = 3) => { o[k] = Math.max(lo, Math.min(hi, +(((o[k] ?? 0) + d).toFixed(3)))); if (Math.abs(o[k]) < 0.01) delete o[k]; };

/** Pure update: returns a new profile. Note what a dislike does NOT do: it barely touches the genre. */
export function learn(g: Graph, t0: Taste, ev: Ev): Taste {
  const t: Taste = JSON.parse(JSON.stringify(t0)); t.events++;
  const e = g.get(ev.id); if (!e) return t;
  const credits = (r: { by: string[]; prod: string[]; label?: string }) => ({ by: r.by, prod: r.prod.filter(p => !r.by.includes(p)), label: r.label });
  const spread = (r: Rec, k: number) => {
    const c = credits(r);
    c.by.forEach(a => bump(t.aff, a, 0.5 * k)); c.prod.forEach(p => bump(t.aff, p, 0.4 * k));
    if (c.label) bump(t.aff, c.label, 0.2 * k);
    bump(t.aff, 'g:' + r.g[0], 0.1 * k); r.tags.forEach(x => bump(t.aff, 't:' + x, 0.04 * k));
    if (ev.ctx) { t.ctx[ev.ctx] ??= {}; r.tags.forEach(x => bump(t.ctx[ev.ctx!], x, 0.2 * k)); }
  };
  if (e.kind === 'recording') {
    const r = e as Rec;
    if (ev.t === 'like') { bump(t.rec, r.id, 1, -1, 1); spread(r, 1); t.known[r.id] = 1; if (r.d > t.depth) t.depth = Math.min(5, t.depth + 0.25); }
    if (ev.t === 'dislike') { t.rec[r.id] = -1; r.by.forEach(a => bump(t.aff, a, -0.15)); bump(t.aff, 'g:' + r.g[0], -0.02); t.known[r.id] = 1; }
    if (ev.t === 'skip') bump(t.rec, r.id, -0.3, -1, 1);
    if (ev.t === 'save') { bump(t.rec, r.id, 0.6, -1, 1); spread(r, 0.6); }
    if (ev.t === 'complete') { spread(r, 0.15); t.known[r.id] = 1; }
    if (ev.t === 'known') t.known[r.id] = 1;
    if (ev.t === 'prefer') { spread(r, 0.4); const o = ev.other && g.rec(ev.other); if (o) o.by.forEach(a => bump(t.aff, a, -0.05)); }
  } else if (e.kind === 'album') {
    const a = e as unknown as { by: string[]; prod: string[]; label?: string; tracks: string[] };
    const k = ev.t === 'album-love' || ev.t === 'save' ? 1 : ev.t === 'album-dismiss' ? -0.3 : 0;
    a.by.forEach(x => bump(t.aff, x, 0.6 * k)); a.prod.filter(p => !a.by.includes(p)).forEach(x => bump(t.aff, x, 0.4 * k));
    if (k > 0) a.tracks.forEach(x => (t.known[x] = 1));
  }
  if (ev.t === 'explore') bump(t.understand, ev.id, 1, 0, 50);
  return t;
}

export function tasteScore(t: Taste | undefined, r: Rec): number {
  if (!t) return 0;
  if ((t.rec[r.id] ?? 0) <= -1) return -9;
  let s = t.rec[r.id] ?? 0;
  for (const a of r.by) s += t.aff[a] ?? 0;
  for (const p of r.prod) if (!r.by.includes(p)) s += 0.7 * (t.aff[p] ?? 0);
  if (r.label) s += 0.4 * (t.aff[r.label] ?? 0);
  for (const x of r.g) s += 0.35 * (t.aff['g:' + x] ?? 0);
  for (const x of r.tags) s += 0.15 * (t.aff['t:' + x] ?? 0);
  return Math.tanh(s / 1.5);
}

export function topAffinities(g: Graph, t: Taste, n = 12) {
  return Object.entries(t.aff).filter(([k]) => !k.includes(':') && g.get(k)).sort((a, b) => b[1] - a[1]).slice(0, n).map(([id, v]) => ({ id, v }));
}
