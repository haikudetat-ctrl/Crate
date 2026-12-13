import type { Metadata, Viewport } from 'next';
import '../ui/styles.css';

export const metadata: Metadata = { title: 'CRATE', description: 'Music discovery and cultural intelligence: flows, lineages and liner notes built on a knowledge graph.' };
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };
const FONTS = 'https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@700;800;900&family=Hanken+Grotesk:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400&display=swap';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><head><link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" /><link rel="stylesheet" href={FONTS} /></head><body>{children}</body></html>;
}
