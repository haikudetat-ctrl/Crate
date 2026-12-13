-- CRATE knowledge graph: a relational graph in plain PostgreSQL (no graph database, no extensions required).
create table if not exists source (
  id text primary key, name text not null, license text, url text, notes text
);
create table if not exists entity (
  id text primary key,
  kind text not null check (kind in ('artist','group','person','label','studio','venue','place','movement','station','recording','album')),
  name text not null, roles text[] not null default '{}', note text,
  mbid uuid, discogs_id bigint, wikidata_id text, isrc text[],          -- external identifiers, filled by provider adapters
  year int, data jsonb not null default '{}',                           -- kind-specific attributes (genres, tags, shelves, version notes)
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists entity_kind on entity (kind);
create index if not exists entity_mbid on entity (mbid) where mbid is not null;
create table if not exists entity_alias (entity_id text references entity(id) on delete cascade, alias text not null, source_id text references source(id), primary key (entity_id, alias));

-- Measured vs supplied vs editorial values are never mixed: every feature row says where it came from.
create table if not exists recording_feature (
  entity_id text references entity(id) on delete cascade, feature text not null, value numeric not null,
  origin text not null check (origin in ('measured','provider','editorial','inferred')), source_id text references source(id), confidence real not null default 0.5,
  primary key (entity_id, feature, origin)
);

create table if not exists edge (
  id bigserial primary key,
  a text not null references entity(id) on delete cascade, b text not null references entity(id) on delete cascade,
  rel text not null, class text not null check (class in ('credit','collab','influence','sample','personnel','geo','scene','inferred')),
  basis text not null check (basis in ('documented','inferred')),
  verification text not null default 'curated-unverified' check (verification in ('curated-unverified','provider-verified','human-verified','disputed')),
  confidence real not null check (confidence between 0 and 1), weight real not null check (weight between 0 and 1),
  note text, evidence_url text, valid_from int, valid_to int,
  source_id text references source(id), created_by text not null default 'curator', created_at timestamptz not null default now(),
  unique (a, rel, b),
  -- Model-generated claims may only ever enter as inferred and unverified.
  constraint no_silent_speculation check (created_by <> 'model' or (basis = 'inferred' and verification = 'curated-unverified'))
);
create index if not exists edge_a on edge (a); create index if not exists edge_b on edge (b); create index if not exists edge_rel on edge (rel);

-- Raw provider payloads, keyed for idempotent re-ingestion.
create table if not exists provider_record (
  provider text not null, external_id text not null, entity_id text references entity(id), payload jsonb not null, fetched_at timestamptz not null default now(),
  primary key (provider, external_id)
);
create table if not exists ingest_run (id bigserial primary key, provider text not null, started_at timestamptz not null default now(), finished_at timestamptz, fetched int default 0, matched int default 0, failed int default 0, cost_usd numeric default 0, log jsonb);

create or replace view edge_undirected as
  select id, a as src, b as dst, rel, class, basis, confidence, weight, true as fwd from edge
  union all select id, b, a, rel, class, basis, confidence, weight, false from edge;

-- Bounded path search with a recursive CTE. Good for "is there a route within N hops" and for candidate generation;
-- weighted k-best routing is done in the application over an in-memory snapshot (see docs/ARCHITECTURE.md).
create or replace function crate_paths(p_from text, p_to text, p_max_hops int default 5, p_limit int default 5)
returns table (hops int, cost numeric, nodes text[], rels text[]) language sql stable as $$
  with recursive walk as (
    select e.dst as node, 1 as hops, (1.0 / greatest(0.05, e.weight * e.confidence))::numeric as cost, array[p_from, e.dst] as nodes, array[e.rel] as rels
      from edge_undirected e where e.src = p_from and e.class <> 'geo'
    union all
    select e.dst, w.hops + 1, w.cost + (1.0 / greatest(0.05, e.weight * e.confidence))::numeric, w.nodes || e.dst, w.rels || e.rel
      from walk w join edge_undirected e on e.src = w.node
      where w.hops < p_max_hops and w.node <> p_to and e.class <> 'geo' and not e.dst = any(w.nodes)
  )
  select hops, cost, nodes, rels from walk where node = p_to order by cost, hops limit p_limit;
$$;
