import { describe, expect, it } from 'vitest';
import { graph, LESSONS } from '../src/corpus';
import { FAMILY } from '../src/engine/types';
import { buildFlow, replaceAt, extend, tempoFit } from '../src/engine/flow';
import { interpret, findEntities, EXAMPLES } from '../src/engine/intent';
import { learn, seedTaste, tasteScore } from '../src/engine/taste';
import { jockie, jockieAll } from '../src/engine/export';
import { albumPick, connection } from '../src/engine/shop';
import { thirtySecond, linerFacts } from '../src/engine/notes';
import { musicbrainz } from '../src/providers/musicbrainz';

const g = graph();

describe('corpus integrity', () => {
  it('is dense and well-formed', () => {
    expect(g.recs.length).toBeGreaterThan(250); expect(g.edges.length / g.ents.size).toBeGreaterThan(1.8);
    for (const r of g.recs) { expect(r.year).toBeGreaterThan(1950); expect(r.year).toBeLessThan(2027); expect(r.e).toBeGreaterThanOrEqual(1); expect(r.e).toBeLessThanOrEqual(10); expect(r.d).toBeGreaterThanOrEqual(1); expect(r.d).toBeLessThanOrEqual(5); expect(r.by.length).toBeGreaterThan(0); }
  });
  it('has no orphan entities', () => { for (const e of g.ents.values()) expect(g.deg(e.id), e.id).toBeGreaterThan(0); });
  it('lessons only reference real recordings and movements', () => { for (const l of LESSONS) { for (const id of l.listen) expect(g.rec(id), `${l.id}:${id}`).toBeTruthy(); for (const m of l.movements) expect(g.get(m), m).toBeTruthy(); if (l.status === 'written') expect(l.sources.length).toBeGreaterThan(0); } });
  it('marks every edge with provenance and keeps inference separate', () => { for (const e of g.edges) { expect(e.src).toBeTruthy(); expect(e.verification).toBe('curated-unverified'); if (e.rel === 'similar') expect(e.basis).toBe('inferred'); } });
});

describe('threads', () => {
  it('connects Gamble & Huff to DJ Jazzy Jeff without leaning on geography', () => {
    const p = g.paths('gamble-huff', 'jazzy-jeff', 3); expect(p.length).toBeGreaterThanOrEqual(2);
    expect(p[0].hops.every(h => h.e.cls !== 'geo')).toBe(true); expect(p[0].hops.length).toBeLessThanOrEqual(6);
    expect(new Set(p.map(x => x.nodes.join())).size).toBe(p.length);
  });
  it('finds the documented James Brown to Fela link first', () => { const p = g.paths('james-brown', 'fela', 2)[0]; expect(p.hops.length).toBe(1); expect(p.hops[0].e.rel).toBe('influenced_by'); });
  it('respects class filters', () => { for (const p of g.paths('ccr', 'too-short', 3, new Set(['geo']))) expect(p.hops.some(h => h.e.cls === 'geo')).toBe(false); });
});

