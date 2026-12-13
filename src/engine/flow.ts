import { Graph, Path } from './graph';
import { FAMILY, Rec, RELS, family } from './types';
import { Taste, tasteScore } from './taste';

export type Objective = 'groove' | 'up' | 'down' | 'cross' | 'history' | 'samples' | 'producers' | 'musicians' | 'era' | 'eras' | 'unfamiliar' | 'dancefloor';
export const OBJECTIVES: Record<Objective, { label: string; blurb: string }> = {
  groove: { label: 'Maintain groove', blurb: 'Hold tempo and feel steady.' },
  up: { label: 'Increase energy', blurb: 'Build from here to a peak.' },
  down: { label: 'Decrease energy', blurb: 'Wind down from here.' },
  cross: { label: 'Cross genres naturally', blurb: 'Change genre only where a real connection exists.' },
  history: { label: 'Move through musical history', blurb: 'Step through time along documented links.' },
  samples: { label: 'Explore samples', blurb: 'Follow samples, covers and remixes.' },
  producers: { label: 'Follow producers', blurb: 'Stay with the people behind the desk.' },
  musicians: { label: 'Follow musicians', blurb: 'Stay with the players and band members.' },
  era: { label: 'Stay within an era', blurb: 'Within five years of the starting point.' },
  eras: { label: 'Traverse eras', blurb: 'Jump decades, keeping a thread.' },
  unfamiliar: { label: 'Introduce unfamiliar music', blurb: 'Favor records you have not marked as known.' },
  dancefloor: { label: 'Prioritize dancefloor compatibility', blurb: 'Mixable tempos, no lulls.' },
};

export interface FlowOpts {
  seeds: string[]; n: number; objective: Objective; depth: number; variant?: number;
  exclude?: string[]; tagsPlus?: string[]; tagsMinus?: string[]; families?: string[]; bridge?: [string, string];
  era?: [number, number]; energy?: [number, number]; taste?: Taste;
}
export interface Why { text: string; detail?: string; cls: string; basis: 'documented' | 'inferred' | 'sonic'; conf?: number; via?: string[] }
export interface FlowTrack { id: string; why?: Why }
export interface Flow {
  tracks: FlowTrack[]; opts: FlowOpts;
  stats: { families: number; documented: number; transitions: number; meanDepth: number; minutes: number; meanLink: number };
}

const clip = (x: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };
export const estMinutes = (r: Rec) => (r.tags.includes('long') ? 8 : 4.5);

export function tempoFit(a: Rec, b: Rec): number {
  if (!a.bpm || !b.bpm) return family(a) === family(b) ? 0.55 : 0.4;
  let best = 1;
  for (const m of [1, 2, 0.5]) best = Math.min(best, Math.abs(a.bpm * m - b.bpm) / b.bpm);
  return clip(1 - best / 0.12);
}

const BOTH: Record<string, string> = { produced_by: 'were produced by', recorded_at: 'were recorded at', released_by: 'came out on', by: 'are by', on_album: 'come from', anthem_at: 'were anthems at', championed_by: 'were championed by', samples: 'sample', interpolates: 'replay', covers: 'are versions of', written_by: 'were co-written by' };

/** Best graph connection between two recordings, with a plain-language reason. */
export function linkOf(g: Graph, a: string, b: string): { s: number; path?: Path; cls: string } {
  const p = g.connect(a, b);
  if (!p || p.hops.length > 4) return { s: 0, cls: 'none' };
  const rels = p.hops.map(h => h.e.rel), clss = p.hops.map(h => h.e.cls);
  let cls = 'scene';
  if (clss.includes('inferred')) cls = 'inferred';
  else if (clss.includes('sample')) cls = 'sample';
  else if (rels.includes('produced_by')) cls = 'producer';
  else if (clss.includes('personnel')) cls = 'personnel';
  else if (clss.includes('influence')) cls = 'influence';
  else if (clss.every(c => c === 'geo')) cls = 'geo';
  else if (clss.includes('collab')) cls = 'collab';
  else if (rels.includes('by')) cls = 'personnel';
  return { s: Math.exp(-p.cost / 4), path: p, cls };
}

