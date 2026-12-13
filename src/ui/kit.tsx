import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { graph } from '../corpus';
import { Album, CLASS_LABEL, EdgeClass, Rec } from '../engine/types';
import { SERVICES, jockie, query } from '../engine/export';
import { norm } from '../engine/intent';
import { act, go, useStore } from './store';

export const g = graph();
export const isRec = (e: any): e is Rec => e?.kind === 'recording';
export const isAlbum = (e: any): e is Album => e?.kind === 'album';
export const KIND: Record<string, string> = { artist: 'Artist', group: 'Group', person: 'Person', label: 'Label', studio: 'Studio', venue: 'Venue', place: 'Place', movement: 'Movement', station: 'Radio', recording: 'Recording', album: 'Album' };

// ---------- toast + clipboard (clipboard may be refused inside sandboxed frames: fall back to a selectable box) ----------
let toast: { msg: string; text?: string } | null = null; const tsubs = new Set<() => void>(); let timer: any;
const setToast = (t: typeof toast, ms = 2200) => { toast = t; tsubs.forEach(f => f()); clearTimeout(timer); if (t && !t.text) timer = setTimeout(() => setToast(null), ms); };
export const say = (msg: string) => setToast({ msg });
export async function copy(text: string, ok = 'Copied') {
  try { await navigator.clipboard.writeText(text); setToast({ msg: ok }); } catch { setToast({ msg: 'Copy was blocked here. Select the text below and copy it manually.', text }); }
}
export function Toast() {
  const t = useSyncExternalStore(cb => { tsubs.add(cb); return () => tsubs.delete(cb); }, () => toast, () => null);
  if (!t) return null;
  return <div className="toast" role="status">{t.msg}{t.text && <><textarea readOnly value={t.text} onFocus={e => e.currentTarget.select()} aria-label="Text to copy" /><button className="btn sm" style={{ marginTop: 8, borderColor: 'currentColor' }} onClick={() => setToast(null)}>Close</button></>}</div>;
}

// ---------- generated sleeves (original designs; real cover art only appears after a MusicBrainz match in the deployed app) ----------
const PAL = [['#1f2a44', '#e8b23a'], ['#b23a2b', '#f1e3c6'], ['#0f5c4d', '#f0d9a0'], ['#ddd5c4', '#1a1a1a'], ['#28306b', '#f26b4e'], ['#d9a441', '#1b1b3a'], ['#5b2a86', '#f4c95d'], ['#0d0d0d', '#e94f37'], ['#c3d0bd', '#22333b'], ['#e86a33', '#231f20'], ['#2f6690', '#f8f1e5'], ['#7a1f3d', '#f2c14e']];
const hsh = (s: string) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
export function Sleeve({ id, mini }: { id: string; mini?: boolean }) {
  const st = useStore(); const e = g.get(id) as Rec | Album | undefined; if (!e) return null;
  const h = hsh(id); const [bg, fg] = PAL[h % PAL.length]; const v = (h >> 5) % 5; const cover = st.mb[id]?.cover;
  const art = isRec(e)
    ? <><rect width="100" height="100" fill="#151515" /><circle cx="50" cy="50" r="46" fill="#0a0a0a" /><circle cx="50" cy="50" r="38" fill="none" stroke="#2a2a2a" strokeWidth=".6" /><circle cx="50" cy="50" r="30" fill="none" stroke="#2a2a2a" strokeWidth=".6" /><circle cx="50" cy="50" r="19" fill={bg} /><path d={`M31 50a19 19 0 0 1 38 0z`} fill={fg} opacity=".9" /><circle cx="50" cy="50" r="2.2" fill="#151515" /></>
    : <><rect width="100" height="100" fill={bg} />
      {v === 0 && <circle cx="68" cy="38" r="30" fill={fg} />}
      {v === 1 && [0, 1, 2, 3, 4].map(i => <rect key={i} x="0" y={8 + i * 11} width="100" height="5" fill={fg} opacity={1 - i * 0.16} />)}
      {v === 2 && <path d="M0 0H100V62L0 30Z" fill={fg} />}
      {v === 3 && [44, 34, 24, 14].map((r, i) => <circle key={r} cx="50" cy="40" r={r} fill={i % 2 ? bg : fg} />)}
      {v === 4 && Array.from({ length: 25 }, (_, i) => <circle key={i} cx={14 + (i % 5) * 18} cy={22 + Math.floor(i / 5) * 9} r={((h >> (i % 13)) & 3) + 1.2} fill={fg} />)}
      <rect width="100" height="16" fill={bg} /><rect y="62" width="100" height="38" fill={bg} /><rect x="8" y="16" width="84" height=".6" fill={fg} /></>;
  const onDark = (c: string) => parseInt(c.slice(1, 3), 16) * 0.3 + parseInt(c.slice(3, 5), 16) * 0.59 + parseInt(c.slice(5, 7), 16) * 0.11 < 140;
  const ink = isRec(e) ? '#f1efe9' : onDark(bg) ? '#f6f3ea' : '#15171a';
  return <span className={'sleeve' + (mini ? ' mini' : '')} aria-hidden="true">
    {cover ? <img src={cover} alt="" loading="lazy" /> : <svg viewBox="0 0 100 100" preserveAspectRatio="none">{art}</svg>}
    {!mini && !cover && !isRec(e) && <><span className="sa" style={{ color: ink }}><span>{g.name(e.by[0])}</span><span>{e.year}</span></span><span className="st" style={{ color: ink }}>{e.name}</span></>}
  </span>;
}

