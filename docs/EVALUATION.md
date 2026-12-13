# Evaluation

Run `npm run eval`. Numbers and every generated flow are in `EVAL_RESULTS.md`.

## What was measured

Twenty-five scenarios, each run through the intent parser and three methods on the same corpus:

| Method | Checks passed | Link strength | Documented transitions | Mean energy jump | Artist repeats |
|---|---|---|---|---|---|
| CRATE flow | 25/25 | 0.31 | 66% | 0.58 | 7% |
| Graph rank (independent) | 14/25 | 0.35 | 81% | 1.64 | 32% |
| Tag rank (independent) | 18/25 | 0.12 | 36% | 0.92 | 17% |

## Honest reading

- **The simpler graph ranker beats the sequencer on raw connectedness.** Ranking by proximity to the seed yields records that are all close to each other, so more of its transitions have a documented link. It pays for that with three times the energy jump, a third of slots repeating an artist, and no ability to honour "cross genres" or "wind down". The sequencer trades some connectedness for an arc. That is the intended trade, but it is a trade.
- **The pass rate flatters CRATE.** The baselines were not given the parsed constraints. A fairer baseline (graph rank plus the same filters) would close part of that gap. Not built.
- **The scenarios were used for tuning.** Two parser bugs were found and fixed with this benchmark (23/25 before). Treat 25/25 as "no known failures", not as a held-out score.
- **Recording accuracy is not measured**, because the corpus could not be checked against MusicBrainz from the build environment. The engine cannot invent a record, but the corpus can contain a wrong fact.
- **Latency** is a few tens of milliseconds per flow and **cost** is zero per recommendation, because no model is called.

## Against a general-purpose chatbot

Not run. It needs an API key, and using this session's own model would be a contaminated baseline since the same model wrote the corpus. The harness to add: send each scenario text to a model with no tools, resolve every returned track against MusicBrainz, then score existence, version accuracy and the same sequence metrics.

Expected result, stated as a prediction and not a finding (confidence moderate): on familiar-territory prompts a frontier model will match or beat this engine on taste and breadth, because it knows a hundred thousand times more records. CRATE's advantages are narrower and real: a stated reason for every step that can be inspected and disputed, version guidance, no invented records or credits, repeatable output, an editable listener model, and no marginal cost. Whether that is "meaningfully better than asking a chatbot for ten songs" depends on corpus size. At 310 recordings the honest answer for pure recommendation is: not yet. For lineage tracing with evidence, and for sequenced flows you can edit track by track and export, it already is a different kind of tool.

## Human rubric (not yet scored)

Score each flow 1 to 5 on: does every transition feel earned; would a knowledgeable friend have made this choice; did I learn something; was anything a cliché; did the depth setting feel like depth. Two raters, the owner and one DJ, on the 25 outputs in `EVAL_RESULTS.md`.

## Automated tests

`npm test`: corpus integrity, path search, flow invariants (determinism, no repeats, depth cap, replacement leaves neighbours alone, energy objectives move energy), intent parsing of all twelve brief prompts, taste learning (a dislike moves its genre by at most 0.02), Jockie formatting, MusicBrainz adapter against a fixture, and the Postgres migrations with the provenance constraint.
