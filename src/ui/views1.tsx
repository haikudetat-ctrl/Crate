import React, { useEffect, useMemo, useState } from 'react';
import { DEPTH_NAMES, family, FAMILY_NAME } from '../engine/types';
import { Flow, FlowOpts, OBJECTIVES, Objective, buildFlow, directions, extend, replaceAt } from '../engine/flow';
import { EXAMPLES, interpret } from '../engine/intent';
import { albumPick, connection, dayPart, whyNow } from '../engine/shop';
import { thirtySecond } from '../engine/notes';
import { trackList } from '../engine/export';
import { LESSONS } from '../corpus';
import { act, go, update, useNav, useStore } from './store';
import { ClassTag, CrateMenu, Ent, EntityPicker, LinksMenu, Names, Pop, Sleeve, TrackRow, cmd, copy, g, say } from './kit';

export const THREADS = [
  { q: 'Draw a line from Gamble & Huff to DJ Jazzy Jeff', a: 'gamble-huff', b: 'jazzy-jeff' },
  { q: 'How did Philadelphia soul influence house music?', a: 'm-philly', b: 'm-chicago-house' },
  { q: 'Connect Parliament-Funkadelic to Bay Area hip-hop', a: 'parliament', b: 'm-bay-rap' },
  { q: 'How did disco become garage and house?', a: 'the-loft', b: 'the-warehouse' },
  { q: 'Where do Questlove and his family fit into Philadelphia musical history?', a: 'lee-andrews', b: 'gamble-huff' },
  { q: 'Connect James Brown to Fela Kuti', a: 'james-brown', b: 'fela' },
  { q: 'What connects punk, funk and hip-hop?', a: 'the-clash', b: 'bambaataa' },
  { q: 'How did Jamaican sound system culture influence modern DJ culture?', a: 'm-soundsystem', b: 'larry-levan' },
];
const strip = (f: Flow): Flow => ({ ...f, opts: { ...f.opts, taste: undefined } });

export function Today() {
  const st = useStore(); const now = useMemo(() => new Date(), []); const dp = dayPart(now);
  const album = useMemo(() => albumPick(g, st.taste, st.albums, now, st.pickSkip), [st.taste, st.albums, st.pickSkip, now]);
  const conn = useMemo(() => (album ? connection(g, album, st.taste) : undefined), [album, st.taste]);
  const [text, setText] = useState('');
  const lesson = LESSONS.find(l => l.status === 'written' && !st.lessons[l.id]) ?? LESSONS[0];
  const ask = (q: string) => go('flow', { q });
  return <>
    <div className="kicker"><span className="mono">{dp.label}</span><span className="mono">{now.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}</span></div>
    <h1 className="title">Today</h1>
    {album && <section className="hero" aria-label="Album pick">
      <a href={'#e-' + album.id}><Sleeve id={album.id} /></a>
      <div>
        <div className="mono">One you probably have not heard · depth {album.d}, {DEPTH_NAMES[album.d]}</div>
        <h2><a href={'#e-' + album.id}>{album.name}</a></h2>
        <div className="mute"><Names ids={album.by} /> · {album.year}{album.prod.filter(p => !album.by.includes(p)).length > 0 && <> · produced by <Names ids={album.prod.filter(p => !album.by.includes(p))} /></>}</div>
        <dl className="qa"><dt>Why this album</dt><dd>{album.why}</dd><dt>Why now</dt><dd>{whyNow(album, now)}</dd></dl>
        {conn && <div className="callout"><span className="mono">A connection to something you already love</span>
          {conn.path.hops.map(h => g.sentence(h)).join('. ')}.
          <div className="row" style={{ marginTop: 10 }}><button className="btn sm pri" onClick={() => go('threads', { from: conn.from, to: conn.to })}>Trace it in Threads</button></div></div>}
        <div className="row" style={{ marginTop: 14 }}>
          <a className="btn" href={'#e-' + album.id}>Open the album</a>
          <button className="btn ghost" onClick={() => { act.album(album.id, 'listened'); say('Marked as heard. Here is another.'); }}>Heard it</button>
          <button className="btn ghost" onClick={() => update(s => ({ ...s, pickSkip: s.pickSkip + 1 }))}>Another</button>
          <CrateMenu id={album.id} /><LinksMenu id={album.id} />
        </div>
      </div>
    </section>}

    <section className="sec"><h2>Start a flow</h2>
      <form className="row" onSubmit={e => { e.preventDefault(); if (text.trim()) ask(text); }}>
        <input id="today-q" className="field" style={{ flex: '1 1 260px' }} placeholder="A record, an artist, or a situation" value={text} onChange={e => setText(e.target.value)} aria-label="Describe what you want to hear" />
        <button className="btn pri" type="submit">Build it</button></form>
      <div className="row" style={{ marginTop: 12 }}>{[EXAMPLES[0], EXAMPLES[7], EXAMPLES[11], EXAMPLES[9]].map(x => <button key={x} className="chip" onClick={() => ask(x)}>{x}</button>)}</div>
    </section>

    <div className="grid2">
      <section className="sec"><h2>Pull a thread</h2><div className="list">{THREADS.slice(0, 4).map(t => <a key={t.q} href="#threads" onClick={e => { e.preventDefault(); go('threads', { from: t.a, to: t.b }); }} style={{ display: 'block' }}>{t.q} <span className="mute">→</span></a>)}</div></section>
      <section className="sec"><h2>Read</h2>
        <a href={'#n-' + lesson.id} style={{ display: 'block' }}><div className="mono">Liner notes · {Math.max(1, Math.round(lesson.sections.flatMap(s => s.p).join(' ').split(' ').length / 220))} min</div>
          <div style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: '1.7rem', textTransform: 'uppercase', lineHeight: 1 }}>{lesson.title}</div>
          <p className="mute sm" style={{ fontFamily: 'var(--read)', fontSize: '1rem' }}>{lesson.tldr.slice(0, 180)}…</p></a></section>
    </div>
    {st.history.length > 0 && <section className="sec"><h2>Lately <a className="mono" href="#history">All history</a></h2><div className="list">{st.history.slice(0, 4).map(h => <div key={h.at} className="sm">{h.id ? <a href={'#e-' + h.id}>{h.label}</a> : h.label}</div>)}</div></section>}
  </>;
}

