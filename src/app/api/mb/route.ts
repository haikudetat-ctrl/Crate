import { NextRequest, NextResponse } from 'next/server';
import { musicbrainz } from '../../../providers/musicbrainz';

export const maxDuration = 30;
const mb = musicbrainz();

/** GET /api/mb?type=recording|release-group&artist=..&title=..  -> { match | null } */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams; const artist = q.get('artist')?.slice(0, 120), title = q.get('title')?.slice(0, 160);
  if (!artist || !title) return NextResponse.json({ error: 'artist and title are required' }, { status: 400 });
  try {
    const match = q.get('type') === 'release-group' ? await mb.findReleaseGroup(artist, title) : await mb.findRecording(artist, title);
    return NextResponse.json({ match }, { headers: { 'cache-control': 'public, s-maxage=86400, stale-while-revalidate=604800' } });
  } catch (e) {
    console.error(JSON.stringify({ level: 'error', at: 'api/mb', artist, title, message: String(e) }));
    return NextResponse.json({ error: 'provider unavailable' }, { status: 502 });
  }
}
