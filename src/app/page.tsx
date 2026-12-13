'use client';
import dynamic from 'next/dynamic';
// The app keeps its state in the browser, so it renders on the client only.
const App = dynamic(() => import('../ui/App'), { ssr: false, loading: () => <main style={{ padding: 40, fontFamily: 'system-ui' }}>Opening the crate…</main> });
export default function Page() { return <App />; }
