// Emits idempotent seed SQL for the curated corpus:  npm run seed:sql
import { graph, CORPUS_META } from '../src/corpus';
const q = (s: unknown) => (s === undefined || s === null ? 'null' : `'${String(s).replace(/'/g, "''")}'`);
export function seedSql(): string {
  const g = graph(); const out: string[] = [];
  out.push(`insert into source (id, name, license, notes) values ('crate-curated-0.1', ${q(CORPUS_META.name)}, 'internal', ${q(CORPUS_META.provenance)}) on conflict (id) do nothing;`);
  for (const e of g.ents.values()) {
    const { id, kind, name, roles, note, ...rest } = e as any;
    out.push(`insert into entity (id, kind, name, roles, note, year, data) values (${q(id)}, ${q(kind)}, ${q(name)}, array[${roles.map(q).join(',')}]::text[], ${q(note)}, ${rest.year ?? 'null'}, ${q(JSON.stringify(rest))}::jsonb) on conflict (id) do update set name = excluded.name, roles = excluded.roles, note = excluded.note, year = excluded.year, data = excluded.data, updated_at = now();`);
  }
  for (const r of g.recs) {
    if (r.bpm) out.push(`insert into recording_feature values (${q(r.id)}, 'bpm', ${r.bpm}, 'editorial', 'crate-curated-0.1', 0.5) on conflict do nothing;`);
    out.push(`insert into recording_feature values (${q(r.id)}, 'energy', ${r.e}, 'editorial', 'crate-curated-0.1', 0.5) on conflict do nothing;`);
    out.push(`insert into recording_feature values (${q(r.id)}, 'depth', ${r.d}, 'editorial', 'crate-curated-0.1', 0.5) on conflict do nothing;`);
  }
  for (const e of g.edges) out.push(`insert into edge (a, b, rel, class, basis, verification, confidence, weight, note, source_id) values (${q(e.a)}, ${q(e.b)}, ${q(e.rel)}, ${q(e.cls)}, ${q(e.basis)}, ${q(e.verification)}, ${e.conf}, ${e.w}, ${q(e.note)}, 'crate-curated-0.1') on conflict (a, rel, b) do update set confidence = excluded.confidence, weight = excluded.weight, note = excluded.note;`);
  return out.join('\n');
}
if (process.argv[1]?.includes('seed-sql')) console.log(seedSql());
