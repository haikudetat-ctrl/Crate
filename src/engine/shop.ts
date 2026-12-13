import { Graph, Path } from './graph';
import { Album, FAMILY } from './types';
import { Taste, topAffinities } from './taste';

export const SHELVES: { id: string; name: string; blurb: string }[] = [
  { id: 'tonight', name: 'One Album Tonight', blurb: 'One pick, chosen for the time of day and your profile.' },
  { id: 'staff', name: 'Staff Picks', blurb: 'What we would put in your hands at the counter.' },
  { id: 'deep', name: 'Deep Crates', blurb: 'Depth 3 and below. Bring a flashlight.' },
  { id: 'producer', name: 'Producer Spotlight', blurb: 'Records where the person behind the desk is the story.' },
  { id: 'pressings', name: 'Essential Pressings', blurb: 'Where the version you find changes what you hear.' },
  { id: 'forgotten', name: 'Forgotten Classics', blurb: 'Overlooked on release, or since.' },
  { id: 'regional', name: 'Regional Scenes', blurb: 'Records that sound like where they are from.' },
  { id: 'sunday', name: 'Sunday Morning', blurb: 'Warm, unhurried, front to back.' },
  { id: 'cooking', name: 'Cooking Dinner', blurb: 'Groove without demanding your full attention.' },
  { id: 'drive', name: 'Late-Night Drive', blurb: 'Low light, long tracks.' },
  { id: 'dancefloor', name: 'Dancefloor History', blurb: 'Albums that explain a club.' },
  { id: 'fronttoback', name: 'Albums You Should Hear Front to Back', blurb: 'Sequenced on purpose.' },
];
export type AlbumStatus = 'saved' | 'listened' | 'loved' | 'dismissed';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export function dayPart(now: Date) {
  const h = now.getHours(), d = now.getDay(); const weekend = d === 0 || d === 6;
  const part = h < 5 ? 'late night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 22 ? 'evening' : 'late night';
  const shelves = part === 'morning' ? ['sunday', 'forgotten', 'staff'] : part === 'afternoon' ? ['staff', 'cooking', 'regional'] : part === 'evening' ? (d === 5 || d === 6 ? ['cooking', 'dancefloor', 'staff'] : ['cooking', 'fronttoback']) : ['drive', 'deep'];
  return { label: `${DAYS[d]} ${part}`, part, weekend, shelves };
}
export function whyNow(a: Album, now: Date): string {
  const dp = dayPart(now); const hit = dp.shelves.find(s => a.shelves.includes(s));
  const map: Record<string, string> = {
    sunday: 'It is warm and unhurried, which is what a morning wants.', forgotten: 'Mornings are for records you have time to actually hear.', staff: 'No occasion needed. It is simply the one we would hand you.',
    cooking: 'It grooves without asking for your full attention.', regional: 'An afternoon is long enough to visit somewhere else.', dancefloor: 'It is the weekend. This one explains a dance floor.',
    fronttoback: 'A weeknight is long enough for two sides, in order.', drive: 'It is built for low light and no interruptions.', deep: 'Late is when the strange ones make sense.',
  };
  return `${dp.label[0].toUpperCase() + dp.label.slice(1)}. ${hit ? map[hit] : 'It has been waiting for a quiet hour.'}`;
}

/** The unexpected connection: cheapest documented route from the people behind an album to an artist the listener already loves. */
export function connection(g: Graph, a: Album, t: Taste): { path: Path; from: string; to: string } | undefined {
  const sources = [...a.prod.filter(p => !a.by.includes(p)), ...a.by];
  const targets = topAffinities(g, t, 24).map(x => x.id).filter(id => !sources.includes(id) && ['artist', 'group', 'person'].includes(g.get(id)!.kind));
  let best: { path: Path; from: string; to: string } | undefined, bc = Infinity;
  const deny = new Set(['geo', 'inferred']);
  for (const s of sources) for (const tg of targets) {
    const p = g.paths(s, tg, 1, deny)[0];
    if (!p || p.hops.length < 2 || p.hops.length > 4 || p.nodes.includes(a.id)) continue;
    if (p.nodes.slice(1, -1).some(n => ['movement', 'place'].includes(g.get(n)!.kind))) continue;
    const surprise = famOf(g, tg) && famOf(g, tg) !== famOf(g, a.id) ? 0.55 : 1;   // a link into another scene is the interesting one
    const c = p.cost * surprise * (a.prod.includes(s) && !a.by.includes(s) ? 0.8 : 1) / (0.5 + (t.aff[tg] ?? 0));
    if (c < bc) { bc = c; best = { path: p, from: s, to: tg }; }
  }
  return best;
}

const famCache = new Map<string, string>();
function famOf(g: Graph, id: string): string {
  if (famCache.has(id)) return famCache.get(id)!;
  const e = g.get(id) as any; const rs = e?.kind === 'album' ? [...e.tracks.map((x: string) => g.rec(x)).filter(Boolean), ...g.recordingsOf(e.by[0], 1)] : g.recordingsOf(id, 1);
  const c: Record<string, number> = {}; for (const r of rs) c[FAMILY[r.g[0]]] = (c[FAMILY[r.g[0]]] ?? 0) + 1;
  const f = Object.entries(c).sort((x, y) => y[1] - x[1])[0]?.[0] ?? ''; famCache.set(id, f); return f;
}

export function albumAffinity(g: Graph, a: Album, t: Taste): number {
  const tops = topAffinities(g, t, 16).map(x => x.id); if (!tops.length) return 0;
  const p = g.rwr(tops); return p.get(a.id) ?? 0;
}

/** Album pick: probably unheard (depth >= 2, not already saved/listened), near the listener's taste, right for the hour. */
export function albumPick(g: Graph, t: Taste, st: Record<string, AlbumStatus>, now: Date, skip = 0, minDepth = 3): Album | undefined {
  const dp = dayPart(now); const max = Math.max(...g.albums.map(a => albumAffinity(g, a, t)), 1e-9);
  const day = Math.floor(now.getTime() / 864e5);
  const scored = g.albums.filter(a => !st[a.id] && a.d >= minDepth && !a.by.some(x => (t.aff[x] ?? 0) >= 0.8)).map(a => {
    let s = 0.5 * (albumAffinity(g, a, t) / max) + 0.3 * (dp.shelves.some(x => a.shelves.includes(x)) ? 1 : 0) + 0.12 * (a.d / 5) + (connection(g, a, t) ? 0.25 : 0);
    let h = 0; for (const c of a.id + day) h = (h * 31 + c.charCodeAt(0)) % 997; s += 0.08 * (h / 997);
    return [s, a] as [number, Album];
  }).sort((x, y) => y[0] - x[0]);
  return scored[skip % Math.max(1, scored.length)]?.[1];
}

export function shelf(g: Graph, id: string, t: Taste, st: Record<string, AlbumStatus>, now: Date): Album[] {
  if (id === 'tonight') { const a = albumPick(g, t, st, new Date(new Date(now).setHours(19)), 0, 1); return a ? [a] : []; }
  const max = Math.max(...g.albums.map(a => albumAffinity(g, a, t)), 1e-9);
  return g.albums.filter(a => (id === 'deep' ? a.d >= 3 && a.shelves.includes('deep') : a.shelves.includes(id)) && st[a.id] !== 'dismissed')
    .sort((x, y) => albumAffinity(g, y, t) / max + y.d * 0.05 - (albumAffinity(g, x, t) / max + x.d * 0.05));
}