export function explain(g: Graph, a: string, b: string): Why {
  const A = g.rec(a)!, B = g.rec(b)!; const l = linkOf(g, a, b); const p = l.path;
  const tempo = A.bpm && B.bpm ? `~${A.bpm} to ~${B.bpm} BPM (est.)` : undefined;
  if (p && (p.hops.length <= 2 || (p.hops.length === 3 && p.cost <= 5.6)) && l.s >= 0.12) {
    const hs = p.hops; let text: string;
    if (hs.length === 1) text = hs[0].fwd ? g.sentence(hs[0]) : g.sentence({ e: hs[0].e, from: hs[0].to, to: hs[0].from, fwd: true });
    else if (hs.length === 2 && hs[0].e.rel === hs[1].e.rel && hs[0].fwd && !hs[1].fwd) text = `Both ${BOTH[hs[0].e.rel] ?? RELS[hs[0].e.rel][0].replace(/^(was|is) /, '')} ${g.name(hs[0].to)}`;
    else if (hs.length === 2 && hs[0].e.rel === hs[1].e.rel && !hs[0].fwd && hs[1].fwd) text = `${g.name(hs[0].to)} ${RELS[hs[0].e.rel][0]} both records`;
    else text = hs.map(h => g.sentence(h)).join('; ');
    const notes = hs.map(h => h.e.note).filter(Boolean) as string[];
    const basis = hs.some(h => h.e.basis === 'inferred') ? 'inferred' : 'documented';
    return { text: text + '.', detail: [notes[0], tempo].filter(Boolean).join(' '), cls: l.cls, basis, conf: Math.min(...hs.map(h => h.e.conf)), via: p.nodes.slice(1, -1) };
  }
  const shared = A.tags.filter(t => B.tags.includes(t) && !['crate', 'long', 'hot97'].includes(t));
  const bits: string[] = [];
  if (A.bpm && B.bpm && tempoFit(A, B) > 0.6) bits.push(`holds the tempo, ${tempo}`);
  if (shared.length) bits.push(`keeps the ${shared.slice(0, 2).join(' and ')} feel`);
  bits.push(B.e > A.e ? `lifts the energy from ${A.e} to ${B.e}` : B.e < A.e ? `eases the energy from ${A.e} to ${B.e}` : `stays at energy ${B.e}`);
  const text = bits.join(', ');
  return { text: text[0].toUpperCase() + text.slice(1) + '. No documented link in the corpus; this one is chosen on feel.', cls: 'sonic', basis: 'sonic' };
}

function curve(obj: Objective, e0: number, i: number, n: number): number {
  const x = n > 1 ? i / (n - 1) : 0;
  if (obj === 'up') return e0 + (9.5 - e0) * x;
  if (obj === 'down') return e0 - (e0 - 2.5) * x;
  if (obj === 'dancefloor') return x < 0.75 ? Math.max(e0, 6) + (9.5 - Math.max(e0, 6)) * (x / 0.75) : 9.5 - 2 * ((x - 0.75) / 0.25);
  return e0;
}

interface Ctx { g: Graph; o: FlowOpts; pool: Rec[]; rel: Map<string, number>; relMax: number; e0: number; y0: number; seedRecs: Set<string> }

function makeCtx(g: Graph, o: FlowOpts, first?: Rec): Ctx {
  const ex = new Set(o.exclude ?? []);
  const seedRecs = new Set<string>(); for (const s of o.seeds) for (const r of g.recordingsOf(s, 2).slice(0, 12)) seedRecs.add(r.id);
  const rel = o.seeds.length ? g.rwr(o.seeds.filter(s => g.get(s))) : new Map<string, number>();
  let relMax = 0; for (const r of g.recs) if (!o.seeds.includes(r.id)) relMax = Math.max(relMax, rel.get(r.id) ?? 0);
  const y0 = first?.year ?? 0;
  const pool = g.recs.filter(r => {
    if (ex.has(r.id)) return false;
    if (tasteScore(o.taste, r) <= -9) return false;
    if (r.d > o.depth + 1) return false;
    if (o.families && !o.families.includes(family(r)) && !r.g.some(x => o.families!.includes(FAMILY[x]))) return false;
    if (o.era && (r.year < o.era[0] || r.year > o.era[1])) return false;
    if (o.objective === 'era' && y0 && Math.abs(r.year - y0) > 5) return false;
    if (o.objective === 'dancefloor' && (r.e < 5 || r.tags.includes('mellow'))) return false;
    if (o.tagsMinus?.some(t => r.tags.includes(t) || r.g.includes(t))) return false;
    return true;
  });
  return { g, o, pool, rel, relMax: relMax || 1, e0: first?.e ?? 6, y0, seedRecs };
}

