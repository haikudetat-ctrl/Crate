# Roadmap, limitations, costs and commercial notes

## Known limitations

1. The corpus is small (310 recordings) and unverified. This is the binding constraint on everything else.
2. No measured audio features. Tempo and energy are editorial.
3. No real artwork, MBIDs or ISRCs until the MusicBrainz pass runs.
4. State is per browser. No accounts, no sync, no shareable flow links.
5. Lessons: nine of sixteen written, two to three minutes each. No ten-minute or comprehensive versions.
6. Context learning is modelled but not fed: feedback is not tagged with a situation.
7. Head-to-head comparison picks pairs naively.
8. No listening-history import.
9. Jockie export is text only. That is a limit of the bot, not a bug.
10. Session lengths assume 4.5 minutes per track (8 for tracks tagged long); real durations are not stored.

## Prioritised next steps

| # | Step | Why first | Effort |
|---|---|---|---|
| 1 | Run `verify-corpus` against MusicBrainz from a machine that can reach it; store MBIDs; fix mismatches; flip verified edges | Trust. Also unlocks artwork | 1 to 2 days |
| 2 | Supabase project, apply migrations, seed, switch the store behind a repository interface, add auth | Sync across phone and desktop | 2 to 3 days |
| 3 | MusicBrainz relationship ingestion for the existing artists (producers, engineers, studios, members) with the reconcile step | Grows edges 10x without hand entry | 1 week |
| 4 | AcousticBrainz dump join for BPM and key by MBID | Makes dancefloor mode honest | 2 to 3 days |
| 5 | Discogs adapter: pressings for "which version", have/want for evidence-based depth | Collector credibility | 1 week |
| 6 | Run the chatbot baseline and the human rubric | Answers the acceptance question with data | 2 days |
| 7 | Finish the seven outlined lessons; add long versions generated from retrieved sources with citations and human review | Education layer | ongoing |
| 8 | ListenBrainz import; context tagging on feedback | Personalisation | 3 to 4 days |

Unrealistic to promise: full catalogue coverage. The plan is depth in the scenes the owner cares about, expanding outward along edges.

## Cost at realistic usage

Assumes one user to a few hundred. Check current price lists before committing; these are order-of-magnitude.

| Item | Personal | A few hundred users |
|---|---|---|
| Hosting (Vercel) | Free tier or existing plan | Existing Pro plan |
| Database (Supabase) | Free tier | About $25 a month |
| MusicBrainz | Free, non-commercial | Commercial plan needed once money changes hands (price by tier; ask MetaBrainz) |
| Flow, Threads, Shop | $0 per request | $0 per request |
| Model interpretation of free text (optional, small model, a few hundred tokens) | Fractions of a cent per request | Tens of dollars a month at most |
| Generated long-form lessons (optional) | Cents each, one-off | Same, cached |

The hidden cost is curation time, not compute.

## Commercial optionality

| Asset | Durable? | Note |
|---|---|---|
| Knowledge graph with provenance, significance weights and curated sample and influence edges | Yes, the main one | Open data gives identity and credits. It does not give "this mattered", "seek this pressing" or cross-scene influence with evidence. That layer is the IP |
| Sequence optimiser | Moderately | The method is reproducible; the tuned objectives and the explanations are product, not moat |
| Listener model | Low as IP, high as trust | Its value is being inspectable |
| Liner notes and curriculum | Yes if written well | Editorial voice is hard to copy |

Nearest paying users, in order of fit: DJs and radio programmers (flows with reasons and versions), venues building a musical identity (restaurants, listening bars: scheduled flows by daypart, which matches the owner's operator background), educators (lineages and lessons), then consumers by subscription. None of this should shape the build until the personal version is one the owner uses weekly.
