# Architecture

```
            providers/ (MusicBrainz, later Discogs, ListenBrainz)          model adapter (optional)
                      | candidates + provenance                                   | Intent only
                      v                                                           v
  corpus/ or Postgres --> Graph (engine/graph.ts) --> flow.ts  shop.ts  notes.ts  intent.ts <-- taste.ts
                                                          \________ ui/ (React) ________/
```

## Decisions

**Relational graph in PostgreSQL, no graph database.** Two tables carry it: `entity` and `edge`, plus `recording_feature` for values that must keep their origin. Tested in an embedded Postgres: migrations apply, the corpus seeds twice without duplicates, and `crate_paths()` (a recursive CTE with cycle prevention) returns routes. Recursive CTEs are fine for bounded reachability and candidate generation. Weighted k-best routing runs in the application over an in-memory snapshot, because Dijkstra with custom hub penalties is twenty lines of TypeScript and awkward in SQL. Revisit only if the edge count passes tens of millions or traversals need to run inside the database for access-control reasons.

**pgvector: not yet.** Nothing in the engine uses embeddings. It becomes justified for semantic search over liner notes and for audio or tag embeddings once there are measured features. Adding it now would be infrastructure without a consumer.

**Deterministic core, LLM at the edges.** Path search, sequencing, ranking, depth and exports are deterministic and reproducible. A model may translate a sentence into an `Intent` and may later write long-form prose from retrieved facts. It never supplies recordings or relationships. The schema enforces this: an edge with `created_by = 'model'` must be `inferred` and unverified (`no_silent_speculation` check constraint, covered by a test).

**One React app, two hosts.** `src/ui` has no framework imports. Next.js mounts it and adds the API routes; `scripts/build-artifact.mjs` bundles the same code into a static page. State is localStorage in demo mode; the listener tables with row level security are ready for Supabase.

## The graph

- **Edge classes** map to what Threads must distinguish: credit, direct collaboration, documented influence, sample/cover/remix, shared personnel, scene and chronology, geography, inferred similarity.
- Every edge has `basis` (documented or inferred), `verification` (curated-unverified until a provider or a human confirms it), `confidence`, `weight` (historical significance), a note and a source.
- **Step cost** = `1 / (weight x confidence)` + a hub penalty that grows with the degree of the node being entered, much larger for places, movements, labels and stations. Alternatives come from re-running the search with used edges penalised, which yields different stories rather than near-duplicates.
- **Graph proximity** for recommendation is a random walk with restart from the seed set, with transitions damped by destination degree.

## Flow

Beam search (width 6) over whole sequences. The score of adding a record depends on the previous record and the position:

`link + tempo fit + energy-curve fit + seed proximity + depth fit + taste + context tags + energy continuity + objective terms - repetition`

Objectives change the weights and add terms (reward a genre change only when a real link exists; reward forward steps in time; double the value of sample links; and so on). Hard filters: depth cap, era, excluded and disliked records, one artist at most twice. Replacement scores a candidate against both neighbours and leaves every other track alone. Each transition gets an explanation generated from the cheapest short path, or is labelled "chosen on feel" when no documented link exists.

## Depth

A tier from 1 to 5 per recording, currently editorial. Production formula, once providers are connected: percentile of ListenBrainz listen count, Discogs have/want, presence on charts and canon lists, and pressing count, combined into a score and bucketed. The depth setting is a hard cap (`depth + 1`) plus a fit term, so raising it changes what can be chosen, not how the request is worded.

## Concerns and where they live

| Concern | Location | State |
|---|---|---|
| Ingestion, rate limiting, caching | `providers/musicbrainz.ts`, `provider_record`, `ingest_run` | Adapter written, fixture-tested, not run live |
| Entity resolution | `entity_alias`, external ID columns | Schema only. Corpus IDs are hand-assigned |
| Knowledge graph | `engine/graph.ts`, `0001_knowledge_graph.sql` | Working |
| Audio features | `recording_feature` with origin | Editorial values only |
| Recommendation and sequencing | `engine/flow.ts` | Working |
| Historical research | `corpus/lessons.ts` | Nine lessons written by hand |
| Personalisation | `engine/taste.ts`, `0002_listener.sql` | Working locally |
| Playback linking | `engine/export.ts` | Working (search links and Jockie text) |
| Logging, errors | JSON lines in API routes; provider failure returns 502 and the UI degrades | Minimal |

## Agents

The brief lists seven roles. Honest assessment: today they are modules, not agents, and that is the right amount.

| Role | Today | Earns agent status when |
|---|---|---|
| Archivist | `providers/` + schema | Ingestion needs judgement: reconciling conflicting credits across MusicBrainz and Discogs |
| Historian | Hand-written lessons | Lessons are generated from retrieved, cited sources and need review loops |
| Selector, DJ | `flow.ts` (one algorithm) | Never as LLM agents. Sequencing is an optimisation problem |
| Crate Digger | Depth setting + `unfamiliar` objective | Finding candidates outside the corpus, with verification |
| Critic | `eval/run.ts` | An LLM judge is added for the subjective rubric, calibrated against human scores |
| Personal Curator | `taste.ts` | Probably never. A transparent, editable model is the feature |

## Security and operations

No secrets are required for demo mode. `.env.example` lists the optional ones; none are committed. Graph tables are read-only to clients under RLS; listener tables are owner-only. The MusicBrainz route validates and truncates inputs, throttles to one request per second per instance and caches for a day. Not done: auth, structured log drain, cost metering beyond the `ingest_run.cost_usd` column.