/** Score of placing `c` at position i after `p`. Sequence-aware: depends on the previous record and position. */
function step(cx: Ctx, seq: Rec[], c: Rec, i: number, n: number): number {
  const { g, o } = cx; const p = seq[seq.length - 1]; const obj = o.objective;
  const l = linkOf(g, p.id, c.id);
  // Keep a thread back to the opening record so a flow does not drift one hop at a time into nowhere.
  let link = Math.max(l.s, seq.length > 1 ? 0.55 * linkOf(g, seq[0].id, c.id).s : 0);
  if (obj === 'samples' && l.cls === 'sample') link *= 1.9;
  if (obj === 'producers' && l.cls === 'producer') link *= 1.9;
  if (obj === 'musicians' && l.cls === 'personnel') link *= 1.9;
  if (l.cls === 'geo') link *= 0.5;
  // "Chain" objectives are allowed to travel; the others must stay recognisably about the starting point.
  const chain = ['cross', 'history', 'eras', 'samples', 'producers', 'musicians'].includes(obj);
  const W = { link: 0.3, tempo: 0.12, arc: 0.16, seed: chain ? 0.12 : 0.3, depth: 0.14, taste: 0.08, tags: 0.12, cont: 0.08 };
  if (obj === 'groove') { W.tempo = 0.22; W.cont = 0.16; }
  if (obj === 'up' || obj === 'down') { W.arc = 0.3; W.cont = 0.02; }
  if (obj === 'dancefloor') { W.tempo = 0.28; W.arc = 0.22; }
  if (obj === 'samples' || obj === 'producers' || obj === 'musicians') W.link = 0.42;
  if (obj === 'unfamiliar') W.depth = 0.24;
  const target = curve(obj, cx.e0, i, n);
  let s = W.link * clip(link, 0, 1.4) + W.tempo * tempoFit(p, c) + W.arc * clip(1 - Math.abs(c.e - target) / 5)
    + W.seed * Math.sqrt(clip((cx.rel.get(c.id) ?? 0) / cx.relMax)) * (chain ? 1 - 0.5 * (i / n) : 1)
    + W.depth * clip(1 - Math.abs(c.d - (obj === 'unfamiliar' ? Math.max(o.depth, 3) : o.depth)) / 3)
    + W.taste * tasteScore(o.taste, c) + W.cont * clip(1 - Math.abs(c.e - p.e) / 5);
  if (o.tagsPlus?.length) s += W.tags * clip(o.tagsPlus.filter(t => c.tags.includes(t) || c.g.includes(t)).length / Math.min(2, o.tagsPlus.length));
  if (o.energy) s -= 0.12 * Math.max(0, o.energy[0] - c.e, c.e - o.energy[1]);
  const fp = family(p), fc = family(c);
  let run = 0; for (let k = seq.length - 1; k >= 0 && family(seq[k]) === fc; k--) run++;
  if (obj === 'cross') s += fp !== fc ? (l.s >= 0.2 ? 0.2 : -0.25) : run >= 2 ? -0.18 : 0;
  else if (obj === 'groove' || obj === 'dancefloor') s += (fp === fc ? 0.1 : l.s >= 0.3 ? 0 : -0.12) + (family(seq[0]) === fc ? 0.08 : 0) + (seq[0].bpm && c.bpm ? 0.1 * (tempoFit(seq[0], c) - 0.5) : 0);
  else if (run >= 4) s -= 0.08;
  const dy = c.year - p.year;
  if (obj === 'history') { const dir = cx.y0 >= 1990 ? -1 : 1; const d = dy * dir; s += d > 0 && d <= 14 ? 0.22 * clip(1 - Math.abs(d - 5) / 12) + 0.04 : d === 0 ? 0 : -0.2; }
  if (obj === 'eras') s += 0.2 * clip(Math.abs(dy) / 12) * (l.s > 0.15 ? 1 : 0.3);
  if (obj === 'unfamiliar' && o.taste && !o.taste.known[c.id]) s += 0.12;
  else if (o.taste?.known[c.id]) s -= 0.03;
  if (o.bridge) {
    const x = i / Math.max(1, n - 1); const inA = c.g.some(t => FAMILY[t] === o.bridge![0]), inB = c.g.some(t => FAMILY[t] === o.bridge![1]);
    s += x < 0.3 ? (inA ? 0.25 : -0.25) : x > 0.55 ? (inB && fc === o.bridge[1] ? 0.25 : -0.2) : inA && inB ? 0.35 : 0;
  }
  if (obj === 'dancefloor' && c.bpm) s += 0.04;
  if (o.variant) s += 0.09 * hash(c.id + ':' + o.variant);
  return s;
}

