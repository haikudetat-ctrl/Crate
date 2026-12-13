import { Graph } from '../engine/graph';
import { Album, Ent, Kind, Rec, RELS } from '../engine/types';
import { ENTITIES } from './entities';
import { RECORDINGS } from './recordings';
import { ALBUMS } from './albums';
import { EDGES } from './edges';
export { LESSONS } from './lessons';

const rows = (s: string) => s.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('//')).map(l => l.split('|').map(x => x.trim()));
const list = (s?: string) => (s ? s.split(',').map(x => x.trim()).filter(Boolean) : []);

export const CORPUS_META = {
  name: 'CRATE curated demonstration corpus', version: '0.1',
  provenance: 'Entered by hand from standard discographic knowledge. Not yet cross-checked against MusicBrainz or Discogs. BPM, energy and depth tiers are editorial estimates, not measurements.',
};

export function buildGraph(): Graph {
  const g = new Graph();
  const ents = rows(ENTITIES), recs = rows(RECORDINGS), albs = rows(ALBUMS);
  for (const f of ents) {
    const e: Ent = { id: f[0], kind: f[1] as Kind, name: f[2], roles: list(f[3]), note: f[6] || undefined };
    g.add(e);
  }
  for (const f of ents) {
    if (f[4]) g.link(f[0], 'from', f[4]);
    for (const m of list(f[5])) g.link(f[0], 'part_of', m);
  }
  for (const f of recs) {
    const [hint, ver] = (f[12] || '').includes('::') ? f[12].split('::').map(x => x.trim()) : [undefined, f[12] || undefined];
    const r: Rec = {
      id: f[0], kind: 'recording', name: f[1], roles: [], by: list(f[2]), year: +f[3], g: list(f[4]), tags: list(f[5]),
      bpm: f[6] ? +f[6] : undefined, e: +f[7], d: +f[8], label: f[9] || undefined, prod: list(f[10]), studio: f[11] || undefined,
      hint, ver, note: f.slice(13).filter(Boolean).join(' ') || undefined,
    };
    if (!r.year || !r.e || !r.d || !r.g.length) throw new Error(`bad recording row ${r.id}`);
    g.add(r);
    for (const a of r.by) g.link(r.id, 'by', a);
    for (const p of r.prod) if (!r.by.includes(p)) g.link(r.id, 'produced_by', p);
    if (r.label) g.link(r.id, 'released_by', r.label);
    if (r.studio) g.link(r.id, 'recorded_at', r.studio);
  }
  for (const f of albs) {
    const a: Album = {
      id: f[0], kind: 'album', name: f[1], roles: [], by: list(f[2]), year: +f[3], label: f[4] || undefined, prod: list(f[5]),
      studio: f[6] || undefined, shelves: list(f[7]), d: +f[8], tracks: list(f[9]), why: f[10], special: f[11], listen: f[12], ver: f[13] || undefined,
    };
    if (!a.year || !a.d || !a.why) throw new Error(`bad album row ${a.id}`);
    g.add(a);
    for (const x of a.by) g.link(a.id, 'by', x);
    for (const p of a.prod) if (!a.by.includes(p)) g.link(a.id, 'produced_by', p);
    if (a.label) g.link(a.id, 'released_by', a.label);
    if (a.studio) g.link(a.id, 'recorded_at', a.studio);
    for (const t of a.tracks) g.link(t, 'on_album', a.id);
  }
  for (const f of rows(EDGES)) {
    const [a, rel, b] = f[0].split('>');
    if (!RELS[rel]) throw new Error(`unknown rel in edges: ${f[0]}`);
    const flags = f[2] || '';
    g.link(a, rel, b, {
      note: f[1] || undefined,
      ...(flags.includes('~') ? { basis: 'inferred' as const, conf: 0.6 } : {}),
      ...(flags.includes('?') ? { conf: 0.7 } : {}),
    });
  }
  return g;
}

let _g: Graph | undefined;
export const graph = () => (_g ??= buildGraph());
