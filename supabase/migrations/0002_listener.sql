-- Per-listener state. Row level security: a listener only ever sees their own rows.
create table if not exists listener_affinity (user_id uuid not null, key text not null, value real not null, updated_at timestamptz not null default now(), primary key (user_id, key));
create table if not exists listener_recording (user_id uuid not null, entity_id text not null references entity(id), verdict real, known boolean not null default false, primary key (user_id, entity_id));
create table if not exists feedback_event (id bigserial primary key, user_id uuid not null, type text not null, entity_id text references entity(id), other_id text, context text, created_at timestamptz not null default now());
create table if not exists crate (id uuid primary key default gen_random_uuid(), user_id uuid not null, name text not null, created_at timestamptz not null default now());
create table if not exists crate_item (crate_id uuid references crate(id) on delete cascade, entity_id text references entity(id), added_at timestamptz not null default now(), primary key (crate_id, entity_id));
create table if not exists album_status (user_id uuid not null, entity_id text references entity(id), status text not null check (status in ('saved','listened','loved','dismissed')), primary key (user_id, entity_id));
create table if not exists flow_session (id uuid primary key default gen_random_uuid(), user_id uuid not null, title text, options jsonb not null, track_ids text[] not null, completed_at timestamptz, created_at timestamptz not null default now());

alter table listener_affinity enable row level security; alter table listener_recording enable row level security; alter table feedback_event enable row level security;
alter table crate enable row level security; alter table crate_item enable row level security; alter table album_status enable row level security; alter table flow_session enable row level security;
create policy own_affinity on listener_affinity using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_recording on listener_recording using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_feedback on feedback_event using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_crate on crate using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_crate_item on crate_item using (exists (select 1 from crate c where c.id = crate_id and c.user_id = auth.uid()));
create policy own_album on album_status using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_flow on flow_session using (user_id = auth.uid()) with check (user_id = auth.uid());
-- The graph itself is read-only to clients; writes go through the service role used by ingestion.
alter table entity enable row level security; alter table edge enable row level security;
create policy read_entity on entity for select using (true); create policy read_edge on edge for select using (true);
