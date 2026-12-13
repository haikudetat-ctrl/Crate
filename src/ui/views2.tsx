import React, { useEffect, useMemo, useState } from 'react';
import { Album, CLASS_LABEL, DEPTH_NAMES, EdgeClass, Rec } from '../engine/types';
import { Path } from '../engine/graph';
import { fixedFlow } from '../engine/flow';
import { SHELVES, shelf, whyNow, connection } from '../engine/shop';
import { hearAround, linerFacts, thirtySecond } from '../engine/notes';
import { LESSONS } from '../corpus';
import { act, go, update, useNav, useStore } from './store';
import { Chips, ClassTag, CrateMenu, Ent, EntityPicker, KIND, Legend, LinksMenu, Names, Orbit, Sleeve, TrackRow, g, isAlbum, isRec, say } from './kit';
import { THREADS } from './views1';

const strength = (p: Path) => (p.strength >= 0.7 ? 'Strong' : p.strength >= 0.5 ? 'Moderate' : 'Tenuous');

/** Turn a lineage into records: one representative recording per stop, preferring the ones that sit on the path. */
function lineageToIds(p: Path): string[] {
  const out: string[] = [];
  p.nodes.forEach((n, i) => {
    if (g.rec(n)) { if (!out.includes(n)) out.push(n); return; }
    const near = new Set([p.nodes[i - 1], p.nodes[i + 1]].filter(Boolean).flatMap(x => g.recordingsOf(x, 1).map(r => r.id)));
    const cands = g.recordingsOf(n, g.get(n)!.kind === 'movement' ? 2 : 1).filter(r => !out.includes(r.id));
    const pick = cands.find(r => near.has(r.id)) ?? cands.sort((a, b) => a.d - b.d || a.year - b.year)[0];
    if (pick) out.push(pick.id);
  });
  return out;
}

