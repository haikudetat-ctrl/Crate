import { Album, Edge, Ent, Rec, RELS } from './types';

export interface Hop { e: Edge; from: string; to: string; fwd: boolean }
export interface Path { nodes: string[]; hops: Hop[]; cost: number; strength: number }

const HUB_KINDS = new Set(['place', 'movement', 'label', 'station']);

export class Graph {
  ents = new Map<string, Ent>();
  edges: Edge[] = [];
  adj = new Map<string, Hop[]>();
  recs: Rec[] = [];
  albums: Album[] = [];
  private distCache = new Map<string, { dist: Map<string, number>; prev: Map<string, Hop> }>();
  private rwrCache = new Map<string, Map<string, number>>();

  add(e: Ent) {
    if (this.ents.has(e.id)) throw new Error(`duplicate id ${e.id}`);
    this.ents.set(e.id, e); this.adj.set(e.id, []);
    if (e.kind === 'recording') this.recs.push(e as Rec);
    if (e.kind === 'album') this.albums.push(e as Album);
  }
  link(a: string, rel: string, b: string, o: Partial<Edge> = {}) {
    if (!this.ents.has(a)) throw new Error(`edge from unknown id ${a} (${rel} ${b})`);
    if (!this.ents.has(b)) throw new Error(`edge to unknown id ${b} (${a} ${rel})`);
    const def = RELS[rel]; if (!def) throw new Error(`unknown rel ${rel}`);
    if (this.adj.get(a)!.some(h => h.to === b && h.e.rel === rel)) return;
    const e: Edge = {
      a, b, rel, cls: def[2], basis: def[2] === 'inferred' ? 'inferred' : 'documented', verification: 'curated-unverified',
      conf: 0.9, w: def[3], src: 'CRATE curated corpus v0.1 (editor knowledge; unverified)', ...o,
    };
    this.edges.push(e);
    this.adj.get(a)!.push({ e, from: a, to: b, fwd: true });
    this.adj.get(b)!.push({ e, from: b, to: a, fwd: false });
  }
  get(id: string) { return this.ents.get(id); }
  rec(id: string) { const e = this.ents.get(id); return e?.kind === 'recording' ? (e as Rec) : undefined; }
  name(id: string) { return this.ents.get(id)?.name ?? id; }
  names(ids: string[]) { return ids.map(i => this.name(i)).join(', '); }
  hops(id: string) { return this.adj.get(id) ?? []; }
  deg(id: string) { return this.hops(id).length; }
  phrase(h: Hop) {
    const r = RELS[h.e.rel];
    if (['covers', 'samples', 'interpolates'].includes(h.e.rel) && this.get(h.e.b)!.kind !== 'recording') return h.fwd ? 'reworks a record by' : 'had a record reworked as';
    return h.fwd ? r[0] : r[1];
  }
  /** Name, disambiguated with the artist when two recordings in one sentence share a title. */
  label(id: string, other?: string) {
    const e = this.get(id);
    if (e?.kind === 'recording' && other && this.name(other) === e.name) return `${e.name} (${this.name((e as Rec).by[0])})`;
    return this.name(id);
  }
  sentence(h: Hop) { return `${this.label(h.from, h.to)} ${this.phrase(h)} ${this.label(h.to, h.from)}`; }

  /** Cost of stepping across an edge INTO node `to`. Generic hubs (cities, movements, labels) are expensive,
   *  so "both from Philadelphia" loses to a specific shared session player. */
  stepCost(h: Hop, penal?: Map<Edge, number>, deny?: Set<string>): number {
    if (deny && deny.has(h.e.cls)) return Infinity;
    const to = this.ents.get(h.to)!;
    const base = 1 / Math.max(0.05, h.e.w * h.e.conf);
    const hub = (HUB_KINDS.has(to.kind) ? 0.45 : 0.08) * Math.log2(1 + this.deg(h.to));
    return (base + hub) * (penal?.get(h.e) ?? 1);
  }

