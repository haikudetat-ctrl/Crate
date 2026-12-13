// Cross-checks every recording against MusicBrainz and writes data/verification.json.
// Needs network access to musicbrainz.org (about 6 minutes at one request per second).  CRATE_CONTACT=you@example.com npm run verify:corpus
import { mkdirSync, writeFileSync } from 'node:fs';
import { graph } from '../src/corpus';
import { musicbrainz } from '../src/providers/musicbrainz';
const g = graph(); const mb = musicbrainz(); const out: Record<string, unknown> = {}; let ok = 0, miss = 0, yearOff = 0;
(async () => {
  for (const r of g.recs) {
    try {
      const m = await mb.findRecording(g.name(r.by[0]), r.name.replace(/\s*\(.*?\)/g, ''));
      if (!m) { miss++; out[r.id] = { miss: true }; continue; }
      const y = m.date ? +m.date.slice(0, 4) : undefined; if (y && Math.abs(y - r.year) > 1) yearOff++;
      ok++; out[r.id] = { ...m, corpusYear: r.year, yearDelta: y ? y - r.year : null };
    } catch (e) { out[r.id] = { error: String(e) }; }
    process.stdout.write(`\r${ok + miss}/${g.recs.length}`);
  }
  mkdirSync('data', { recursive: true }); writeFileSync('data/verification.json', JSON.stringify(out, null, 1));
  console.log(`\nmatched ${ok}, unmatched ${miss}, year differs by more than one: ${yearOff}`);
})();
