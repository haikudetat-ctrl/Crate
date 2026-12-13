import React, { useMemo, useState } from 'react';
import { CORPUS_META, LESSONS } from '../corpus';
import { DEPTH_NAMES } from '../engine/types';
import { fixedFlow } from '../engine/flow';
import { seedTaste, topAffinities } from '../engine/taste';
import { SERVICES, trackList } from '../engine/export';
import { act, getState, go, update, useStore } from './store';
import { Ent, KIND, Sleeve, TrackRow, cmd, copy, g, isRec, say } from './kit';

const words = (l: (typeof LESSONS)[number]) => l.sections.flatMap(s => s.p).join(' ').split(/\s+/).length + l.tldr.split(/\s+/).length;
const mins = (n: number) => Math.max(1, Math.round(n / 220));

export function Notes() {
  const st = useStore();
  return <>
    <div className="kicker"><span className="mono">Music education</span></div>
    <h1 className="title">Liner Notes</h1>
    <p className="lede">Sixteen lessons on the syllabus. Nine are written; seven are outlined with a listening list and waiting for their text. Every record page also carries its own thirty-second note.</p>
    <section className="sec"><h2>Curriculum</h2><div className="list">{LESSONS.map((l, i) => <a key={l.id} href={'#n-' + l.id} style={{ display: 'grid', gridTemplateColumns: '2.2rem minmax(0,1fr) auto', gap: 12, alignItems: 'baseline' }}>
      <span className="mono">{String(i + 1).padStart(2, '0')}</span>
      <span><b>{l.title}</b><span className="mute sm" style={{ display: 'block' }}>{l.status === 'written' ? l.tldr.slice(0, 130) + '…' : l.tldr}</span></span>
      <span className="chip" style={l.status === 'written' ? undefined : { borderStyle: 'dashed' }}>{l.status === 'written' ? (st.lessons[l.id] ? 'Read' : mins(words(l)) + ' min') : 'Outline'}</span></a>)}</div></section>
  </>;
}

export function LessonView({ id }: { id: string }) {
  const st = useStore(); const l = LESSONS.find(x => x.id === id); const [len, setLen] = useState<'30s' | '3m' | 'full'>('full');
  if (!l) return <h1 className="title">No such lesson</h1>;
  const full = mins(words(l));
  const listen = () => { act.setFlow({ ...fixedFlow(g, l.listen), opts: { ...fixedFlow(g, l.listen).opts, taste: undefined } }, `Lesson: ${l.title}`, ['The listening list for this lesson, in teaching order.']); go('flow'); };
  return <>
    <div className="kicker"><a className="mono" href="#notes">← Liner Notes</a><span className="mono">{l.status === 'written' ? `${full} minute read` : 'Outline only'}</span></div>
    <h1 className="title">{l.title}</h1>
    {l.status === 'written' && <div className="row" style={{ margin: '16px 0 4px' }}><span className="mono">Reading length</span>{([['30s', '30 seconds'], ['3m', mins(words(l) * 0.55) + ' minutes'], ['full', full + ' minutes']] as const).map(([k, lab]) => <button key={k} className={'chip' + (len === k ? ' on' : '')} aria-pressed={len === k} onClick={() => setLen(k)}>{lab}</button>)}</div>}
    <article className="prose" style={{ marginTop: 14 }}>
      <p><b>{l.tldr}</b></p>
      {len !== '30s' && l.sections.map(s => <section key={s.h}><h3>{s.h}</h3>{(len === '3m' ? s.p.slice(0, 1) : s.p).map((p, i) => <p key={i}>{p}</p>)}</section>)}
    </article>
    {l.status === 'written' && <div className="row" style={{ marginTop: 8 }}><button className="btn" aria-pressed={!!st.lessons[l.id]} onClick={() => { update(s => ({ ...s, lessons: { ...s.lessons, [l.id]: Date.now() } })); l.movements.forEach(m => act.quiet({ t: 'explore', id: m })); act.note('lesson', `Read the lesson: ${l.title}`); say('Marked as read.'); }}>{st.lessons[l.id] ? 'Read ✓' : 'Mark as read'}</button>
      {l.movements.map(m => <a key={m} className="btn ghost" href={'#e-' + m}>{g.name(m)}</a>)}</div>}
    <section className="sec"><h2>Listen along <button className="btn sm pri" onClick={listen}>Open as a flow</button></h2>{l.listen.map((id, i) => <TrackRow key={id} id={id} n={i + 1} />)}</section>
    {l.sources.length > 0 && <section className="sec"><h2>Sources</h2><ul className="prose" style={{ fontSize: '1rem', paddingLeft: 18 }}>{l.sources.map(s => <li key={s}>{s}</li>)}</ul>
      <p className="mute sm">This lesson is a curator summary that follows these standard references. The references were not re-read line by line during this build, so treat specific dates as needing a second source before you quote them.</p></section>}
  </>;
}