const LEN: Record<string, [string, number]> = { '5': ['5 tracks', 5], '10': ['10 tracks', 10], '30m': ['30 minutes', 6], '1h': ['1 hour', 13], '2h': ['2 hours', 26] };

export function FlowView() {
  const st = useStore(); const nav = useNav(); const flow = st.flow;
  const [seed, setSeed] = useState<string | undefined>(flow?.opts.seeds[0]);
  const [text, setText] = useState(''); const [obj, setObj] = useState<Objective>(flow?.opts.objective ?? 'groove');
  const [len, setLen] = useState('10'); const [depth, setDepth] = useState(flow?.opts.depth ?? st.settings.depth);
  const [variant, setVariant] = useState(0); const [open, setOpen] = useState<string | null>(null); const [next, setNext] = useState(0);
  const withTaste = (f: Flow): Flow => ({ ...f, opts: { ...f.opts, taste: st.taste } });
  const commit = (f: Flow, title?: string, read?: string[]) => { act.setFlow(strip(f), title, read); setNext(0); };

  const run = (o: Partial<FlowOpts> = {}, title?: string, read?: string[]) => {
    const opts: FlowOpts = { seeds: seed ? [seed] : [], n: LEN[len][1], objective: obj, depth, variant, taste: st.taste, ...o };
    const f = buildFlow(g, opts);
    if (!f.tracks.length) { say('Nothing in the corpus fits those limits. Try a higher depth or fewer constraints.'); return; }
    commit(f, title ?? (opts.seeds[0] ? `From ${g.name(opts.seeds[0])}` : 'Flow'), read);
    act.note('flow', `Built a ${f.tracks.length}-track flow: ${title ?? g.name(opts.seeds[0] ?? f.tracks[0].id)}`);
  };
  const runText = (q: string) => {
    const it = interpret(g, q); const d = Math.max(1, Math.min(5, Math.max(depth + it.depthDelta, it.depthMin)));
    if (it.mode === 'album') { const a = albumPick(g, st.taste, st.albums, new Date(), st.pickSkip, Math.max(3, it.depthMin)); if (a) { go('e-' + a.id); return; } }
    if (it.seeds[0]) setSeed(it.seeds[0]); if (it.opts.objective) setObj(it.opts.objective); setDepth(d);
    run({ ...it.opts, seeds: it.opts.seeds ?? [], depth: d, n: it.opts.n ?? LEN[len][1], objective: it.opts.objective ?? (it.seeds.length ? obj : 'groove') }, q, it.read);
  };
  useEffect(() => { if (nav.params.q) { setText(nav.params.q); runText(nav.params.q); } else if (nav.params.seed) { setSeed(nav.params.seed); run({ seeds: [nav.params.seed] }); } /* eslint-disable-next-line */ }, [nav.params]);

  const ids = flow?.tracks.map(t => t.id) ?? []; const dirs = seed && g.rec(seed) ? directions(seed, g) : [];
  const fams = flow ? [...new Set(flow.tracks.map(t => FAMILY_NAME[family(g.rec(t.id)!)]))] : [];
  return <>
    <div className="kicker"><span className="mono">Intelligent listening sequences</span></div>
    <h1 className="title">Flow</h1>
    <section className="sec" style={{ marginTop: 22 }}>
      <form className="row" onSubmit={e => { e.preventDefault(); if (text.trim()) runText(text); }}>
        <input id="flow-q" className="field" style={{ flex: '1 1 260px' }} placeholder="Describe it: “something groovy for cooking dinner”" value={text} onChange={e => setText(e.target.value)} aria-label="Describe the flow" />
        <button className="btn pri" type="submit">Interpret and build</button></form>
      <div className="row" style={{ margin: '14px 0 6px', alignItems: 'flex-end' }}>
        <label className="lab" htmlFor="flow-seed">Or start from<EntityPicker id="flow-seed" value={seed} onPick={id => setSeed(id)} placeholder="Search a record, artist, album or movement" /></label>
        <label className="lab" htmlFor="flow-obj">Sequencing objective<select id="flow-obj" className="field" value={obj} onChange={e => setObj(e.target.value as Objective)}>{Object.entries(OBJECTIVES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></label>
        <label className="lab" htmlFor="flow-len" style={{ flex: '0 1 150px' }}>Length<select id="flow-len" className="field" value={len} onChange={e => setLen(e.target.value)}>{Object.entries(LEN).map(([k, v]) => <option key={k} value={k}>{v[0]}</option>)}</select></label>
      </div>
      <div className="row" style={{ alignItems: 'flex-end' }}>
        <label className="lab" htmlFor="flow-depth" style={{ flex: '1 1 240px' }}><span>Discovery depth {depth} · <span className="mute">{DEPTH_NAMES[depth]}</span></span><input id="flow-depth" type="range" min={1} max={5} step={1} value={depth} onChange={e => setDepth(+e.target.value)} /></label>
        <button className="btn" onClick={() => run()} disabled={!seed && !flow}>Build flow</button>
        {flow && <button className="btn ghost" onClick={() => { const v = variant + 1; setVariant(v); run({ ...flow.opts, taste: st.taste, variant: v, depth, n: LEN[len][1] }, st.flowTitle, st.flowRead); }}>Another take</button>}
      </div>
      <p className="mute sm" style={{ margin: '8px 0 0' }}>{OBJECTIVES[obj].blurb} Depth applies to new picks, so raise it and replace a track to dig further without rebuilding.</p>
    </section>

    {flow && <section className="sec">
      <h2>{st.flowTitle ?? 'Flow'} <span className="mono">{flow.tracks.length} tracks · about {flow.stats.minutes} min est.</span></h2>
      {st.flowRead && st.flowRead.length > 0 && <p className="callout" style={{ marginTop: 0 }}><span className="mono">How this was read</span>{st.flowRead.join(' ')}</p>}
      {dirs.length > 0 && <div className="row" style={{ marginBottom: 12 }}><span className="mono">Three directions from here</span>{dirs.map(d => <button key={d.name} className="btn sm ghost" aria-pressed={flow.opts.objective === d.objective} title={d.note} onClick={() => { setObj(d.objective); run({ objective: d.objective, seeds: [seed!] }, `${d.name}: from ${g.name(seed!)}`); }}>{d.name}</button>)}</div>}
      <p className="mono" style={{ margin: '0 0 6px' }}>{fams.join(' · ')} · {flow.stats.documented} of {flow.stats.transitions} transitions rest on a documented link · mean depth {flow.stats.meanDepth}</p>
      <div>{flow.tracks.map((t, i) => { const r = g.rec(t.id)!; return <React.Fragment key={t.id}>
        {t.why && <div className="why" style={{ ['--c' as any]: `var(--c-${t.why.cls === 'producer' ? 'credit' : t.why.cls === 'sonic' ? 'inferred' : t.why.cls})` }}><span className="bar" /><div><span className="mono">Why next · </span><ClassTag cls={t.why.cls} basis={t.why.basis} /><p>{t.why.text}</p>{t.why.detail && <p className="d">{t.why.detail}</p>}</div></div>}
        <TrackRow id={t.id} n={i + 1} extra={<>
          <button className="ic" title="Replace this track, keep the rest" aria-label="Replace track" onClick={() => { const f = replaceAt(g, withTaste(flow), i, { depth }); if (f.tracks[i].id === t.id) say('No better fit at this depth.'); else { commit(f, st.flowTitle, st.flowRead); act.ev({ t: 'skip', id: t.id }, `Replaced ${r.name} in a flow`); say(`Swapped in ${g.name(f.tracks[i].id)}`); } }}>↻</button>
          <button className="ic" aria-pressed={open === t.id} title="Thirty-second liner note" aria-label="Liner note" onClick={() => setOpen(open === t.id ? null : t.id)}>¶</button></>}>
          {open === t.id && <div className="drawer">{thirtySecond(g, r)} <a className="lk" href={'#e-' + t.id}>Full notes</a></div>}
        </TrackRow></React.Fragment>; })}</div>
      <div className="bar-sticky"><button className="btn pri" style={{ width: '100%', justifyContent: 'center' }} onClick={() => { copy(cmd(st, ids[next % ids.length]), `Command ${(next % ids.length) + 1} of ${ids.length} copied. Paste it in Discord.`); setNext(n => n + 1); }}>Copy next Jockie command ({(next % ids.length) + 1}/{ids.length}): {g.name(ids[next % ids.length])}</button></div>
      <div className="row" style={{ marginTop: 12 }}>
        <button className="btn" onClick={() => copy(ids.map(id => cmd(st, id)).join('\n'), 'All commands copied, one per line')}>Copy all commands</button>
        <button className="btn ghost" onClick={() => copy(`${st.flowTitle ?? 'CRATE flow'}\n${trackList(g, ids)}`, 'Track list copied')}>Copy track list</button>
        <Pop label="+" title="Save every track to a crate">{close => <>{st.crates.map(c => <button key={c.id} onClick={() => { ids.forEach(id => act.addToCrate(c.id, id)); say(`Saved ${ids.length} tracks to ${c.name}`); close(); }}>All to {c.name}</button>)}</>}</Pop>
        <button className="btn ghost" onClick={() => commit(extend(g, withTaste(flow), 5), st.flowTitle, st.flowRead)}>Extend by 5</button>
        <button className="btn ghost" onClick={() => { ids.forEach(id => act.quiet({ t: 'complete', id })); act.note('complete', `Finished a flow: ${st.flowTitle ?? ''}`); say('Logged. These now count as known.'); }}>I played this</button>
      </div>
      <p className="mute sm" style={{ margin: '8px 0 0' }}>Discord sends a multi-line paste as one message, so Jockie reads only the first command. Use “Copy next” and paste one at a time. CRATE cannot see your queue and never claims a track was played.</p>
    </section>}
    {!flow && <section className="sec"><h2>Try one</h2><div className="list">{EXAMPLES.map(x => <button key={x} style={{ display: 'block', textAlign: 'left', width: '100%' }} onClick={() => { setText(x); runText(x); }}>{x} <span className="mute">→</span></button>)}</div></section>}
  </>;
}
