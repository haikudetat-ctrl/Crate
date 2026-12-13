import { Graph } from './graph';
import { Rec, Album } from './types';

/** Search string for a recording: main artist, title, and the preferred-version hint when one is recorded. */
export function query(g: Graph, r: Rec | Album, withHint = true): string {
  const artist = g.name(r.by[0]).replace(/\s*\(.*?\)/g, '');
  const hint = withHint && r.kind === 'recording' && (r as Rec).hint ? ' ' + (r as Rec).hint : '';
  return `${artist} ${r.name.replace(/\s*\(.*?\)/g, m => (/(mix|pt\.|part)/i.test(m) ? m : ''))}${hint}`.replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim();
}
/** Jockie Music text command. Default prefix m!, command "play" (alias "p"). Verified against public command lists Dec 2026. */
export const jockie = (g: Graph, r: Rec | Album, prefix = 'm!') => `${prefix}play ${query(g, r)}`;
export const jockieAll = (g: Graph, ids: string[], prefix = 'm!') => ids.map(id => g.get(id)).filter(Boolean).map(r => jockie(g, r as Rec, prefix)).join('\n');
export const trackList = (g: Graph, ids: string[]) => ids.map((id, i) => { const r = g.rec(id)!; return `${String(i + 1).padStart(2, '0')}. ${g.names(r.by)} - ${r.name} (${r.year})${r.hint ? ` [${r.hint}]` : ''}`; }).join('\n');

export const SERVICES: Record<string, { name: string; url: (q: string) => string }> = {
  youtube: { name: 'YouTube', url: q => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}` },
  spotify: { name: 'Spotify', url: q => `https://open.spotify.com/search/${encodeURIComponent(q)}` },
  apple: { name: 'Apple Music', url: q => `https://music.apple.com/us/search?term=${encodeURIComponent(q)}` },
  soundcloud: { name: 'SoundCloud', url: q => `https://soundcloud.com/search?q=${encodeURIComponent(q)}` },
  bandcamp: { name: 'Bandcamp', url: q => `https://bandcamp.com/search?q=${encodeURIComponent(q)}` },
  discogs: { name: 'Discogs', url: q => `https://www.discogs.com/search/?q=${encodeURIComponent(q)}&type=all` },
};
