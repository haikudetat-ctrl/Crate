/** Provider adapters turn an outside catalogue into candidate facts. They never write to the graph directly:
 *  the Archivist step reconciles candidates against existing entities and records provenance per fact. */
export interface ProviderMatch { provider: string; mbid?: string; title: string; artist: string; score: number; date?: string; releaseGroup?: string; cover?: string; isrcs?: string[]; url?: string }
export interface MetadataProvider {
  name: string; license: string; rateLimit: string;
  findRecording(artist: string, title: string): Promise<ProviderMatch | null>;
  findReleaseGroup(artist: string, title: string): Promise<ProviderMatch | null>;
}
export interface Intent { [k: string]: unknown }
export interface ModelAdapter { name: string; interpret(text: string, schema: object): Promise<Intent | null> }
