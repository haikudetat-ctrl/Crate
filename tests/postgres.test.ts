import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { seedSql } from '../scripts/seed-sql';
import { graph } from '../src/corpus';

// Runs the real migrations in an embedded Postgres (PGlite), so the schema and the recursive path query are exercised, not just written.
describe('postgres schema', () => {
  it('migrates, seeds idempotently, enforces provenance rules and finds graph paths in SQL', async () => {
    const db = new PGlite();
    await db.exec(readFileSync('supabase/migrations/0001_knowledge_graph.sql', 'utf8'));
    await db.exec('create schema if not exists auth; create or replace function auth.uid() returns uuid language sql as $$ select null::uuid $$;');
    await db.exec(readFileSync('supabase/migrations/0002_listener.sql', 'utf8'));
    const sql = seedSql(); await db.exec(sql); await db.exec(sql);   // twice: ingestion must be idempotent
    const g = graph();
    expect(+(await db.query<any>('select count(*) c from entity')).rows[0].c).toBe(g.ents.size);
    expect(+(await db.query<any>('select count(*) c from edge')).rows[0].c).toBe(g.edges.length);
    const t0 = Date.now();
    const p = await db.query<any>("select * from crate_paths('gamble-huff', 'jazzy-jeff', 5, 3)");
    console.log('SQL path query ms:', Date.now() - t0, JSON.stringify(p.rows[0]?.nodes));
    expect(p.rows.length).toBeGreaterThan(0); expect(p.rows[0].nodes[0]).toBe('gamble-huff'); expect(p.rows[0].nodes.at(-1)).toBe('jazzy-jeff');
    await expect(db.exec("insert into edge (a, b, rel, class, basis, confidence, weight, created_by) values ('fela', 'chic', 'influenced_by', 'influence', 'documented', 0.9, 0.7, 'model')")).rejects.toThrow();
  });
});
