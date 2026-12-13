# Research: competitors, data sources, API and licensing

Checked by web search on 12 December 2026. "Verified" means a first-party page was in the results; "reported" means a third-party source; "not checked" means from general knowledge only, treat as stale.

## Data source inventory

| Source | What it offers CRATE | Access and limits | Licence and commercial terms | Status |
|---|---|---|---|---|
| **MusicBrainz** | Canonical IDs (MBID), recordings vs releases vs release groups, artist credits, relationships (producer, engineer, studio, samples in some cases), ISRCs | No key. One request per second per IP. A meaningful User-Agent is mandatory. Full data dumps and a replication feed exist for volume. | Core data CC0. Supplementary data CC BY-NC-SA. Web service free for non-commercial use; commercial use is by paid plan. | Verified. https://musicbrainz.org/doc/MusicBrainz_API , https://musicbrainz.org/doc/MusicBrainz_API/Rate_Limiting |
| **Cover Art Archive** | Album artwork keyed by MBID | Image URLs by release or release group | Images belong to their rights holders; display, do not redistribute | Not checked this session |
| **Discogs** | Pressings, labels, catalogue numbers, detailed credits, marketplace have/want (a usable depth signal) | Token auth. Reported 25 requests per minute anonymous, 60 authenticated. Monthly data dumps. | API Terms of Use last updated 27 May 2025. Dumps are CC0; some API content is restricted data. Commercial use "generally permitted" with exceptions; read before monetising. | Verified terms page: https://support.discogs.com/hc/en-us/articles/360009334593 . Rate numbers reported only. |
| **ListenBrainz** | Open listening histories, popularity, similar-artist data, a recommendations API, history import | Free API; user token for personal data. Some Labs endpoints were removed after AI scraper load. | CC0 | Verified via MetaBrainz blog and docs: https://listenbrainz.readthedocs.io |
| **AcousticBrainz** | BPM, key and descriptors for about 29 million submissions, keyed by MBID | Stopped collecting in 2022. Site and API still up "for now". Full dumps downloadable. | CC0 | Verified: https://acousticbrainz.org/download . MetaBrainz itself judged the similarity results poor, so use it for BPM and key, not for recommendations. |
| **Last.fm** | Tags, listener counts, similar artists, scrobble history | API key | Non-commercial by default; commercial or research use needs prior agreement. Reported 100 MB storage cap. | Verified: https://www.last.fm/api/tos |
| **Spotify Web API** | Catalogue search, links, a user's library | Recommendations, Related Artists, Audio Features and Audio Analysis were closed to new apps on 27 November 2024. From February 2026, Development Mode needs a Premium account, allows one client ID and five users, and exposes fewer endpoints and fields. | Developer policy bars most commercial use without extended access | Verified: https://developer.spotify.com/blog/2024-11-27-changes-to-the-web-api , https://developer.spotify.com/blog/2026-02-06-update-on-developer-access-and-platform-security |
| **Wikidata** | Cross-IDs, birthplaces, influenced-by statements | SPARQL, dumps | CC0 | Not checked |
| **WhoSampled** | The best sample database | No public API found. Do not scrape. | Proprietary | Not checked beyond a search; treat sampling data as something to curate by hand and source from MusicBrainz relationships |
| **Rate Your Music** | Ratings, genre taxonomy | No working API; scraping prohibited | Proprietary | Reported (Wikipedia list of music databases) |
| Internet Archive, Library of Congress | Public-domain audio, radio archives, oral histories | Open APIs | Varies by item | Not checked |

**Consequences for the design.** (1) Do not build on Spotify for intelligence: the features a discovery engine would want are gone for new apps. Use it for links only. (2) MusicBrainz is the spine. Because CRATE may become commercial, budget for a MetaBrainz commercial plan or run from the CC0 dumps. (3) Measured audio features are only legitimately available from the AcousticBrainz archive, or by analysing audio the listener owns. (4) Sampling data has to be curated: this is where a hand-built graph is a real asset rather than a stopgap.

## Jockie Music

Default prefix is `m!`. `m!play <link or search term>` plays or queues a track, with `m!p` as an alias; the bot joins the caller's voice channel automatically. Servers and users can change the prefix. With a search term Jockie takes the top result, so CRATE appends a version hint ("Tom Moulton mix") when one matters. There is no API for an outside app to queue tracks, so CRATE exports text and never reports playback. Sources: https://www.jockiemusic.com/faq , public command lists.

## Competitive read

Only Spotify's and the MetaBrainz family's current status were checked this session. The rest is from general knowledge and should be re-checked before any of it is quoted.

| Product | Strength | Gap CRATE can fill |
|---|---|---|
| Spotify, Apple Music | Catalogue, playback, behavioural recommendations at scale | Recommends what similar listeners played, with no reasons, no credits-first navigation, and a pull back toward the familiar |
| Discogs | Pressing-level truth, credits | A database, not a guide. No sequencing, no narrative |
| MusicBrainz | Open, precise identity and relationships | Not a consumer product |
| WhoSampled | Sample lineage | One relationship type; no listening arc |
| Rate Your Music, AllMusic | Canon, genre taxonomy, reviews | Lists and scores rather than paths; canon-heavy |
| Last.fm, ListenBrainz | Personal history, similar artists | Co-listening similarity again |
| Every Noise at Once, Music-Map | Beautiful maps of similarity | Similarity without explanation; Every Noise depended on Spotify data |
| Radiooooo | Decade and country browsing | Geography and era only |
| NTS, Resident Advisor, Bandcamp Daily | Human curation with a point of view | Not personal, not queryable |

**Where CRATE can be substantially better:** every recommendation carries a stated, inspectable reason; people behind the record are first-class; the specific version is named; sequences are built as sequences; and the graph distinguishes documented history from inference. **Where it cannot compete:** catalogue breadth and playback. It should stay a layer on top of other people's catalogues.