export const Ent = ({ id, plain }: { id: string; plain?: boolean }) => <a href={'#e-' + id} className={plain ? '' : 'lk'}>{g.name(id)}</a>;
export const Names = ({ ids }: { ids: string[] }) => <>{ids.map((id, i) => <React.Fragment key={id}>{i > 0 && ', '}<Ent id={id} /></React.Fragment>)}</>;
export const ClassTag = ({ cls, basis }: { cls: string; basis?: string }) => {
  const c = cls === 'producer' ? 'credit' : cls === 'sonic' || cls === 'none' ? 'inferred' : cls;
  const label = cls === 'producer' ? 'Shared producer' : cls === 'sonic' ? 'Chosen on feel' : CLASS_LABEL[c as EdgeClass] ?? cls;
  return <span className={'tag' + (basis && basis !== 'documented' ? ' inf' : '')} style={{ ['--c' as any]: `var(--c-${c})` }}>{label}</span>;
};

export function Pop({ label, title, children }: { label: React.ReactNode; title: string; children: (close: () => void) => React.ReactNode }) {
  const [open, setOpen] = useState(false); const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => { if (!open) return; const f = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); }; document.addEventListener('mousedown', f); return () => document.removeEventListener('mousedown', f); }, [open]);
  return <span className="pop" ref={ref}><button className="ic" title={title} aria-label={title} aria-expanded={open} onClick={() => setOpen(o => !o)}>{label}</button>{open && <span className="menu">{children(() => setOpen(false))}</span>}</span>;
}
export function CrateMenu({ id }: { id: string }) {
  const st = useStore(); const [name, setName] = useState('');
  const inAny = st.crates.some(c => c.items.some(i => i.id === id));
  return <Pop label={inAny ? '✓' : '+'} title="Save to a crate">{close => <>
    {st.crates.map(c => { const has = c.items.some(i => i.id === id); return <button key={c.id} onClick={() => { has ? act.removeFromCrate(c.id, id) : act.addToCrate(c.id, id); say(has ? `Removed from ${c.name}` : `Saved to ${c.name}`); close(); }}>{has ? '✓ ' : ''}{c.name}</button>; })}
    <form onSubmit={e => { e.preventDefault(); if (!name.trim()) return; const cid = act.newCrate(name); act.addToCrate(cid, id); say(`Saved to ${name}`); setName(''); close(); }} style={{ display: 'flex', gap: 4, padding: 4 }}>
      <input id={'nc-' + id} className="field" style={{ minHeight: 34, padding: '4px 8px' }} placeholder="New crate" value={name} onChange={e => setName(e.target.value)} aria-label="New crate name" /><button className="btn sm" type="submit">Add</button></form>
  </>}</Pop>;
}
export function LinksMenu({ id }: { id: string }) {
  const st = useStore(); const e = g.get(id) as Rec | Album; const q = query(g, e); const pref = st.settings.prefix + (st.settings.cmd === 'p' ? 'p ' : 'play ');
  return <Pop label="↗" title="Play or look up">{close => <>
    <button onClick={() => { copy(pref + q, 'Jockie command copied'); close(); }}>Copy {st.settings.prefix}{st.settings.cmd} command</button>
    {Object.entries(SERVICES).sort((a, b) => (a[0] === st.settings.service ? -1 : b[0] === st.settings.service ? 1 : 0)).map(([k, s]) => <a key={k} href={s.url(q)} target="_blank" rel="noreferrer" onClick={close}>Search {s.name}</a>)}
  </>}</Pop>;
}
export const cmd = (st: { settings: { prefix: string; cmd: string } }, id: string) => jockie(g, g.get(id) as Rec, st.settings.prefix).replace(/^(\S*?)play /, (_, p) => `${p}${st.settings.cmd} `);

