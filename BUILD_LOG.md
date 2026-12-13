# Build log

One session, 12 December 2026. Written to be read critically.

## What was attempted

1. **Research.** Checked current API terms and status for Spotify, MusicBrainz, Discogs, Last.fm, AcousticBrainz, ListenBrainz and Jockie Music by web search. Findings in `docs/RESEARCH.md`.
2. **Corpus.** Hand-curated 310 recordings, 50 albums, 372 people, groups, labels, studios, venues, places and movements, and 1,541 typed relationships across the founding interests.
3. **Engine.** Weighted path search, random walk with restart, sequence-aware beam search for flows, single-track replacement, a deterministic free-text interpreter, a taste model, fact-assembled liner notes.
4. **Product.** Eleven working screens (Today, Flow, Record Shop, Threads, Liner Notes, lesson, a shared detail page for recordings, albums, artists, producers, labels and movements, My Crates, History, Taste Profile, Settings), desktop and phone.
5. **Evaluation.** 31 automated tests and a 25-scenario benchmark against two baselines.
6. **Two iteration cycles** (below).

## What worked

- **PostgreSQL is enough.** The migrations run in an embedded Postgres in the test suite, the whole corpus seeds idempotently, and a recursive CTE finds the Gamble & Huff to Jazzy Jeff route in well under a second. No graph database needed at this scale or the next two orders of magnitude.
- **Hub penalties.** Making cities, movements and labels expensive to pass through is what turns "both from Philadelphia" into "the MFSB cellist later arranged strings for the Roots".
- **Beam search over sequences.** Flows hold an energy arc and avoid repeats, which independent ranking cannot do (32% artist repeats and energy jumps nearly three times larger for the graph-rank baseline).
- **Liner notes assembled from edges.** Every sentence of a thirty-second note is read off a stored fact, so nothing is invented at read time.
- **Copy next command.** A multi-line paste is one Discord message, so Jockie would only read the first line. Stepping through one command at a time is the usable version.

## What failed or was changed

- **Deploying to Vercel from this session.** The available deploy tool needs every file sent inline through the model, which would have meant re-emitting the whole codebase. Dropped. The same React app is bundled as a static preview instead; the Next.js build was verified locally (`next build` passes, server returns 200).
- **Reaching MusicBrainz.** The build sandbox blocks musicbrainz.org and coverartarchive.org. So the corpus could not be machine-verified, no MBIDs or ISRCs are stored, and there is no real cover art. The adapter is written and fixture-tested only.
- **First flow builder drifted.** Sum-of-links scoring let a flow escape into the densest part of the graph (a Too $hort seed ended in Masters at Work). Fixed in cycle 1 with seed-coherence weight and a thread-back-to-the-opener term.
- **Transition explanations over three hops read badly.** Now only one or two hop routes (or cheap three hop ones) count as a documented reason; otherwise the transition is labelled "chosen on feel".
- **Ordinary words matched record titles** ("Tears", "Rain", "Lady"). Titles now match only when long and multi-word, or after their artist has been matched.
- **Hash routing with paths.** The preview host only passes plain `#name` hashes, so routes are `#flow`, `#e-<id>`, `#n-<id>` and parameters travel in memory. Consequence: no shareable deep link to a specific flow yet.

## Iteration cycles

**Cycle 1 (engine and layout), after first run and screenshots.** Fixed flow drift; shortened explanation paths; disambiguated same-titled recordings in sentences ("Runaway (Nuyorican Soul) is a version of Runaway (The Salsoul Orchestra)"); fixed the phrase for covers of an artist rather than a recording; made the album pick require depth 3 and prefer a cross-genre connection; the sticky export bar covered a third of a phone screen, cut to one button.

**Cycle 2 (benchmark and phone review).** Benchmark exposed two parser bugs (an album stealing a title match from its own track; "without staying" not read as cross-genre): 23/25 to 25/25. Phone review found sleeve titles illegible over artwork and a horizontal overflow from long example chips; both fixed. Orbit view for prolific producers was all credits; now people and scenes first.

Simulated-persona review (this is the author imagining users, not user research): *a DJ* would want real BPM and key before trusting "dancefloor" mode; *a collector* would want Discogs pressing data behind "which version"; *a newcomer* would find the Threads edge metadata dense. None of that is addressed yet.

## What remains unverified

- **Every fact in the corpus.** Entered from the author model's knowledge of standard discographies. Lower-confidence edges are marked (confidence 70) but nothing has been checked against MusicBrainz, Discogs or a primary source. Expect a small number of wrong years, credits or studio attributions. Known soft spots: studio attributions outside Sigma Sound, a few producer credits on 12-inch singles, the Nuyorican Soul and Larry Gold collaboration edges.
- **BPM, energy and depth tiers** are editorial estimates. No audio was analysed. The UI labels BPM "est."
- **Lesson text** follows named reference books that were not re-read during the build. Sources are listed per lesson as the basis, not as line-level citations.
- **MusicBrainz route and adapter**: never run against the live API.
- **LLM interpretation route** (`/api/interpret`): never run. Needs a key and would cost money.
- **Fonts**: the sandbox could not load Google Fonts, so screenshots during the build used fallback faces. Layout was checked; final typography was not seen.
- **LLM baseline** for the benchmark: not run (see `docs/EVALUATION.md`).
- Reading times are computed from word count. Written lessons run two to three minutes, not the five to ten the brief asked for.

## What requires credentials or access

| Need | For |
|---|---|
| Network access to musicbrainz.org, coverartarchive.org | Corpus verification, MBIDs, cover art, incremental ingestion |
| Discogs token | Pressing and credit data, depth evidence (have/want counts) |
| Supabase project | Moving the graph and listener state off the in-repo corpus and localStorage |
| Anthropic key | Model interpretation of free text, long-form liner notes |
| ListenBrainz or Last.fm account | Listening-history import |

## What should happen next

See `docs/ROADMAP.md`. The first item is not a feature: run the verification pass over the corpus and fix what it finds.
