import { useSyncExternalStore } from 'react';
import { graph } from '../corpus';
import { Flow } from '../engine/flow';
import { AlbumStatus } from '../engine/shop';
import { Ev, Taste, learn, seedTaste } from '../engine/taste';

export interface Crate { id: string; name: string; items: { id: string; at: number }[] }
export interface HistoryItem { at: number; t: string; id?: string; label: string }
export interface State {
  v: 1; taste: Taste; crates: Crate[]; history: HistoryItem[]; albums: Record<string, AlbumStatus>;
  settings: { prefix: string; cmd: 'play' | 'p'; depth: number; service: string };
  flow?: Flow; flowTitle?: string; flowRead?: string[]; lessons: Record<string, number>; pickSkip: number;
  mb: Record<string, { mbid?: string; title?: string; artist?: string; score?: number; date?: string; cover?: string; miss?: boolean }>;
}
const KEY = 'crate.state.v1';
const g = graph();
const fresh = (): State => ({
  v: 1, taste: seedTaste(g), crates: [{ id: 'c-first', name: 'First finds', items: [] }], history: [], albums: {},
  settings: { prefix: 'm!', cmd: 'play', depth: 2, service: 'youtube' }, lessons: {}, pickSkip: 0, mb: {},
});

let state: State = fresh(); let loaded = false; const subs = new Set<() => void>();
function load() {
  if (loaded) return; loaded = true;
  try { const raw = localStorage.getItem(KEY); if (raw) { const s = JSON.parse(raw); if (s?.v === 1) state = { ...fresh(), ...s, settings: { ...fresh().settings, ...s.settings } }; } } catch { /* storage unavailable: run in memory */ }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ } }
export function update(fn: (s: State) => State | void) { const r = fn(state); state = r ? r : { ...state }; save(); subs.forEach(f => f()); }
export function useStore(): State { load(); return useSyncExternalStore(cb => { subs.add(cb); return () => subs.delete(cb); }, () => state, () => state); }
export const getState = () => { load(); return state; };

const log = (s: State, t: string, label: string, id?: string): HistoryItem[] => [{ at: Date.now(), t, id, label }, ...s.history].slice(0, 300);
export const act = {
  ev(ev: Ev, label: string) { update(s => ({ ...s, taste: learn(g, s.taste, ev), history: log(s, ev.t, label, ev.id) })); },
  quiet(ev: Ev) { update(s => ({ ...s, taste: learn(g, s.taste, ev) })); },
  note(t: string, label: string, id?: string) { update(s => ({ ...s, history: log(s, t, label, id) })); },
  setFlow(flow: Flow | undefined, title?: string, read?: string[]) { update(s => ({ ...s, flow, flowTitle: title ?? s.flowTitle, flowRead: read })); },
  addToCrate(crateId: string, id: string) {
    update(s => ({ ...s, crates: s.crates.map(c => (c.id === crateId && !c.items.some(i => i.id === id) ? { ...c, items: [{ id, at: Date.now() }, ...c.items] } : c)),
      taste: learn(g, s.taste, { t: 'save', id }), history: log(s, 'save', `Saved ${g.name(id)} to ${s.crates.find(c => c.id === crateId)?.name}`, id) }));
  },
  removeFromCrate(crateId: string, id: string) { update(s => ({ ...s, crates: s.crates.map(c => (c.id === crateId ? { ...c, items: c.items.filter(i => i.id !== id) } : c)) })); },
  newCrate(name: string) { const id = 'c-' + Date.now().toString(36); update(s => ({ ...s, crates: [...s.crates, { id, name: name.trim() || 'Untitled crate', items: [] }] })); return id; },
  renameCrate(id: string, name: string) { update(s => ({ ...s, crates: s.crates.map(c => (c.id === id ? { ...c, name } : c)) })); },
  deleteCrate(id: string) { update(s => ({ ...s, crates: s.crates.filter(c => c.id !== id) })); },
  album(id: string, st: AlbumStatus | undefined) {
    update(s => { const albums = { ...s.albums }; if (st) albums[id] = st; else delete albums[id];
      const ev: Ev | undefined = st === 'loved' ? { t: 'album-love', id } : st === 'dismissed' ? { t: 'album-dismiss', id } : st === 'saved' ? { t: 'save', id } : undefined;
      return { ...s, albums, taste: ev ? learn(g, s.taste, ev) : s.taste, history: st ? log(s, 'album', `Marked ${g.name(id)} as ${st}`, id) : s.history }; });
  },
  reset() { state = fresh(); save(); subs.forEach(f => f()); },
  importJson(raw: string) { const s = JSON.parse(raw); if (s?.v !== 1) throw new Error('Not a CRATE export'); state = { ...fresh(), ...s }; save(); subs.forEach(f => f()); },
};

// --- tiny hash router. Only plain #names survive every host, so params travel in memory. ---
export interface Nav { view: string; id?: string; params: Record<string, string> }
const SERVER_NAV: Nav = { view: 'today', params: {} };
let navParams: Record<string, string> = {}; const navSubs = new Set<() => void>(); let navSnap: Nav | undefined;
function parse(): Nav { const h = (typeof location !== 'undefined' ? location.hash : '').replace(/^#/, ''); const m = h.match(/^(e|n)-(.+)$/); return m ? { view: m[1], id: m[2], params: navParams } : { view: h || 'today', params: navParams }; }
export function go(hash: string, params: Record<string, string> = {}) { navParams = params; navSnap = undefined; if (location.hash.replace(/^#/, '') === hash) navSubs.forEach(f => f()); else location.hash = hash; try { window.scrollTo(0, 0); } catch { /* */ } }
export function useNav(): Nav {
  return useSyncExternalStore(cb => { const f = () => { navSnap = undefined; cb(); }; navSubs.add(cb); window.addEventListener('hashchange', f); return () => { navSubs.delete(cb); window.removeEventListener('hashchange', f); }; },
    () => (navSnap ??= parse()), () => SERVER_NAV);
}