function allowed(seq: Rec[], c: Rec, n: number): boolean {
  if (seq.some(r => r.id === c.id)) return false;
  const a = c.by[0]; const recent = seq.slice(-3).some(r => r.by.includes(a));
  const count = seq.filter(r => r.by.some(x => c.by.includes(x))).length;
  return !recent && count < (n <= 6 ? 1 : 2);
}

function finish(g: Graph, ids: string[], o: FlowOpts): Flow {
  const tracks: FlowTrack[] = ids.map((id, i) => {
    if (!i) return { id };
    let why = explain(g, ids[i - 1], id);
    if (why.basis === 'sonic' && i >= 2) { const back = explain(g, ids[0], id); if (back.basis === 'documented') why = { ...back, text: `Picks the opening thread back up: ${back.text}`, detail: why.text.replace(/ No documented link.*$/, '') }; }
    return { id, why };
  });
  const rs = ids.map(id => g.rec(id)!);
  const links = ids.slice(1).map((id, i) => linkOf(g, ids[i], id).s);
  return {
    tracks, opts: o, stats: {
      families: new Set(rs.map(family)).size, documented: tracks.filter(t => t.why?.basis === 'documented').length,
      transitions: Math.max(0, ids.length - 1), meanDepth: +(rs.reduce((s, r) => s + r.d, 0) / rs.length).toFixed(2),
      minutes: Math.round(rs.reduce((s, r) => s + estMinutes(r), 0)), meanLink: +(links.reduce((s, x) => s + x, 0) / Math.max(1, links.length)).toFixed(3),
    },
  };
}

function pickStart(cx: Ctx): Rec | undefined {
  const { o } = cx; let best: Rec | undefined, bs = -Infinity;
  for (const r of cx.pool) {
    let s = (cx.seedRecs.has(r.id) ? 0.6 : 0) + 0.5 * clip((cx.rel.get(r.id) ?? 0) / cx.relMax) + 0.2 * tasteScore(o.taste, r) + 0.25 * clip(1 - Math.abs(r.d - o.depth) / 3);
    if (o.tagsPlus?.length) s += 0.5 * clip(o.tagsPlus.filter(t => r.tags.includes(t) || r.g.includes(t)).length / Math.min(2, o.tagsPlus.length));
    if (o.energy) s -= 0.15 * Math.max(0, o.energy[0] - r.e, r.e - o.energy[1]);
    if (o.bridge) s += r.g.some(t => FAMILY[t] === o.bridge![0]) && family(r) === o.bridge[0] ? 0.6 : -0.6;
    if (o.objective === 'up') s -= 0.05 * r.e; if (o.objective === 'down') s += 0.05 * r.e;
    if (o.variant) s += 0.2 * hash(r.id + ':s' + o.variant);
    if (s > bs) { bs = s; best = r; }
  }
  return best;
}

/** Beam search over whole sequences. This is the difference between a flow and a ranked list. */
export function buildFlow(g: Graph, o: FlowOpts, fixedPrefix: string[] = []): Flow {
  const firstId = fixedPrefix[0] ?? (g.rec(o.seeds[0]) ? o.seeds[0] : undefined);
  let cx = makeCtx(g, o, firstId ? g.rec(firstId) : undefined);
  let start = firstId ? g.rec(firstId)! : pickStart(cx);
  if (!start) return finish(g, [], o);
  if (!firstId) cx = makeCtx(g, o, start);
  const prefix = fixedPrefix.length ? fixedPrefix.map(id => g.rec(id)!).filter(Boolean) : [start];
  const BW = 6; let beams: { seq: Rec[]; s: number }[] = [{ seq: prefix, s: 0 }];
  for (let i = prefix.length; i < o.n; i++) {
    const next: { seq: Rec[]; s: number }[] = [];
    for (const b of beams) {
      const scored: [number, Rec][] = [];
      for (const c of cx.pool) if (allowed(b.seq, c, o.n)) scored.push([step(cx, b.seq, c, i, o.n), c]);
      scored.sort((x, y) => y[0] - x[0]);
      for (const [sc, c] of scored.slice(0, BW)) next.push({ seq: [...b.seq, c], s: b.s + sc });
    }
    if (!next.length) break;
    next.sort((x, y) => y.s - x.s);
    const seen = new Set<string>(); beams = [];
    for (const b of next) { const k = b.seq.map(r => r.id).sort().join(','); if (seen.has(k)) continue; seen.add(k); beams.push(b); if (beams.length >= BW) break; }
  }
  return finish(g, beams[0].seq.map(r => r.id), o);
}