export function Crates() {
  const st = useStore(); const [name, setName] = useState('');
  return <>
    <div className="kicker"><span className="mono">Saved music</span></div><h1 className="title">My Crates</h1>
    <form className="row" style={{ marginTop: 18 }} onSubmit={e => { e.preventDefault(); if (name.trim()) { act.newCrate(name); setName(''); } }}><input id="new-crate" className="field" style={{ flex: '1 1 220px' }} placeholder="Name a new crate" value={name} onChange={e => setName(e.target.value)} aria-label="New crate name" /><button className="btn" type="submit">Create crate</button></form>
    {st.crates.map(c => { const recs = c.items.filter(i => g.rec(i.id)).map(i => i.id); const others = c.items.filter(i => !g.rec(i.id)); return <section className="sec" key={c.id}>
      <h2><input className="field" style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: '1.5rem', textTransform: 'uppercase', background: 'transparent', border: 0, padding: 0, minHeight: 0, flex: 1 }} value={c.name} onChange={e => act.renameCrate(c.id, e.target.value)} aria-label="Crate name" id={'cr-' + c.id} /><span className="mono">{c.items.length} item{c.items.length === 1 ? '' : 's'}</span></h2>
      {c.items.length === 0 && <p className="mute">Empty. Use the + on any record or album to drop it here.</p>}
      {others.length > 0 && <div className="scroller">{others.map(i => <a key={i.id} className="tile" href={'#e-' + i.id}><Sleeve id={i.id} /><div className="nm">{g.name(i.id)}</div><div className="by">{KIND[g.get(i.id)?.kind ?? 'album']}</div></a>)}</div>}
      {recs.map((id, i) => <TrackRow key={id} id={id} n={i + 1} />)}
      <div className="row" style={{ marginTop: 12 }}>
        {recs.length > 0 && <><button className="btn sm" onClick={() => copy(recs.map(id => cmd(st, id)).join('\n'), 'Commands copied')}>Copy as Jockie commands</button><button className="btn sm ghost" onClick={() => copy(`${c.name}\n${trackList(g, recs)}`, 'Track list copied')}>Copy track list</button>
          <button className="btn sm ghost" onClick={() => { act.setFlow({ ...fixedFlow(g, recs), opts: { ...fixedFlow(g, recs).opts, taste: undefined } }, `Crate: ${c.name}`, ['Your crate, in saved order.']); go('flow'); }}>Open as a flow</button></>}
        {st.crates.length > 1 && <button className="btn sm ghost" onClick={() => act.deleteCrate(c.id)}>Delete crate</button>}</div></section>; })}
  </>;
}

export function History() {
  const st = useStore(); const fmt = (t: number) => new Date(t).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  return <>
    <div className="kicker"><span className="mono">What you did here</span></div><h1 className="title">Listening History</h1>
    <p className="lede">CRATE does not play audio, so this is a log of what you built, saved and judged, not of what reached your speakers. Importing real listening history needs ListenBrainz or Last.fm credentials and is not wired up yet.</p>
    <section className="sec"><h2>Log <span className="mono">{st.history.length} events</span></h2>
      {st.history.length === 0 ? <p className="mute">Nothing yet. Build a flow or save a record and it will show up here.</p> : <div className="list">{st.history.map(h => <div key={h.at + h.label} style={{ display: 'grid', gridTemplateColumns: '8.5rem minmax(0,1fr)', gap: 12 }}><span className="mono">{fmt(h.at)}</span><span>{h.id && g.get(h.id) ? <a href={'#e-' + h.id}>{h.label}</a> : h.label}</span></div>)}</div>}</section>
  </>;
}