export function Threads() {
  const nav = useNav(); const st = useStore();
  const [a, setA] = useState<string | undefined>(nav.params.from ?? 'gamble-huff'); const [b, setB] = useState<string | undefined>(nav.params.to ?? 'jazzy-jeff');
  const [deny, setDeny] = useState<EdgeClass[]>([]); const [focus, setFocus] = useState<string | undefined>();
  useEffect(() => { if (nav.params.from) setA(nav.params.from); if (nav.params.to) setB(nav.params.to); setFocus(undefined); }, [nav.params]);
  const paths = useMemo(() => (a && b && a !== b ? g.paths(a, b, 3, new Set(deny)) : []), [a, b, deny]);
  useEffect(() => { if (a && b) { act.quiet({ t: 'explore', id: a }); act.quiet({ t: 'explore', id: b }); } }, [a, b]);
  const toFlow = (p: Path) => { const ids = lineageToIds(p); if (ids.length < 2) { say('Not enough recordings along this route yet.'); return; } act.setFlow({ ...fixedFlow(g, ids), opts: { ...fixedFlow(g, ids).opts, taste: undefined } }, `Lineage: ${g.name(a!)} to ${g.name(b!)}`, ['Built from a Threads route. Order follows the lineage, not tempo.']); go('flow'); };
  const fid = focus ?? a;
  return <>
    <div className="kicker"><span className="mono">Musical lineage explorer</span></div>
    <h1 className="title">Threads</h1>
    <section className="sec" style={{ marginTop: 22 }}>
      <div className="row" style={{ alignItems: 'flex-end' }}>
        <label className="lab" htmlFor="th-a">From<EntityPicker id="th-a" value={a} onPick={setA} placeholder="Person, record, label, scene" /></label>
        <button className="ic" title="Swap" aria-label="Swap ends" onClick={() => { setA(b); setB(a); }} style={{ marginBottom: 5 }}>⇄</button>
        <label className="lab" htmlFor="th-b">To<EntityPicker id="th-b" value={b} onPick={setB} placeholder="Person, record, label, scene" /></label>
      </div>
      <div className="row" style={{ marginTop: 12 }}><span className="mono">Leave out</span>{(['geo', 'inferred', 'scene', 'influence'] as EdgeClass[]).map(c => <button key={c} className={'chip' + (deny.includes(c) ? ' on' : '')} aria-pressed={deny.includes(c)} onClick={() => setDeny(d => (d.includes(c) ? d.filter(x => x !== c) : [...d, c]))}>{CLASS_LABEL[c]}</button>)}</div>
    </section>

    <section className="sec"><h2><span>{a && b ? <>{g.name(a)} <span className="mute">to</span> {g.name(b)}</> : 'Pick two ends'}</span> <span className="mono">{paths.length} route{paths.length === 1 ? '' : 's'}</span></h2>
      {paths.length === 0 && a && b && <p className="mute">No route found with these filters. The corpus is small; try allowing more relationship types.</p>}
      {paths.map((p, i) => <div className="path" key={p.nodes.join('>')}>
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}><span className="mono">Route {i + 1} · {p.hops.length} step{p.hops.length > 1 ? 's' : ''} · {strength(p)} ({Math.round(p.strength * 100)})</span>
          <button className="btn sm" onClick={() => toFlow(p)}>Make this a listening session</button></div>
        <div className="node"><b><Ent id={p.nodes[0]} plain /></b><span className="mono">{KIND[g.get(p.nodes[0])!.kind]}</span></div>
        {p.hops.map((h, k) => <React.Fragment key={k}>
          <div className={'hop' + (h.e.basis === 'inferred' ? ' inf' : '')} style={{ ['--c' as any]: `var(--c-${h.e.cls})` }}>
            <span className="ph">{g.phrase(h)}</span> · <ClassTag cls={h.e.cls} basis={h.e.basis} /> <span className="mono">· {h.e.basis} · confidence {Math.round(h.e.conf * 100)} · weight {Math.round(h.e.w * 100)}</span>
            {h.e.note && <div style={{ fontFamily: 'var(--read)' }}>{h.e.note}</div>}
          </div>
          <div className="node"><b><Ent id={h.to} plain /></b><span className="mono">{KIND[g.get(h.to)!.kind]}{isRec(g.get(h.to)) ? ' · ' + (g.get(h.to) as Rec).year : ''}</span><button className="chip" onClick={() => setFocus(h.to)}>Expand</button></div>
        </React.Fragment>)}
      </div>)}
      <p className="mute sm" style={{ marginTop: 12 }}>Routes are ranked by cost: strong, specific links are cheap; shared cities and broad scenes are expensive. Every edge here is curator-entered and not yet verified against MusicBrainz or Discogs. Dashed means inferred by CRATE, not documented.</p>
    </section>

    {fid && <section className="sec"><h2>Around {g.name(fid)} <span className="mono">tap a neighbor to move</span></h2>
      <Orbit id={fid} onPick={setFocus} />
      <div className="row" style={{ justifyContent: 'center', margin: '8px 0 14px' }}><button className="btn sm" onClick={() => setA(fid)}>Start from here</button><button className="btn sm" onClick={() => setB(fid)}>End here</button><a className="btn sm ghost" href={'#e-' + fid}>Open page</a></div>
      <Legend /></section>}

    <section className="sec"><h2>Questions to start from</h2><div className="list">{THREADS.map(t => <button key={t.q} style={{ display: 'block', textAlign: 'left', width: '100%' }} onClick={() => go('threads', { from: t.a, to: t.b })}>{t.q} <span className="mute">→</span></button>)}</div></section>
  </>;
}

export function Shop() {
  const st = useStore(); const now = useMemo(() => new Date(), []);
  return <>
    <div className="kicker"><span className="mono">Album-first browsing</span></div>
    <h1 className="title">Record Shop</h1>
    <p className="lede">Fifty albums on the shelves for now, each one hand-picked and annotated. Sleeves are CRATE's own generated designs, not the original artwork.</p>
    {SHELVES.map(sh => { const items = shelf(g, sh.id, st.taste, st.albums, now); if (!items.length) return null; return <section className="sec" key={sh.id}>
      <h2>{sh.name} <span className="mono">{sh.blurb}</span></h2>
      <div className="scroller">{items.map(a => <a className="tile" key={a.id} href={'#e-' + a.id}><Sleeve id={a.id} /><div className="nm">{a.name}</div><div className="by">{g.name(a.by[0])} · {a.year}</div>
        <div className="row" style={{ gap: 4, marginTop: 4 }}><span className="chip">D{a.d}</span>{st.albums[a.id] && <span className="chip on">{st.albums[a.id]}</span>}</div></a>)}</div></section>; })}
  </>;
}

