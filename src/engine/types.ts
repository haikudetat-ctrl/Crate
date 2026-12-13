export type Kind = 'artist' | 'group' | 'person' | 'label' | 'studio' | 'venue' | 'place' | 'movement' | 'station' | 'recording' | 'album';

export interface Ent {
  id: string; kind: Kind; name: string; roles: string[]; note?: string;
}
export interface Rec extends Ent {
  kind: 'recording'; by: string[]; year: number; g: string[]; tags: string[];
  bpm?: number;          // editorial estimate, never measured
  e: number;             // energy 1-10, editorial
  d: number;             // discovery depth tier 1-5, editorial
  label?: string; prod: string[]; studio?: string;
  hint?: string;         // search hint for the preferred version
  ver?: string;          // guidance on which version to seek out
}
export interface Album extends Ent {
  kind: 'album'; by: string[]; year: number; shelves: string[]; d: number; tracks: string[];
  why: string; special: string; listen: string; ver?: string; label?: string; prod: string[]; studio?: string;
}

/** How a relationship should be read by a human. Mirrors the distinctions THREADS has to show. */
export type EdgeClass = 'credit' | 'collab' | 'influence' | 'sample' | 'personnel' | 'geo' | 'scene' | 'inferred';
export interface Edge {
  a: string; b: string; rel: string; cls: EdgeClass;
  basis: 'documented' | 'inferred';     // documented history vs. our own inference
  verification: 'curated-unverified' | 'provider-verified';
  conf: number;                         // 0-1 confidence the claim is right
  w: number;                            // 0-1 historical significance / strength
  note?: string; src: string;
}

export const FAMILY: Record<string, string> = {
  'philly-soul': 'soul', soul: 'soul', funk: 'soul', 'jazz-funk': 'soul', boogie: 'soul', disco: 'soul',
  house: 'dance', garage: 'dance', techno: 'dance', 'french-house': 'dance', electro: 'dance', electronic: 'dance',
  'hip-hop': 'hiphop', hyphy: 'hiphop', 'southern-rap': 'hiphop', 'boom-bap': 'hiphop',
  rock: 'rock', 'alt-rock': 'rock', psych: 'rock', 'funk-rock': 'rock', 'post-punk': 'rock',
  afrobeat: 'global', 'afro-funk': 'global', highlife: 'global', salsa: 'global', latin: 'global', reggaeton: 'global',
  merengue: 'global', reggae: 'global', dub: 'global', dancehall: 'global', brazil: 'global',
};
export const FAMILY_NAME: Record<string, string> = { soul: 'Soul, funk & disco', dance: 'House & electronic', hiphop: 'Hip-hop', rock: 'Rock & alternative', global: 'Global' };
export const family = (r: Rec) => FAMILY[r.g[0]] ?? 'soul';

export const DEPTH_NAMES = ['', 'Familiar Territory', 'Beyond the Hits', 'Record Collector', 'Deep Crates', 'Archaeology'];

/** rel -> [forward phrase, reverse phrase, class, default significance] */
export const RELS: Record<string, [string, string, EdgeClass, number]> = {
  by: ['is by', 'recorded', 'credit', 1],
  produced_by: ['was produced by', 'produced', 'credit', 0.85],
  written_by: ['was co-written by', 'co-wrote', 'credit', 0.8],
  recorded_at: ['was recorded at', 'hosted the session for', 'credit', 0.55],
  released_by: ['was released on', 'released', 'credit', 0.45],
  on_album: ['appears on', 'includes', 'credit', 0.7],
  engineered: ['engineered', 'was engineered by', 'credit', 0.6],
  remixed: ['remixed', 'was remixed by', 'sample', 0.8],
  samples: ['samples', 'was sampled by', 'sample', 0.9],
  interpolates: ['replays part of', 'was replayed by', 'sample', 0.9],
  covers: ['is a version of', 'was covered as', 'sample', 0.8],
  performed_on: ['played on', 'features', 'personnel', 0.8],
  member_of: ['was a member of', 'included', 'personnel', 0.8],
  founded: ['founded', 'was founded by', 'collab', 0.75],
  collab: ['worked with', 'worked with', 'collab', 0.7],
  family_of: ['is family to', 'is family to', 'collab', 0.6],
  resident_at: ['held the residency at', 'was the home of', 'scene', 0.75],
  worked_at: ['worked at', 'employed', 'scene', 0.5],
  discovered_at: ['was discovered at', 'was where they found', 'scene', 0.5],
  anthem_at: ['was an anthem at', 'made an anthem of', 'scene', 0.6],
  championed_by: ['was championed by', 'championed', 'scene', 0.65],
  namesake: ['gave its name to', 'is named after a record by', 'collab', 0.55],
  influenced_by: ['drew on', 'influenced', 'influence', 0.7],
  part_of: ['belongs to', 'includes', 'scene', 0.4],
  from: ['is rooted in', 'is home to', 'geo', 0.22],
  similar: ['sounds adjacent to', 'sounds adjacent to', 'inferred', 0.3],
};

export const CLASS_LABEL: Record<EdgeClass, string> = {
  credit: 'Credit', collab: 'Direct collaboration', influence: 'Documented influence', sample: 'Sample, cover or remix',
  personnel: 'Shared personnel', geo: 'Geography', scene: 'Scene and chronology', inferred: 'Inferred similarity',
};