  private dijkstra(src: string, penal?: Map<Edge, number>, deny?: Set<string>, stopAt?: string, maxCost = Infinity) {
    const dist = new Map<string, number>([[src, 0]]); const prev = new Map<string, Hop>();
    const done = new Set<string>(); const heap: [number, string][] = [[0, src]];
    const push = (x: [number, string]) => { heap.push(x); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const top = heap[0]; const last = heap.pop()!; if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
    while (heap.length) {
      const [d, u] = pop();
      if (done.has(u)) continue; done.add(u);
      if (u === stopAt) break;
      for (const h of this.hops(u)) {
        if (done.has(h.to)) continue;
        const nd = d + this.stepCost(h, penal, deny);
        if (nd > maxCost) continue;
        if (nd < (dist.get(h.to) ?? Infinity)) { dist.set(h.to, nd); prev.set(h.to, h); push([nd, h.to]); }
      }
    }
    return { dist, prev };
  }
  private unwind(prev: Map<string, Hop>, src: string, dst: string, cost: number): Path | undefined {
    const hops: Hop[] = []; let cur = dst;
    while (cur !== src) { const h = prev.get(cur); if (!h) return undefined; hops.unshift(h); cur = h.from; }
    const strength = hops.length ? hops.reduce((s, h) => s * (h.e.w * h.e.conf), 1) ** (1 / hops.length) : 1;
    return { nodes: [src, ...hops.map(h => h.to)], hops, cost, strength };
  }

  /** Cheapest-path search from a source, cached. Used for flow transitions. */
  from(src: string) {
    let c = this.distCache.get(src);
    if (!c) { c = this.dijkstra(src, undefined, undefined, undefined, 11); this.distCache.set(src, c); }
    return c;
  }
  /** Best single connection between two nodes (cached per source). */
  connect(a: string, b: string): Path | undefined {
    const c = this.from(a); const d = c.dist.get(b);
    return d === undefined ? undefined : this.unwind(c.prev, a, b, d);
  }

  /** Up to k distinct routes. Alternatives are found by penalising edges already used (a cheap, deterministic
   *  stand-in for Yen's algorithm that favours genuinely different stories over near-duplicates). */
  paths(a: string, b: string, k = 3, deny?: Set<string>): Path[] {
    const out: Path[] = []; const penal = new Map<Edge, number>(); const seen = new Set<string>();
    for (let i = 0; i < k * 3 && out.length < k; i++) {
      const r = this.dijkstra(a, penal, deny, b); const d = r.dist.get(b);
      if (d === undefined || d === Infinity) break;
      const p = this.unwind(r.prev, a, b, d); if (!p) break;
      const key = p.nodes.join('>');
      for (const h of p.hops) penal.set(h.e, (penal.get(h.e) ?? 1) * 3.5);
      if (seen.has(key)) continue; seen.add(key);
      // report the true (unpenalised) cost
      p.cost = p.hops.reduce((s, h) => s + this.stepCost(h, undefined, deny), 0);
      out.push(p);
    }
    return out.sort((x, y) => x.cost - y.cost);
  }

  /** Random walk with restart: graph proximity of every node to a set of seeds. */
  rwr(seeds: string[], alpha = 0.3, iters = 18): Map<string, number> {
    const key = seeds.slice().sort().join(',');
    const hit = this.rwrCache.get(key); if (hit) return hit;
    let p = new Map<string, number>(); for (const s of seeds) p.set(s, 1 / seeds.length);
    const s0 = new Map(p);
    for (let it = 0; it < iters; it++) {
      const n = new Map<string, number>();
      for (const [u, pu] of p) {
        const hs = this.hops(u); if (!hs.length) continue;
        let tot = 0; const ws: number[] = [];
        for (const h of hs) { const w = (h.e.w * h.e.conf) / Math.sqrt(this.deg(h.to)); ws.push(w); tot += w; }
        hs.forEach((h, i) => n.set(h.to, (n.get(h.to) ?? 0) + (1 - alpha) * pu * ws[i] / tot));
      }
      for (const [s, v] of s0) n.set(s, (n.get(s) ?? 0) + alpha * v);
      p = n;
    }
    this.rwrCache.set(key, p); return p;
  }

  /** Recordings attached to an entity, directly or through credits (artist -> group, producer -> record). */
  recordingsOf(id: string, depth = 2): Rec[] {
    const e = this.get(id); if (!e) return [];
    if (e.kind === 'recording') return [e as Rec];
    const out = new Map<string, number>(); const seen = new Set([id]); let frontier = [id];
    for (let d = 1; d <= depth; d++) {
      const next: string[] = [];
      for (const u of frontier) for (const h of this.hops(u)) {
        if (seen.has(h.to) || h.e.cls === 'inferred') continue; seen.add(h.to);
        const t = this.get(h.to)!;
        if (t.kind === 'recording') { if (!out.has(h.to)) out.set(h.to, d); }
        else if (d < depth && !(HUB_KINDS.has(t.kind) && t.kind !== 'label') ) next.push(h.to);
      }
      frontier = next;
    }
    return [...out.entries()].sort((x, y) => x[1] - y[1]).map(([rid]) => this.rec(rid)!).filter(Boolean);
  }
}