describe('flow', () => {
  const taste = seedTaste(g); const base = { seeds: ['needin-u'], n: 10, objective: 'cross' as const, depth: 2, taste };
  it('is deterministic, the right length, and starts on the seed', () => { const a = buildFlow(g, base), b = buildFlow(g, base); expect(a.tracks.map(t => t.id)).toEqual(b.tracks.map(t => t.id)); expect(a.tracks.length).toBe(10); expect(a.tracks[0].id).toBe('needin-u'); });
  it('never repeats a record or stacks one artist', () => { for (const s of ['needin-u', 'blow-the-whistle', 'water-no-get-enemy', 'sabotage', 'love-is-message']) { const f = buildFlow(g, { ...base, seeds: [s] }); const ids = f.tracks.map(t => t.id); expect(new Set(ids).size).toBe(ids.length); const c: Record<string, number> = {}; for (const id of ids) for (const a of g.rec(id)!.by) c[a] = (c[a] ?? 0) + 1; expect(Math.max(...Object.values(c))).toBeLessThanOrEqual(2); } });
  it('crossing genres actually leaves the genre, maintaining groove does not wander far', () => { expect(buildFlow(g, base).stats.families).toBeGreaterThanOrEqual(2); expect(buildFlow(g, { ...base, seeds: ['blow-the-whistle'], objective: 'groove', n: 6 }).stats.families).toBeLessThanOrEqual(2); });
  it('honours the depth cap and never invents records', () => { const f = buildFlow(g, { ...base, depth: 1 }); for (const t of f.tracks.slice(1)) { expect(g.rec(t.id)).toBeTruthy(); expect(g.rec(t.id)!.d).toBeLessThanOrEqual(2); } });
  it('raises depth when asked', () => { const lo = buildFlow(g, { ...base, depth: 1 }).stats.meanDepth, hi = buildFlow(g, { ...base, depth: 4, objective: 'unfamiliar' }).stats.meanDepth; expect(hi).toBeGreaterThan(lo + 0.5); });
  it('replaces one track and leaves the others alone', () => { const f = buildFlow(g, base); const r = replaceAt(g, f, 4, { depth: 4 }); expect(r.tracks[4].id).not.toBe(f.tracks[4].id); expect(r.tracks.filter((_, i) => i !== 4).map(t => t.id)).toEqual(f.tracks.filter((_, i) => i !== 4).map(t => t.id)); const r2 = replaceAt(g, r, 4, { depth: 4 }); expect([f.tracks[4].id, r.tracks[4].id]).not.toContain(r2.tracks[4].id); });
  it('extends without touching the existing sequence', () => { const f = buildFlow(g, { ...base, n: 5 }); const x = extend(g, f, 5); expect(x.tracks.length).toBe(10); expect(x.tracks.slice(0, 5).map(t => t.id)).toEqual(f.tracks.map(t => t.id)); });
  it('energy objectives move energy', () => { const up = buildFlow(g, { ...base, seeds: ['whats-going-on'], objective: 'up' }); const e = up.tracks.map(t => g.rec(t.id)!.e); expect(e[e.length - 1]).toBeGreaterThan(e[0] + 3); });
  it('explains every transition and labels the basis', () => { for (const t of buildFlow(g, base).tracks.slice(1)) { expect(t.why!.text.length).toBeGreaterThan(10); expect(['documented', 'inferred', 'sonic']).toContain(t.why!.basis); } });
  it('tempo fit understands half and double time', () => { const a = { bpm: 80 } as any, b = { bpm: 160 } as any; expect(tempoFit(a, b)).toBe(1); });
  it('excludes disliked records', () => { const t2 = learn(g, taste, { t: 'dislike', id: 'tap-in' }); expect(buildFlow(g, { ...base, seeds: ['blow-the-whistle'], objective: 'groove', taste: t2 }).tracks.map(t => t.id)).not.toContain('tap-in'); });
});

describe('intent', () => {
  it('reads all twelve brief prompts into something specific', () => { for (const e of EXAMPLES) { const it = interpret(g, e); expect(it.read[0], e).not.toMatch(/No specific cues/); } });
  it('resolves artist plus title, including short titles', () => { expect(findEntities(g, 'Missy Elliott - Work It')[0]).toBe('work-it'); expect(findEntities(g, 'Frankie Knuckles — Your Love')[0]).toBe('your-love'); expect(findEntities(g, 'Too $hort Blow the Whistle')[0]).toBe('blow-the-whistle'); });
  it('does not mistake ordinary words for records', () => { expect(findEntities(g, 'something groovy for cooking dinner, make it bump, tears of joy in the rain')).toEqual([]); });
  it('handles depth, bridge and album requests', () => { expect(interpret(g, EXAMPLES[1]).depthDelta).toBe(2); expect(interpret(g, EXAMPLES[9]).opts.bridge).toEqual(['rock', 'hiphop']); expect(interpret(g, EXAMPLES[8]).mode).toBe('album'); });
  it('a rock-to-hip-hop bridge opens in rock and lands in hip-hop', () => { const it = interpret(g, EXAMPLES[9]); const f = buildFlow(g, { seeds: [], n: 10, objective: 'cross', depth: 2, ...it.opts }); const fam = f.tracks.map(t => g.rec(t.id)!.g); expect(FAMILY[fam[0][0]]).toBe('rock'); expect(fam[9][0]).toMatch(/hip-hop|boom-bap|southern-rap|hyphy/); });
});

