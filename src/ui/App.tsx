import React from 'react';
import { useNav, useStore } from './store';
import { Toast, g } from './kit';
import { FlowView, Today } from './views1';
import { Detail, Shop, Threads } from './views2';
import { Crates, History, LessonView, Notes, Settings, TasteView } from './views3';

const MAIN = [['today', 'Today'], ['flow', 'Flow'], ['shop', 'Shop'], ['threads', 'Threads'], ['notes', 'Notes']] as const;
const MORE = [['crates', 'My Crates'], ['history', 'History'], ['taste', 'Taste Profile'], ['prefs', 'Settings']] as const;

export default function App() {
  const nav = useNav(); const st = useStore();
  const cur = nav.view === 'n' ? 'notes' : nav.view;
  const link = (id: string, label: string, n?: number) => <a key={id} href={'#' + id} aria-current={cur === id ? 'page' : undefined}>{label}{n !== undefined && <span className="mono">{n}</span>}</a>;
  let view: React.ReactNode;
  switch (nav.view) {
    case 'flow': view = <FlowView />; break; case 'shop': view = <Shop />; break; case 'threads': view = <Threads />; break;
    case 'notes': view = <Notes />; break; case 'n': view = <LessonView id={nav.id!} key={nav.id} />; break; case 'e': view = <Detail id={nav.id!} key={nav.id} />; break;
    case 'crates': view = <Crates />; break; case 'history': view = <History />; break; case 'taste': view = <TasteView />; break; case 'prefs': view = <Settings />; break;
    default: view = <Today />;
  }
  return <div className="shell">
    <aside className="rail">
      <a className="word" href="#today">CRATE<small>Music discovery and cultural intelligence</small></a>
      <nav className="nav" aria-label="Main">{MAIN.map(([id, l]) => link(id, id === 'shop' ? 'Record Shop' : id === 'notes' ? 'Liner Notes' : l))}</nav>
      <nav className="nav" aria-label="Yours">{link('crates', 'My Crates', st.crates.reduce((s, c) => s + c.items.length, 0))}{link('history', 'Listening History')}{link('taste', 'Taste Profile')}{link('prefs', 'Settings')}</nav>
      <div className="demo"><b>Demonstration corpus.</b> {g.recs.length} recordings and {g.edges.length} relationships, entered by hand and not yet verified against MusicBrainz.</div>
    </aside>
    <header className="topbar"><a className="word" href="#today">CRATE</a><span className="row" style={{ gap: 6 }}>{MORE.map(([id, l]) => <a key={id} className="chip" href={'#' + id} aria-current={cur === id ? 'page' : undefined} style={cur === id ? { background: 'var(--ink)', color: 'var(--paper)' } : undefined}>{l.replace('My ', '').replace(' Profile', '')}</a>)}</span></header>
    <main className="main">{view}</main>
    <nav className="tabs" aria-label="Main">{MAIN.map(([id, l]) => link(id, l))}</nav>
    <Toast />
  </div>;
}