function Verify({ id }: { id: string }) {
  const st = useStore(); const e = g.get(id) as Rec | Album; const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const m = st.mb[id];
  const run = async () => {
    setBusy(true); setErr('');
    try {
      const r = await fetch(`/api/mb?type=${isRec(e) ? 'recording' : 'release-group'}&title=${encodeURIComponent(e.name.replace(/\s*\(.*?\)/g, ''))}&artist=${encodeURIComponent(g.name(e.by[0]))}`);
      if (!r.ok) throw new Error(String(r.status)); const j = await r.json();
      update(s => ({ ...s, mb: { ...s.mb, [id]: j.match ? j.match : { miss: true } } }));
    } catch { setErr('Live lookup is only available in the deployed app. This preview cannot make network requests.'); }
    setBusy(false);
  };
  return <div className="callout" style={{ borderColor: m?.mbid ? 'var(--c-personnel)' : 'var(--rule)' }}><span className="mono" style={{ color: 'var(--mute)' }}>Provenance</span>
    {m?.mbid ? <>Matched on MusicBrainz: {m.title} by {m.artist}{m.date ? `, first released ${m.date}` : ''} (search score {m.score}). <a className="lk" href={`https://musicbrainz.org/${isRec(e) ? 'recording' : 'release-group'}/${m.mbid}`} target="_blank" rel="noreferrer">Open the MusicBrainz entry</a></>
      : m?.miss ? <>No confident MusicBrainz match. Treat this entry with extra caution.</>
      : <>Curator-entered and not yet checked against a database. </>}
    {!m?.mbid && <div className="row" style={{ marginTop: 8 }}><button className="btn sm" disabled={busy} onClick={run}>{busy ? 'Checking' : 'Check against MusicBrainz'}</button></div>}
    {err && <div className="mute sm" style={{ marginTop: 6 }}>{err}</div>}</div>;
}

function Facts({ id }: { id: string }) {
  const facts = linerFacts(g, id); if (!facts.length) return null;
  return <dl className="qa">{facts.map(f => <React.Fragment key={f.label}><dt>{f.label}</dt><dd>{f.items.map((it, i) => <span key={it.id + i}>{i > 0 && '; '}<Ent id={it.id} />{it.note ? <span className="mute"> ({it.note.replace(/\.$/, '')})</span> : null}{it.basis !== 'documented' || it.conf < 0.8 ? <span className="mono"> {it.basis === 'inferred' ? 'inferred' : 'less certain'}</span> : null}</span>)}</dd></React.Fragment>)}</dl>;
}

