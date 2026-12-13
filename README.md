# CRATE

Music discovery and cultural intelligence. Spotify knows what people listen to together; CRATE is built to know why records belong together.

This repository is a working vertical slice: a curated knowledge graph, a sequence-aware flow builder, a lineage explorer, a liner-notes curriculum, an album shop, personal crates, a learning taste profile and Discord Jockie Music export. It runs with no credentials.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000  (Next.js app, includes the MusicBrainz lookup route)
npm test             # 31 tests, including real migrations in an embedded Postgres
npm run eval         # 25-scenario benchmark -> docs/EVAL_RESULTS.md
node scripts/build-artifact.mjs   # static single-page preview in dist/preview (no server)
npm run seed:sql     # supabase/seed.sql from the curated corpus
```

Deploy: `npx vercel` from this folder (a new, standalone project). Set `CRATE_CONTACT` so MusicBrainz lookups carry a proper User-Agent. Nothing here touches any other project.

## Where things are

| Path | What |
|---|---|
| `src/corpus/` | The curated corpus: entities, recordings, albums, relationships, lessons |
| `src/engine/` | Graph and path search, flow sequencer, intent parser, taste model, liner notes, shop, export |
| `src/providers/` | MusicBrainz adapter, model abstraction |
| `src/ui/` | The React app (framework-agnostic; mounted by Next and by the static preview) |
| `src/app/` | Next.js shell and API routes |
| `supabase/migrations/` | PostgreSQL schema for the graph and per-listener state, with RLS |
| `eval/`, `tests/` | Benchmark and automated tests |
| `docs/` | Research, architecture, evaluation, roadmap |
| `BUILD_LOG.md` | What was tried, what failed, what is unverified |

Read `BUILD_LOG.md` before trusting any fact in the corpus.
