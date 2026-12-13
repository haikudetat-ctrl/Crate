import { Graph } from './graph';
import { FlowOpts, Objective, lengthToN } from './flow';
import { Rec } from './types';

/** Deterministic free-text interpreter. An LLM adapter (providers/model.ts) can produce the same Intent shape
 *  when a key is configured; this parser is the default and the fallback, so demo mode needs no credentials. */
export interface Intent { mode: 'flow' | 'album'; opts: Partial<FlowOpts>; depthDelta: number; depthMin: number; read: string[]; seeds: string[] }

export const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\$/g, 's').replace(/&/g, ' and ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const STOP = new Set(['chic', 'india', 'beck', 'zapp', 'ramp', 'common', 'mtume', 'santana', 'blondie', 'federation']);
const ALIAS: Record<string, string> = {
  'philly soul': 'm-philly', 'philadelphia soul': 'm-philly', 'philadelphia sound': 'm-philly', disco: 'm-disco', 'chicago house': 'm-chicago-house',
  'new york garage': 'm-garage', 'detroit techno': 'm-detroit-techno', techno: 'm-detroit-techno', 'french house': 'm-french-house', afrobeat: 'm-afrobeat',
  hyphy: 'm-hyphy', salsa: 'm-salsa', reggaeton: 'm-reggaeton', 'p funk': 'm-pfunk', soulquarians: 'm-soulquarians', 'native tongues': 'm-native-tongues',
  dilla: 'j-dilla', 'gamble and huff': 'gamble-huff', 'too short': 'too-short', 'questlove': 'questlove', 'jazzy jeff': 'jazzy-jeff', 'fela': 'fela',
  'parliament funkadelic': 'parliament', 'my morning jacket': 'mmj', 'creedence': 'ccr', 'masters at work': 'maw', 'tribe called quest': 'atcq',
};
const FAM_WORDS: [RegExp, string][] = [[/hip ?hop|rap\b/, 'hiphop'], [/alternative rock|alt rock|rock\b|grunge|punk/, 'rock'], [/house|techno|electronic|dance music/, 'dance'], [/soul|funk|disco/, 'soul'], [/afrobeat|salsa|latin|reggae|dub\b|brazil/, 'global']];
const NUM: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, eight: 8, ten: 10, twelve: 12, fifteen: 15, twenty: 20 };

let index: { key: string; id: string }[] | undefined;
function names(g: Graph) {
  if (index) return index;
  const out: { key: string; id: string }[] = Object.entries(ALIAS).map(([key, id]) => ({ key, id }));
  for (const e of g.ents.values()) {
    if (e.kind === 'recording' || e.kind === 'place') continue;
    const k = norm(e.name.replace(/\(.*?\)/g, '')); if (k.length >= 4 && !STOP.has(k)) out.push({ key: k, id: e.id });
    if (k.startsWith('the ') && k.length > 8) out.push({ key: k.slice(4), id: e.id });
  }
  for (const r of g.recs) { const k = norm(r.name.replace(/\(.*?\)/g, '')); if (k.length >= 10 && k.split(' ').length >= 2) out.push({ key: k, id: r.id }); }
  return (index = out.sort((a, b) => b.key.length - a.key.length || (g.rec(b.id) ? 1 : 0) - (g.rec(a.id) ? 1 : 0)));
}

export function findEntities(g: Graph, text: string): string[] {
  let t = ' ' + norm(text) + ' '; const found: string[] = [];
  for (const { key, id } of names(g)) { const k = ' ' + key + ' '; if (t.includes(k)) { found.push(id); t = t.replace(k, '  '); } }
  // "Artist - Title": once an artist is known, match any of their titles, however short.
  for (const id of [...found]) for (const r of g.recordingsOf(id, 1)) { const k = ' ' + norm(r.name.replace(/\(.*?\)/g, '')) + ' '; if (k.trim().length > 2 && t.includes(k)) { found.unshift(r.id); t = t.replace(k, '  '); } }
  const recs = found.filter(id => g.rec(id)); const rest = found.filter(id => !g.rec(id) && !recs.some(r => (g.rec(r) as Rec).by.includes(id)));
  return [...new Set([...recs, ...rest])];
}