describe('taste', () => {
  const t0 = seedTaste(g);
  it('a like lifts the artist and producer; a dislike barely moves the genre', () => {
    const liked = learn(g, t0, { t: 'like', id: 'all-because-of-you' }); expect(liked.aff['leroy-hutson']).toBeGreaterThan(0.4); expect(tasteScore(liked, g.rec('all-because-of-you')!)).toBeGreaterThan(0.5);
    const dis = learn(g, t0, { t: 'dislike', id: 'french-kiss' }); expect(tasteScore(dis, g.rec('french-kiss')!)).toBe(-9); expect(Math.abs((dis.aff['g:house'] ?? 0) - (t0.aff['g:house'] ?? 0))).toBeLessThanOrEqual(0.021);
    expect(tasteScore(dis, g.rec('your-love')!)).toBeGreaterThan(0);
  });
  it('feedback changes the next recommendation', () => { let t = t0; for (const id of ['na-boca-do-sol', 'que-beleza', 'umbabarauma', 'estrelar']) t = learn(g, t, { t: 'like', id }); const before = buildFlow(g, { seeds: [], n: 8, objective: 'groove', depth: 3, tagsPlus: ['warm'], taste: t0 }).tracks.filter(x => g.rec(x.id)!.g.includes('brazil')).length; const after = buildFlow(g, { seeds: [], n: 8, objective: 'groove', depth: 3, tagsPlus: ['warm'], taste: t }).tracks.filter(x => g.rec(x.id)!.g.includes('brazil')).length; expect(after).toBeGreaterThanOrEqual(before); });
  it('does not mutate the profile it was given', () => { const snap = JSON.stringify(t0); learn(g, t0, { t: 'like', id: 'needin-u' }); expect(JSON.stringify(t0)).toBe(snap); });
});

describe('shop, notes, export', () => {
  it('picks an album outside the obvious and can explain a connection', () => { const t = seedTaste(g); const a = albumPick(g, t, {}, new Date('2026-12-12T09:30:00'))!; expect(a.d).toBeGreaterThanOrEqual(3); const c = connection(g, a, t); expect(c).toBeTruthy(); expect(c!.path.hops.length).toBeGreaterThanOrEqual(2); });
  it('builds liner notes only from stored facts', () => { const n = thirtySecond(g, g.rec('love-i-lost')!); expect(n).toContain('Gamble & Huff'); expect(n).toContain('Sigma Sound'); expect(linerFacts(g, 'needin-u').find(f => f.label.startsWith('Samples'))!.items.length).toBe(2); });
  it('formats Jockie commands with a configurable prefix and version hints', () => { expect(jockie(g, g.rec('needin-u')!)).toBe("m!play David Morales Needin' U original mix"); expect(jockie(g, g.rec('blow-the-whistle')!, '!')).toBe('!play Too $hort Blow the Whistle'); expect(jockieAll(g, ['your-love', 'good-times']).split('\n').length).toBe(2); });
});

describe('MusicBrainz adapter (fixture, not live)', () => {
  it('sends a User-Agent, parses a match and caches it', async () => {
    let calls = 0; let ua = '';
    const fake = (async (_url: string, init: any) => { calls++; ua = init.headers['User-Agent']; return { ok: true, status: 200, json: async () => ({ recordings: [{ id: 'mbid-1', score: 100, title: "Needin' U", 'first-release-date': '1998', 'artist-credit': [{ name: 'David Morales' }], releases: [{ 'release-group': { id: 'rg-1' } }] }] }) }; }) as any;
    const mb = musicbrainz(fake); const m = await mb.findRecording('David Morales fixture', "Needin' U"); await mb.findRecording('David Morales fixture', "Needin' U");
    expect(m!.mbid).toBe('mbid-1'); expect(m!.cover).toContain('rg-1'); expect(ua).toMatch(/^CRATE\//); expect(calls).toBe(1);
  });
});
