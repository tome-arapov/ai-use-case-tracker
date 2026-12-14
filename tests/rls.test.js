// Runs the real migration and seed in an in-memory Postgres with a minimal stand-in for Supabase Auth.
import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'

const db = new PGlite()
const ANA = '11111111-1111-4111-8111-111111111111'
const BEN = '22222222-2222-4222-8222-222222222222'
const BOSS = '33333333-3333-4333-8333-333333333333'
let dept, anaCase, benCase

async function as(uid, sql, params) {
  await db.exec(`set role ${uid ? 'authenticated' : 'anon'}; set request.jwt.claim.sub = '${uid ?? ''}';`)
  try {
    return await db.query(sql, params)
  } finally {
    await db.exec("reset role; set request.jwt.claim.sub = '';")
  }
}

const create = (uid, extra = {}) => {
  const row = { user_id: uid, title: 't', problem: 'p', ai_tool: 'Claude', department_id: dept, hours_saved_per_week: 1, ...extra }
  const keys = Object.keys(row)
  return as(uid, `insert into use_cases (${keys}) values (${keys.map((_, i) => `$${i + 1}`)}) returning *`, Object.values(row))
}

before(async () => {
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key, instance_id uuid, aud text, role text, email text,
      encrypted_password text, raw_app_meta_data jsonb, raw_user_meta_data jsonb, created_at timestamptz,
      updated_at timestamptz, confirmation_token text, recovery_token text, email_change text, email_change_token_new text);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated;
  `)
  for (const f of readdirSync('supabase/migrations').sort()) await db.exec(readFileSync(`supabase/migrations/${f}`, 'utf8'))
  for (const [id, name] of [[ANA, 'Ana'], [BEN, 'Ben'], [BOSS, 'Boss']]) {
    await db.query('insert into auth.users (id, raw_user_meta_data) values ($1, $2)', [id, { full_name: name, role: 'manager' }])
  }
  await db.query("update profiles set role = 'manager' where id = $1", [BOSS]) // "by hand in the dashboard"
  dept = (await db.query('select id from departments limit 1')).rows[0].id
  anaCase = (await create(ANA)).rows[0]
  benCase = (await create(BEN)).rows[0]
})

test('RLS is enabled on every table', async () => {
  const { rows } = await db.query("select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity")
  assert.deepEqual(rows, [])
})

test('sign-up always creates an employee, even if a role is sent', async () => {
  const { rows } = await db.query('select role, full_name from profiles where id = $1', [ANA])
  assert.deepEqual(rows[0], { role: 'employee', full_name: 'Ana' })
})

test('new use case starts as Idea', () => assert.equal(anaCase.status, 'Idea'))

test('employee sees only own use cases and profile', async () => {
  assert.deepEqual((await as(ANA, 'select id from use_cases')).rows, [{ id: anaCase.id }])
  assert.equal((await as(ANA, 'select id from profiles')).rows.length, 1)
})

test('employee cannot update or delete another employee row', async () => {
  assert.equal((await as(ANA, "update use_cases set title = 'x' where id = $1 returning id", [benCase.id])).rows.length, 0)
  assert.equal((await as(ANA, 'delete from use_cases where id = $1 returning id', [benCase.id])).rows.length, 0)
})

test('employee cannot set status or comment, on create or update', async () => {
  await assert.rejects(create(ANA, { status: 'In use' }), /start as Idea/)
  await assert.rejects(create(ANA, { manager_comment: 'ok' }), /start as Idea/)
  await assert.rejects(as(ANA, "update use_cases set status = 'In use' where id = $1", [anaCase.id]), /Only a manager/)
  await assert.rejects(as(ANA, "update use_cases set manager_comment = 'me' where id = $1", [anaCase.id]), /Only a manager/)
})

test('employee cannot create for someone else or reassign a row', async () => {
  await assert.rejects(create(ANA, { user_id: BEN }), /row-level security/)
  await assert.rejects(as(ANA, 'update use_cases set user_id = $1 where id = $2', [BEN, anaCase.id]), /cannot be changed/)
})

test('nobody can change a role from the app', async () => {
  for (const id of [ANA, BOSS]) await assert.rejects(as(id, "update profiles set role = 'manager' where id = $1", [id]), /permission denied/)
  await assert.rejects(as(ANA, "insert into profiles (id, role) values (gen_random_uuid(), 'manager')"), /permission denied/)
})

test('employee can edit own row and updated_at moves', async () => {
  const { rows } = await as(ANA, "update use_cases set title = 'new' where id = $1 returning *", [anaCase.id])
  assert.equal(rows[0].title, 'new')
  assert.ok(rows[0].updated_at > anaCase.updated_at)
})

test('manager reads all, sets status and comment, but cannot edit content', async () => {
  assert.equal((await as(BOSS, 'select id from use_cases')).rows.length, 2)
  assert.equal((await as(BOSS, 'select id from profiles')).rows.length, 3)
  const { rows } = await as(BOSS, "update use_cases set status = 'Testing', manager_comment = 'nice' where id = $1 returning status", [anaCase.id])
  assert.equal(rows[0].status, 'Testing')
  await assert.rejects(as(BOSS, "update use_cases set title = 'x' where id = $1", [anaCase.id]), /Only the author/)
  const own = await as(ANA, 'select status, manager_comment from use_cases where id = $1', [anaCase.id])
  assert.deepEqual(own.rows[0], { status: 'Testing', manager_comment: 'nice' })
})

test('departments need a login; anonymous users get nothing', async () => {
  assert.equal((await as(ANA, 'select * from departments')).rows.length, 5)
  for (const t of ['departments', 'profiles', 'use_cases']) await assert.rejects(as(null, `select * from ${t}`), /permission denied/)
})

test('bad input is rejected', async () => {
  for (const bad of [{ title: ' ' }, { problem: '' }, { ai_tool: 'Bard' }, { hours_saved_per_week: -1 }, { hours_saved_per_week: 'NaN' }]) {
    await assert.rejects(create(ANA, bad), /check constraint/)
  }
})

test('employee can delete own row', async () => {
  assert.equal((await as(ANA, 'delete from use_cases where id = $1 returning id', [anaCase.id])).rows.length, 1)
})

test('seed loads at least 10 use cases over 3 departments and is repeatable', async () => {
  const seed = readFileSync('supabase/seed.sql', 'utf8')
  await db.exec(seed)
  await db.exec(seed)
  const { rows } = await db.query("select count(*)::int n, count(distinct department_id)::int d from use_cases where id::text like '00000000-%'")
  assert.equal(rows[0].n, 12)
  assert.ok(rows[0].d >= 3)
})