export function Detail({ id }: { id: string }) {
  const st = useStore(); const e = g.get(id); const now = useMemo(() => new Date(), []);
  useEffect(() => { if (e) act.quiet({ t: 'explore', id }); }, [id]);
  if (!e) return <><h1 className="title">Not in the crate</h1><p className="lede">Nothing with that id in the current corpus.</p></>;
  const recs = isRec(e) || isAlbum(e) ? [] : g.recordingsOf(id, e.kind === 'movement' || e.kind === 'place' ? 2 : 1).slice(0, 24);
  const lesson = LESSONS.find(l => l.movements.includes(id));
  const groups = new Map<string, ReturnType<typeof g.hops>>(); if (!isRec(e) && !isAlbum(e)) for (const h of g.hops(id)) { if (g.rec(h.to)) continue; const k = h.e.cls; (groups.get(k) ?? groups.set(k, []).get(k)!).push(h); }
  const r = isRec(e) ? e : undefined; const al = isAlbum(e) ? e : undefined; const around = r ? hearAround(g, r) : undefined; const conn = al ? connection(g, al, st.taste) : undefined;
  return <>
    <div className="kicker"><span className="mono">{KIND[e.kind]}{e.roles.length ? ' · ' + e.roles.join(', ') : ''}</span>{(r || al) && <span className="mono">Depth {(r ?? al)!.d} · {DEPTH_NAMES[(r ?? al)!.d]}</span>}</div>
    {(r || al) ? <section className="hero" style={{ marginTop: 6 }}>
      <Sleeve id={id} />
      <div><h1 className="title" style={{ fontSize: 'clamp(2rem, 6vw, 3.2rem)' }}>{e.name}</h1>
        <div className="mute" style={{ marginTop: 6 }}><Names ids={(r ?? al)!.by} /> · {(r ?? al)!.year}</div>
        {r && <div style={{ marginTop: 8 }}><Chips r={r} /></div>}
        <div className="row" style={{ marginTop: 14 }}>
          {r && <button className="btn pri" onClick={() => go('flow', { seed: id })}>Build a flow from this</button>}
          {r && <button className="btn ghost" aria-pressed={(st.taste.rec[id] ?? 0) > 0} onClick={() => { act.ev({ t: 'like', id }, `Liked ${e.name}`); say('Noted.'); }}>♥ Like</button>}
          {al && (['listened', 'loved', 'dismissed'] as const).map(s => <button key={s} className="btn ghost" aria-pressed={st.albums[id] === s} onClick={() => act.album(id, st.albums[id] === s ? undefined : s)}>{s === 'listened' ? 'Heard it' : s === 'loved' ? '♥ Loved it' : 'Not for me'}</button>)}
          <CrateMenu id={id} /><LinksMenu id={id} /></div>
        {(r?.ver || al?.ver) && <div className="callout" style={{ marginTop: 14 }}><span className="mono">Which version</span>{r?.ver ?? al?.ver}</div>}
      </div></section>
      : <><h1 className="title">{e.name}</h1>{e.note && <p className="lede">{e.note}</p>}
        <div className="row" style={{ marginTop: 14 }}>{recs.length > 0 && <button className="btn pri" onClick={() => go('flow', { seed: id })}>Build a flow from here</button>}<button className="btn" onClick={() => go('threads', { from: id, to: st.taste.aff['fela'] !== undefined && id !== 'fela' ? 'fela' : 'james-brown' })}>Explore in Threads</button>{lesson && <a className="btn ghost" href={'#n-' + lesson.id}>Read: {lesson.title}</a>}</div></>}

    {r && <section className="sec"><h2>Liner note <span className="mono">30 seconds</span></h2><p className="prose">{thirtySecond(g, r)}</p><Facts id={id} /><Verify id={id} /></section>}
    {al && <section className="sec"><h2>At the counter</h2><dl className="qa"><dt>Why this album</dt><dd>{al.why}</dd><dt>Why now</dt><dd>{whyNow(al, now)}</dd><dt>What makes it special</dt><dd>{al.special}</dd><dt>Which version</dt><dd>{al.ver ?? 'No pressing preference on file. Any standard edition will do.'}</dd><dt>Listen for</dt><dd>{al.listen}</dd></dl>
      {conn && <div className="callout"><span className="mono">Connection to your taste</span>{conn.path.hops.map(h => g.sentence(h)).join('. ')}. <button className="btn sm" style={{ marginLeft: 6 }} onClick={() => go('threads', { from: conn.from, to: conn.to })}>Trace it</button></div>}
      <Facts id={id} /><Verify id={id} />
      {al.tracks.length > 0 && <div style={{ marginTop: 16 }}>{al.tracks.map((t, i) => <TrackRow key={t} id={t} n={i + 1} />)}<p className="mute sm">Only the tracks that are in the corpus are listed, not the full track list.</p></div>}</section>}
    {around && (around.before.length > 0 || around.after.length > 0) && <section className="sec"><h2>Hear before and after</h2><div className="grid2">
      <div><div className="mono">Before</div>{around.before.map(x => <TrackRow key={x.id} id={x.id} />)}</div><div><div className="mono">After</div>{around.after.map(x => <TrackRow key={x.id} id={x.id} />)}</div></div></section>}

    {!r && !al && <>
      <section className="sec"><h2>Connections <span className="mono">tap to travel</span></h2><Orbit id={id} onPick={x => go('e-' + x)} /><div style={{ marginTop: 10 }}><Legend /></div>
        <dl className="qa" style={{ marginTop: 18 }}>{[...groups.entries()].map(([k, hs]) => <React.Fragment key={k}><dt>{CLASS_LABEL[k as EdgeClass]}</dt><dd>{hs.slice(0, 14).map((h, i) => <span key={i}>{i > 0 && '; '}<span className="mute">{g.phrase(h)}</span> <Ent id={h.to} />{h.e.note ? <span className="mute"> ({h.e.note.replace(/\.$/, '')})</span> : null}</span>)}</dd></React.Fragment>)}</dl></section>
      {recs.length > 0 && <section className="sec"><h2>Records <span className="mono">{recs.length} in the corpus</span></h2>{recs.map(x => <TrackRow key={x.id} id={x.id} />)}</section>}
    </>}
  </>;
}