export function interpret(g: Graph, text: string): Intent {
  const t = norm(text); const o: Partial<FlowOpts> = {}; const read: string[] = [];
  const it: Intent = { mode: 'flow', opts: o, depthDelta: 0, depthMin: 0, read, seeds: [] };
  const plus = new Set<string>(), minus = new Set<string>();
  const say = (s: string) => read.push(s);
  const energy = (lo: number, hi: number) => { o.energy = [Math.max(lo, o.energy?.[0] ?? 1), Math.min(hi, o.energy?.[1] ?? 10)]; if (o.energy[0] > o.energy[1]) o.energy = [lo, hi]; };
  const setObj = (x: Objective) => { o.objective = x; };

  it.seeds = findEntities(g, text); if (it.seeds.length) { o.seeds = it.seeds; say(`Starting from ${it.seeds.map(s => g.name(s)).join(', ')}.`); }

  let m: RegExpMatchArray | null;
  if ((m = t.match(/teach .*?(hip ?hop|rap|rock|house|techno|soul|funk|disco|afrobeat|salsa).*?(?:through|via|using|from).*?(alternative rock|alt rock|rock|hip ?hop|house|soul|funk|disco|jazz)/))) {
    const fam = (w: string) => FAM_WORDS.find(([re]) => re.test(w))?.[1] ?? 'soul'; const to = fam(m[1]), from = fam(m[2]);
    o.bridge = [from, to]; o.families = [from, to]; setObj('cross'); say(`Bridge: open in ${from === 'rock' ? 'rock' : from}, cross over on records that belong to both worlds, land in ${to === 'hiphop' ? 'hip-hop' : to}.`);
  } else if ((m = t.match(/start with (\w+) and get (?:progressively |gradually )?more (\w+)/))) {
    const from = FAM_WORDS.find(([re]) => re.test(m![1]))?.[1] ?? 'soul', to = FAM_WORDS.find(([re]) => re.test(m![2]))?.[1] ?? 'dance';
    o.bridge = [from, to]; o.families = [from, to]; setObj('history'); if (!o.seeds?.length) o.seeds = ['m-disco']; say(`Opening in ${m[1]} and moving forward in time toward ${m[2]}.`);
  }
  if ((m = t.match(/(one|two|three|four|\d) levels? deeper/))) { it.depthDelta = NUM[m[1]] ?? +m[1]; say(`Going ${it.depthDelta} depth level${it.depthDelta > 1 ? 's' : ''} deeper than your setting.`); }
  else if (/\bdeeper\b|deep cuts?|obscure|\brare\b/.test(t)) { it.depthMin = 4; say('Digging: depth 4 or deeper.'); }
  if (/never heard|haven t heard|have not heard|don t know|unfamiliar|new to me/.test(t)) { it.depthMin = Math.max(it.depthMin, 3); setObj('unfamiliar'); say('Favoring records you have not marked as known.'); }
  if (/\balbums?\b|\blp\b/.test(t)) { it.mode = 'album'; say('Album request.'); }
  if (/in (his|her|their) prime/.test(t) && it.seeds.length) {
    const ys = g.recordingsOf(it.seeds[0], 2).filter(r => r.by.includes(it.seeds[0])).map(r => r.year).sort();
    if (ys.length) { const mid = ys[Math.floor(ys.length / 2)]; o.era = [mid - 5, mid + 5]; say(`"In his prime" read as ${mid - 5} to ${mid + 5}.`); }
  }
  if ((m = t.match(/\b(19[5-9]\d|20[0-2]\d)\b/)) && !o.era) { const y = +m[1]; o.era = [y - 5, y + 1]; say(`Era: ${y - 5} to ${y + 1}.`); }
  if (/record (shop|store)/.test(t)) { plus.add('crate'); it.depthMin = Math.max(it.depthMin, 3); say('Record-shop mode: digger favorites, depth 3 or deeper.'); }
  if (/hot ?97/.test(t)) { plus.add('hot97'); o.families = ['hiphop']; o.era ??= [1992, 2001]; say('Hot 97 feel: New York rap radio, 1992 to 2001.'); }
  if (/ride home|after (a )?(long )?(restaurant )?(shift|work|day)|wind down|unwind|decompress/.test(t)) { energy(2, 6); ['warm', 'mellow', 'late'].forEach(x => plus.add(x)); setObj('down'); say('Wind-down: warm, easing from mid to low energy.'); }
  if (/cook|dinner|kitchen/.test(t)) { energy(4, 7); ['warm', 'bump', 'percussive'].forEach(x => plus.add(x)); ['dark', 'peak', 'raw'].forEach(x => minus.add(x)); o.objective ??= 'groove'; say('Cooking: warm, mid energy, nothing harsh.'); }
  if (/dota|gaming|workout|gym|\brun\b|focus/.test(t)) { energy(7, 10); ['driving', 'peak'].forEach(x => plus.add(x)); minus.add('mellow'); o.objective ??= 'groove'; say('Sustained high energy, no lulls.'); }
  if (/high energy|hype|turn up/.test(t)) { energy(7, 10); plus.add('peak'); if (!read.some(r => r.startsWith('Sustained'))) say('High energy.'); }
  if (/late night|night drive|driving|commute/.test(t)) { ['late', 'hypnotic'].forEach(x => plus.add(x)); energy(2, 6); say('Late-night: hypnotic, lower energy.'); }
  if (/sunday|morning|coffee/.test(t)) { ['sunday', 'warm'].forEach(x => plus.add(x)); energy(2, 6); say('Morning: warm and unhurried.'); }
  if (/make it bump|\bbump\b|\bbass\b|knock/.test(t)) { ['bump', 'bass'].forEach(x => plus.add(x)); energy(6, 10); say('Bass-forward, built to bump.'); }
  if (/funky|groovy|groove/.test(t)) { ['bump', 'warm'].forEach(x => plus.add(x)); if (/funky/.test(t)) plus.add('funk'); say('Groove first.'); }
  if (/not (necessarily )?(dance|club)|without (becoming|being) club|no club/.test(t)) { ['house', 'techno', 'french-house', 'garage', 'peak'].forEach(x => minus.add(x)); say('Keeping it off the club floor.'); }
  if (/without getting stuck|without staying|not stay(ing)? (exclusively )?in|across genres|cross genres|different genres/.test(t)) { setObj('cross'); say('Crossing genres wherever a real connection exists.'); }
  if (/more energy|build|progressively (harder|faster)/.test(t)) setObj('up');
  if (/dancefloor|dj set|mixable|club set/.test(t)) { setObj('dancefloor'); say('Dancefloor-compatible sequencing.'); }
  if (/sample/.test(t)) { setObj('samples'); say('Following samples, covers and remixes.'); }
  if (/histor|chronolog|journey from|evolution/.test(t)) { o.objective ??= 'history'; say('Moving through time along documented links.'); }
  if (!o.bridge && !o.families) for (const [re, fam] of FAM_WORDS) if (re.test(t) && !it.seeds.length && !/not .*?(dance|club)/.test(t)) { (o.families ??= []).push(fam); }
  if ((m = t.match(/(\d+|five|ten|twelve|fifteen|twenty)[ -]?(tracks?|songs?|records?)/))) o.n = NUM[m[1]] ?? +m[1];
  else if ((m = t.match(/(\d+)[ -]?(min|minute)/))) o.n = lengthToN(+m[1]);
  else if (/\bhour\b/.test(t)) o.n = lengthToN(60);
  if (plus.size) o.tagsPlus = [...plus]; if (minus.size) o.tagsMinus = [...minus];
  if (!read.length) say('No specific cues found. Using your current settings.');
  return it;
}

export const EXAMPLES = [
  'Something for the ride home after a long restaurant shift',
  'Frankie Knuckles in his prime, but two levels deeper',
  'Hip-hop with a Hot 97 feel',
  'Funky but not necessarily dance music',
  'Start with disco and get progressively more electronic',
  "Give me something that makes me feel like I'm in a record shop in 1997",
  'High-energy music for playing Dota',
  'Something groovy for cooking dinner',
  "Give me an album I've probably never heard of",
  'Teach my father hip-hop through his background in alternative rock',
  'Follow Fela Kuti - Water No Get Enemy without getting stuck in the same genre',
  'Too $hort - Blow the Whistle. Make it bump.',
];