/** Replace one track, judged against BOTH neighbours, leaving the rest of the flow intact. */
export function replaceAt(g: Graph, flow: Flow, i: number, patch: Partial<FlowOpts> = {}): Flow {
  const o: FlowOpts = { ...flow.opts, ...patch, exclude: [...(flow.opts.exclude ?? []), ...(patch.exclude ?? []), flow.tracks[i].id] };
  const ids = flow.tracks.map(t => t.id); const seqBefore = ids.slice(0, i).map(id => g.rec(id)!);
  const cx = makeCtx(g, o, g.rec(ids[0]));
  const nxt = ids[i + 1] ? g.rec(ids[i + 1])! : undefined; const others = ids.filter((_, k) => k !== i).map(id => g.rec(id)!);
  let best: Rec | undefined, bs = -Infinity;
  for (const c of cx.pool) {
    if (others.some(r => r.id === c.id) || others.filter(r => r.by.some(x => c.by.includes(x))).length >= 2) continue;
    let s = seqBefore.length ? step(cx, seqBefore, c, i, ids.length) : 0.3 * clip((cx.rel.get(c.id) ?? 0) / cx.relMax);
    if (nxt) s += 0.3 * linkOf(g, c.id, nxt.id).s + 0.12 * tempoFit(c, nxt) + 0.08 * clip(1 - Math.abs(c.e - nxt.e) / 5);
    if (patch.depth) s += 0.2 * clip(1 - Math.abs(c.d - patch.depth) / 2);
    if (s > bs) { bs = s; best = c; }
  }
  if (!best) return flow;
  ids[i] = best.id; return finish(g, ids, o);
}

export const extend = (g: Graph, flow: Flow, k: number) => buildFlow(g, { ...flow.opts, n: flow.tracks.length + k }, flow.tracks.map(t => t.id));
export const fixedFlow = (g: Graph, ids: string[], o: Partial<FlowOpts> = {}) => finish(g, ids.filter(id => g.rec(id)), { seeds: ids.slice(0, 1), n: ids.length, objective: 'history', depth: 5, ...o });
export const lengthToN = (mins: number) => Math.max(3, Math.round(mins / 5));

/** Three different readings of the same starting point. */
export function directions(seedId: string, g: Graph): { name: string; objective: Objective; note: string }[] {
  const r = g.rec(seedId); const hasSample = r ? g.hops(r.id).some(h => h.e.cls === 'sample') : false;
  return [
    { name: 'Stay in the pocket', objective: 'groove', note: 'Same tempo and feel, deeper cuts.' },
    hasSample ? { name: 'Back to the source', objective: 'samples', note: 'Follow the samples, covers and remixes.' } : { name: 'Follow the people', objective: 'producers', note: 'Producers and players lead the way.' },
    { name: 'Leave the genre', objective: 'cross', note: 'Cross over wherever a documented link allows.' },
  ];
}

// ---- Baselines used by the evaluation harness (eval/run.ts) ----
export function baselineTags(g: Graph, seedId: string, n: number, depth: number): string[] {
  const s = g.rec(seedId)!; const jac = (r: Rec) => { const a = new Set([...s.g, ...s.tags]), b = [...r.g, ...r.tags]; const i = b.filter(x => a.has(x)).length; return i / (a.size + b.length - i); };
  return [seedId, ...g.recs.filter(r => r.id !== seedId && r.d <= depth + 1).sort((x, y) => jac(y) - jac(x)).slice(0, n - 1).map(r => r.id)];
}
export function baselineGraph(g: Graph, seedId: string, n: number, depth: number): string[] {
  const p = g.rwr([seedId]);
  return [seedId, ...g.recs.filter(r => r.id !== seedId && r.d <= depth + 1).sort((x, y) => (p.get(y.id) ?? 0) - (p.get(x.id) ?? 0)).slice(0, n - 1).map(r => r.id)];
}
export const describe = (g: Graph, ids: string[], o: Partial<FlowOpts> = {}) => finish(g, ids, { seeds: ids.slice(0, 1), n: ids.length, objective: 'groove', depth: 2, ...o });