export function Chips({ r }: { r: Rec }) {
  return <span className="meta"><span className="chip">{r.g[0]}</span>{r.bpm && <span className="chip" title="Editorial estimate, not measured">~{r.bpm} bpm est.</span>}<span className="chip" title="Energy, editorial 1 to 10">E{r.e}</span><span className="chip" title="Discovery depth tier">D{r.d}</span>{r.hint && <span className="chip on" title={r.ver}>{r.hint}</span>}</span>;
}
export function TrackRow({ id, n, children, extra }: { id: string; n?: React.ReactNode; children?: React.ReactNode; extra?: React.ReactNode }) {
  const st = useStore(); const r = g.rec(id); if (!r) return null; const v = st.taste.rec[id] ?? 0;
  return <div className="track">
    <span className="n">{n}</span><a href={'#e-' + id}><Sleeve id={id} mini /></a>
    <div style={{ minWidth: 0 }}><a className="t" href={'#e-' + id}>{r.name}</a><div className="a"><Names ids={r.by} /> · {r.year}</div><Chips r={r} /></div>
    <div className="acts">{extra}
      <button className="ic" aria-pressed={v > 0} title="Like" aria-label="Like" onClick={() => { act.ev({ t: 'like', id }, `Liked ${r.name}`); say('Noted. More like this.'); }}>♥</button>
      <button className="ic" aria-pressed={v <= -1} title="Not for me (this record only)" aria-label="Dislike" onClick={() => { act.ev({ t: 'dislike', id }, `Passed on ${r.name}`); say('Noted. That record will not come back.'); }}>✕</button>
      <CrateMenu id={id} /><LinksMenu id={id} /></div>
    {children}
  </div>;
}

export function EntityPicker({ value, onPick, placeholder, kinds, id }: { value?: string; onPick: (id: string) => void; placeholder: string; kinds?: string[]; id: string }) {
  const [q, setQ] = useState(''); const [open, setOpen] = useState(false);
  const nq = norm(q);
  const hits = nq.length < 2 ? [] : [...g.ents.values()].filter(e => (!kinds || kinds.includes(e.kind)) && e.kind !== 'place' && norm(e.name).includes(nq)).sort((a, b) => norm(a.name).indexOf(nq) - norm(b.name).indexOf(nq) || a.name.length - b.name.length).slice(0, 9);
  return <div style={{ position: 'relative' }}>
    <input id={id} className="field" placeholder={placeholder} value={open ? q : value ? g.name(value) : q} onFocus={() => { setOpen(true); setQ(''); }} onChange={e => { setQ(e.target.value); setOpen(true); }} onBlur={() => setTimeout(() => setOpen(false), 150)} autoComplete="off" />
    {open && hits.length > 0 && <div className="sugg">{hits.map(e => <button key={e.id} onMouseDown={ev => { ev.preventDefault(); onPick(e.id); setOpen(false); setQ(''); }}><span>{e.name}{isRec(e) || isAlbum(e) ? <span className="mute"> · {g.name(e.by[0])}</span> : null}</span><span className="mono">{KIND[e.kind]}</span></button>)}</div>}
  </div>;
}

/** Radial neighbourhood of one node. Line colour = relationship class, dashed = inferred, weight = significance. */
export function Orbit({ id, onPick }: { id: string; onPick: (id: string) => void }) {
  const hops = g.hops(id).filter(h => g.get(h.to)!.kind !== 'place').sort((a, b) => b.e.w * b.e.conf - a.e.w * a.e.conf);
  const seen = new Set<string>(); const uniq = hops.filter(h => !seen.has(h.to) && seen.add(h.to));
  // People, places and scenes first; cap recordings so a prolific producer's orbit is not all credits.
  const nb = [...uniq.filter(h => !g.rec(h.to)).slice(0, 9), ...uniq.filter(h => g.rec(h.to)).slice(0, 5)].slice(0, 14);
  const cut = (s: string) => (s.length > 24 ? s.slice(0, 22) + '…' : s);
  return <svg className="orbit" viewBox="0 0 480 330" role="img" aria-label={`Connections of ${g.name(id)}`}>
    {nb.map((h, i) => { const a = (i / nb.length) * Math.PI * 2 - Math.PI / 2; const x = 240 + Math.cos(a) * 112, y = 160 + Math.sin(a) * 112; const c = `var(--c-${h.e.cls})`;
      return <g key={h.to + h.e.rel} className="nb" onClick={() => onPick(h.to)}><line x1="240" y1="160" x2={x} y2={y} stroke={c} strokeWidth={1 + h.e.w * 3} strokeDasharray={h.e.basis === 'inferred' ? '5 4' : undefined} />
        <circle className="n" cx={x} cy={y} r="7" /><text x={x + (Math.cos(a) > 0.3 ? 11 : Math.cos(a) < -0.3 ? -11 : 0)} y={y + (Math.abs(Math.cos(a)) <= 0.3 ? (Math.sin(a) > 0 ? 20 : -12) : 4)} textAnchor={Math.cos(a) > 0.3 ? 'start' : Math.cos(a) < -0.3 ? 'end' : 'middle'}>{cut(g.name(h.to))}</text></g>; })}
    <g className="c"><circle cx="240" cy="160" r="11" fill="var(--ink)" /><text x="240" y="188" textAnchor="middle">{cut(g.name(id))}</text></g>
  </svg>;
}
export const Legend = () => <div className="legend">{(Object.keys(CLASS_LABEL) as EdgeClass[]).map(c => <ClassTag key={c} cls={c} basis={c === 'inferred' ? 'inferred' : 'documented'} />)}</div>;
export { go };
