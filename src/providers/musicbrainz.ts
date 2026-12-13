import { MetadataProvider, ProviderMatch } from './types';

/** MusicBrainz adapter. Etiquette per their docs: identify yourself with a meaningful User-Agent and stay at or
 *  under one request per second per IP. Core data is CC0; non-commercial use of the web service is free.
 *  NOTE: written against the documented WS/2 JSON shape and unit-tested with a fixture, but NOT exercised against
 *  the live API during the build (the build sandbox could not reach musicbrainz.org). */
const UA = `CRATE/0.1 ( ${process.env.CRATE_CONTACT || 'set CRATE_CONTACT' } )`;
let last = 0; let chain: Promise<unknown> = Promise.resolve();
const cache = new Map<string, { at: number; v: ProviderMatch | null }>();
const esc = (s: string) => s.replace(/(["\\])/g, '\\$1');

function throttled<T>(fn: () => Promise<T>): Promise<T> {
  const run = chain.then(async () => { const wait = Math.max(0, 1100 - (Date.now() - last)); if (wait) await new Promise(r => setTimeout(r, wait)); last = Date.now(); return fn(); });
  chain = run.catch(() => undefined); return run;
}
async function get(path: string, f: typeof fetch): Promise<any> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const r = await throttled(() => f(`https://musicbrainz.org/ws/2/${path}`, { headers: { 'User-Agent': UA, Accept: 'application/json' } }));
    if (r.status === 503 || r.status === 429) { await new Promise(res => setTimeout(res, 1500 * (attempt + 1))); continue; }
    if (!r.ok) throw new Error(`MusicBrainz ${r.status}`); return r.json();
  }
  throw new Error('MusicBrainz rate limited');
}
const credit = (x: any) => (x?.['artist-credit'] ?? []).map((c: any) => c.name + (c.joinphrase ?? '')).join('');

export function musicbrainz(f: typeof fetch = fetch): MetadataProvider {
  const memo = async (key: string, fn: () => Promise<ProviderMatch | null>) => { const c = cache.get(key); if (c && Date.now() - c.at < 864e5) return c.v; const v = await fn(); cache.set(key, { at: Date.now(), v }); return v; };
  return {
    name: 'musicbrainz', license: 'CC0 core data; CC BY-NC-SA supplementary', rateLimit: '1 request per second per IP',
    findRecording: (artist, title) => memo(`r|${artist}|${title}`, async () => {
      const j = await get(`recording?query=${encodeURIComponent(`recording:"${esc(title)}" AND artist:"${esc(artist)}"`)}&limit=5&fmt=json`, f);
      const hit = (j.recordings ?? []).filter((r: any) => (r.score ?? 0) >= 85).sort((a: any, b: any) => (a['first-release-date'] || '9999').localeCompare(b['first-release-date'] || '9999'))[0];
      if (!hit) return null; const rg = hit.releases?.[0]?.['release-group']?.id;
      return { provider: 'musicbrainz', mbid: hit.id, title: hit.title, artist: credit(hit), score: hit.score, date: hit['first-release-date'], releaseGroup: rg, isrcs: hit.isrcs,
        cover: rg ? `https://coverartarchive.org/release-group/${rg}/front-250` : undefined, url: `https://musicbrainz.org/recording/${hit.id}` };
    }),
    findReleaseGroup: (artist, title) => memo(`g|${artist}|${title}`, async () => {
      const j = await get(`release-group?query=${encodeURIComponent(`releasegroup:"${esc(title)}" AND artist:"${esc(artist)}"`)}&limit=3&fmt=json`, f);
      const hit = (j['release-groups'] ?? []).filter((r: any) => (r.score ?? 0) >= 85)[0]; if (!hit) return null;
      return { provider: 'musicbrainz', mbid: hit.id, title: hit.title, artist: credit(hit), score: hit.score, date: hit['first-release-date'], releaseGroup: hit.id,
        cover: `https://coverartarchive.org/release-group/${hit.id}/front-250`, url: `https://musicbrainz.org/release-group/${hit.id}` };
    }),
  };
}