export function TasteView() {
  const st = useStore(); const t = st.taste; const [pair, setPair] = useState(0);
  const tops = topAffinities(g, t, 40); const max = Math.max(1, ...tops.map(x => x.v));
  const verdicts = Object.entries(t.rec).filter(([id]) => g.rec(id)).sort((a, b) => b[1] - a[1]);
  const duel = useMemo(() => { const pool = g.recs.filter(r => t.rec[r.id] === undefined && r.d <= Math.ceil(t.depth) + 1); const a = pool[(pair * 37 + 11) % pool.length]; const b = pool[(pair * 53 + 29) % pool.length]; return a && b && a.id !== b.id ? [a, b] : [pool[0], pool[1]]; }, [pair, t.depth]);
  const setAff = (id: string, v: number | null) => update(s => { const aff = { ...s.taste.aff }; if (v === null) delete aff[id]; else aff[id] = +Math.max(-2, Math.min(3, v)).toFixed(2); return { ...s, taste: { ...s.taste, aff } }; });
  const und = Object.entries(t.understand).sort((a, b) => b[1] - a[1]).slice(0, 12);
  return <>
    <div className="kicker"><span className="mono">Inspectable and editable</span></div><h1 className="title">Taste Profile</h1>
    <p className="lede">This is everything CRATE believes about you, kept as separate ideas: what you enjoy, what you already know, what you are studying and how deep you like to dig. Change anything. {t.events} signals so far.</p>

    <section className="sec"><h2>This or that <span className="mono">a quick way to teach it</span></h2>
      <div className="grid2">{duel.map((r, i) => r && <button key={r.id} className="path" style={{ textAlign: 'left', display: 'grid', gridTemplateColumns: '56px minmax(0,1fr)', gap: 12, alignItems: 'center' }} onClick={() => { act.ev({ t: 'prefer', id: r.id, other: duel[1 - i]?.id }, `Preferred ${r.name} over ${duel[1 - i]?.name}`); setPair(p => p + 1); }}><Sleeve id={r.id} mini /><span><b>{r.name}</b><span className="mute sm" style={{ display: 'block' }}>{g.names(r.by)} · {r.year}</span></span></button>)}</div>
      <button className="btn sm ghost" style={{ marginTop: 10 }} onClick={() => setPair(p => p + 1)}>Skip this pair</button></section>

    <section className="sec"><h2>Enjoys <span className="mono">artists, producers, labels</span></h2>
      <div className="list">{tops.map(({ id, v }) => <div key={id} className="row" style={{ flexWrap: 'nowrap' }}><span style={{ flex: '0 1 44%', minWidth: 0 }}><Ent id={id} /> <span className="mono">{KIND[g.get(id)!.kind]}</span></span><span className="meter"><i style={{ width: `${Math.max(4, (v / max) * 100)}%` }} /></span>
        <button className="ic" aria-label={`Less ${g.name(id)}`} onClick={() => setAff(id, v - 0.3)}>−</button><button className="ic" aria-label={`More ${g.name(id)}`} onClick={() => setAff(id, v + 0.3)}>+</button><button className="ic" aria-label={`Remove ${g.name(id)}`} onClick={() => setAff(id, null)}>✕</button></div>)}</div>
      <p className="mute sm">Genre leanings: {Object.entries(t.aff).filter(([k]) => k.startsWith('g:')).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k.slice(2)} ${v > 0 ? '+' : ''}${v.toFixed(2)}`).join(' · ') || 'none yet'}. Passing on one record moves its genre by 0.02, by design: one bad track is not a verdict on a genre.</p></section>

    <div className="grid2">
      <section className="sec"><h2>Verdicts <span className="mono">{verdicts.length}</span></h2>{verdicts.length === 0 ? <p className="mute">No likes or passes yet.</p> : <div className="list">{verdicts.slice(0, 30).map(([id, v]) => <div key={id} className="row" style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}><span style={{ minWidth: 0 }}>{v > 0 ? '♥' : v <= -1 ? '✕' : '↷'} <Ent id={id} /></span><button className="chip" onClick={() => update(s => { const rec = { ...s.taste.rec }; delete rec[id]; return { ...s, taste: { ...s.taste, rec } }; })}>Undo</button></div>)}</div>}</section>
      <section className="sec"><h2>Wants to understand</h2>{und.length === 0 ? <p className="mute">Explore a thread or read a lesson and the subjects will collect here.</p> : <div className="list">{und.map(([id, n]) => <div key={id} className="row" style={{ justifyContent: 'space-between' }}><Ent id={id} /><span className="mono">{n} visit{n > 1 ? 's' : ''}</span></div>)}</div>}</section>
    </div>
    <div className="grid2">
      <section className="sec"><h2>Wants to discover</h2><label className="lab" htmlFor="taste-depth"><span>Comfort depth {t.depth.toFixed(2)} · <span className="mute">{DEPTH_NAMES[Math.round(t.depth)]}</span></span><input id="taste-depth" type="range" min={1} max={5} step={0.25} value={t.depth} onChange={e => update(s => ({ ...s, taste: { ...s.taste, depth: +e.target.value } }))} /></label><p className="mute sm">Rises a little each time you like something deeper than your current level.</p></section>
      <section className="sec"><h2>Already knows <span className="mono">{Object.keys(t.known).length} records</span></h2><p className="mute sm">Seeded with the hits by the artists in your founding profile, then anything you like, pass on or finish. Known records are gently avoided, and avoided firmly under “Introduce unfamiliar music”.</p><button className="btn sm ghost" onClick={() => update(s => ({ ...s, taste: { ...s.taste, known: {} } }))}>Clear the known list</button></section>
    </div>
    <section className="sec"><h2>Contexts</h2>{Object.keys(t.ctx).length === 0 ? <p className="mute">Context learning (cooking, commute, late night) is modelled but nothing is recorded yet: the app does not currently tag feedback with a situation. See the roadmap.</p> : <pre className="mono">{JSON.stringify(t.ctx, null, 1)}</pre>}
      <button className="btn sm" style={{ marginTop: 10 }} onClick={() => { update(s => ({ ...s, taste: seedTaste(g) })); say('Profile reset to the founding interests.'); }}>Reset profile to founding interests</button></section>
  </>;
}

export function Settings() {
  const st = useStore(); const [io, setIo] = useState('');
  const set = (p: Partial<typeof st.settings>) => update(s => ({ ...s, settings: { ...s.settings, ...p } }));
  const ex = g.rec('needin-u')!;
  return <>
    <div className="kicker"><span className="mono">Playback, export and data</span></div><h1 className="title">Settings</h1>
    <section className="sec"><h2>Discord · Jockie Music</h2><div className="row" style={{ alignItems: 'flex-end' }}>
      <label className="lab" htmlFor="set-prefix" style={{ flex: '0 1 140px' }}>Prefix<input id="set-prefix" className="field" value={st.settings.prefix} onChange={e => set({ prefix: e.target.value })} /></label>
      <label className="lab" htmlFor="set-cmd" style={{ flex: '0 1 160px' }}>Command<select id="set-cmd" className="field" value={st.settings.cmd} onChange={e => set({ cmd: e.target.value as 'play' | 'p' })}><option value="play">play</option><option value="p">p (alias)</option></select></label>
      <div style={{ flex: '1 1 240px' }}><div className="mono">Preview</div><code style={{ fontFamily: 'var(--mono)', fontSize: '0.9rem' }}>{cmd(st, ex.id)}</code></div></div>
      <p className="mute sm">Default prefix is m!. If your server changed it, mention the bot with “prefix list” to see the current one. Jockie plays the top search result, so version hints are included in the search text when a specific mix matters.</p></section>
    <section className="sec"><h2>Preferences</h2><div className="row" style={{ alignItems: 'flex-end' }}>
      <label className="lab" htmlFor="set-svc">Preferred lookup service<select id="set-svc" className="field" value={st.settings.service} onChange={e => set({ service: e.target.value })}>{Object.entries(SERVICES).map(([k, s]) => <option key={k} value={k}>{s.name}</option>)}</select></label>
      <label className="lab" htmlFor="set-depth"><span>Default discovery depth {st.settings.depth} · <span className="mute">{DEPTH_NAMES[st.settings.depth]}</span></span><input id="set-depth" type="range" min={1} max={5} value={st.settings.depth} onChange={e => set({ depth: +e.target.value })} /></label></div>
      <p className="mute sm">Links open a search on the service. CRATE does not stream, host or queue audio.</p></section>
    <section className="sec"><h2>About the data</h2><dl className="qa"><dt>Corpus</dt><dd>{CORPUS_META.name}, version {CORPUS_META.version}: {g.recs.length} recordings, {g.albums.length} albums, {g.ents.size - g.recs.length - g.albums.length} people, places, labels and movements, {g.edges.length} relationships.</dd>
      <dt>Provenance</dt><dd>{CORPUS_META.provenance}</dd><dt>Artwork</dt><dd>Sleeves are generated designs. Real cover art appears only after a MusicBrainz match in the deployed app, loaded from the Cover Art Archive.</dd>
      <dt>Your data</dt><dd>Crates, history and taste live in this browser only. Nothing is sent anywhere.</dd></dl>
      <div className="row"><button className="btn sm" onClick={() => { const j = JSON.stringify(getState()); setIo(j); copy(j, 'Backup copied'); }}>Copy a backup</button><button className="btn sm ghost" onClick={() => { try { act.importJson(io); say('Restored.'); } catch { say('That is not a CRATE backup.'); } }}>Restore from the box below</button><button className="btn sm ghost" onClick={() => { act.reset(); say('Everything on this device was reset.'); }}>Reset everything</button></div>
      <textarea id="set-io" className="field" style={{ marginTop: 10, minHeight: 90, fontFamily: 'var(--mono)', fontSize: '0.72rem' }} placeholder="Paste a backup here to restore it" value={io} onChange={e => setIo(e.target.value)} aria-label="Backup data" /></section>
  </>;
}
