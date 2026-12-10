import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';

test('guests can RSVP once per submission and only the event owner can read the names', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create schema auth;
      create table auth.users (id uuid primary key);
      create function auth.uid() returns uuid language sql stable as
        $$ select nullif(current_setting('test.user_id', true), '')::uuid $$;
      grant usage on schema auth to authenticated;
      insert into auth.users values ('00000000-0000-0000-0000-000000000001'),
                                    ('00000000-0000-0000-0000-000000000002');
    `);
    const migration = new URL('../supabase/migrations/20261122000000_initial.sql', import.meta.url);
    await db.exec(await readFile(migration, 'utf8'));
    await db.exec(await readFile(new URL('../supabase/migrations/20261122000001_manage_events.sql', import.meta.url), 'utf8'));
    await db.exec(await readFile(new URL('../supabase/migrations/20261122000002_event_theme.sql', import.meta.url), 'utf8'));
    await db.exec(await readFile(new URL('../supabase/migrations/20261122000004_delete_rsvps.sql', import.meta.url), 'utf8'));

    await db.exec(`set role authenticated; set test.user_id = '00000000-0000-0000-0000-000000000001';`);
    const { rows: [event] } = await db.query("insert into public.events (title) values ('Minha festa') returning slug");

    await db.exec('set role anon');
    await assert.rejects(db.query('select * from public.events'), { code: '42501' });
    await assert.rejects(db.query('select * from public.rsvps'), { code: '42501' });
    const invitation = await db.query('select * from public.get_invitation($1)', [event.slug]);
    assert.deepEqual(invitation.rows, [{ title: 'Minha festa', event_date: null, event_time: null, location: null, cover_path: null, accent_color: null }]);

    const submit = 'select public.confirm_attendance($1, $2, $3, $4)';
    const request = '00000000-0000-0000-0000-000000000003';
    await assert.rejects(db.query(submit, [event.slug, request, '  ', ['João']]), { code: '23514' });
    await assert.rejects(db.query(submit, [event.slug, request, 'Ana', ['  ']]), { code: '23514' });
    await assert.rejects(db.query(submit, ['missing-event', request, 'Ana', []]), { code: 'P0002' });
    await db.query(submit, [event.slug, request, ' Ana ', [' João ', 'Maria']]);
    await db.query(submit, [event.slug, request, 'Ana', ['João', 'Maria']]);

    await db.exec(`set role authenticated; set test.user_id = '00000000-0000-0000-0000-000000000002';`);
    assert.deepEqual((await db.query('select * from public.rsvps')).rows, []);
    assert.deepEqual((await db.query('select * from public.events')).rows, []);
    await assert.rejects(db.query("insert into public.events (owner_id, title) values ('00000000-0000-0000-0000-000000000001', 'Festa alheia')"), { code: '42501' });

    await db.exec(`set test.user_id = '00000000-0000-0000-0000-000000000001';`);
    assert.deepEqual((await db.query('select guest_name, companions from public.rsvps')).rows,
      [{ guest_name: 'Ana', companions: ['João', 'Maria'] }]);

    // edit and delete: only the owner
    await db.exec(`set test.user_id = '00000000-0000-0000-0000-000000000002';`);
    assert.equal((await db.query("update public.events set title = 'Invadida' where slug = $1", [event.slug])).affectedRows, 0);
    assert.equal((await db.query('delete from public.events where slug = $1', [event.slug])).affectedRows, 0);

    await db.exec(`set test.user_id = '00000000-0000-0000-0000-000000000001';`);
    await assert.rejects(db.query("update public.events set owner_id = '00000000-0000-0000-0000-000000000002' where slug = $1", [event.slug]), { code: '42501' });
    assert.equal((await db.query("update public.events set title = 'Nova festa', location = 'Casa' where slug = $1", [event.slug])).affectedRows, 1);
    assert.equal((await db.query('select title from public.events')).rows[0].title, 'Nova festa');
    await db.exec(`set test.user_id = '00000000-0000-0000-0000-000000000002';`);
    assert.equal((await db.query('delete from public.rsvps')).affectedRows, 0);
    await db.exec(`set test.user_id = '00000000-0000-0000-0000-000000000001';`);
    assert.equal((await db.query('delete from public.rsvps')).affectedRows, 1);
    assert.equal((await db.query('delete from public.events where slug = $1', [event.slug])).affectedRows, 1);
    assert.deepEqual((await db.query('select * from public.rsvps')).rows, []);
  } finally {
    await db.close();
  }
});

test('event theme: only valid cover paths and colors, visible to guests through get_invitation', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon; create role authenticated; create schema auth;
      create table auth.users (id uuid primary key);
      create function auth.uid() returns uuid language sql stable as
        $$ select nullif(current_setting('test.user_id', true), '')::uuid $$;
      grant usage on schema auth to authenticated;
      insert into auth.users values ('00000000-0000-0000-0000-000000000001');
    `);
    for (const name of ['20261122000000_initial', '20261122000001_manage_events', '20261122000002_event_theme']) {
      await db.exec(await readFile(new URL(`../supabase/migrations/${name}.sql`, import.meta.url), 'utf8'));
    }
    await db.exec(`set role authenticated; set test.user_id = '00000000-0000-0000-0000-000000000001';`);
    const cover = '00000000-0000-0000-0000-000000000001/11111111-1111-1111-1111-111111111111.webp';
    const { rows: [event] } = await db.query(
      "insert into public.events (title, cover_path, accent_color) values ('Festa', $1, '#c2417f') returning slug", [cover]);
    await assert.rejects(db.query("update public.events set accent_color = 'red' where slug = $1", [event.slug]), { code: '23514' });
    await assert.rejects(db.query("update public.events set cover_path = '../outra/pasta.png' where slug = $1", [event.slug]), { code: '23514' });

    await db.exec('set role anon');
    const { rows } = await db.query('select cover_path, accent_color from public.get_invitation($1)', [event.slug]);
    assert.deepEqual(rows, [{ cover_path: cover, accent_color: '#c2417f' }]);
  } finally {
    await db.close();
  }
});

test('event viewers: read one shared event and its RSVPs, never change anything', async () => {
  const db = new PGlite();
  const owner = '00000000-0000-0000-0000-000000000001';
  const viewer = '00000000-0000-0000-0000-000000000002';
  const stranger = '00000000-0000-0000-0000-000000000003';
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create schema auth;
      create table auth.users (id uuid primary key);
      create function auth.uid() returns uuid language sql stable as
        $$ select nullif(current_setting('test.user_id', true), '')::uuid $$;
      grant usage on schema auth to authenticated;
      insert into auth.users values ('${owner}'), ('${viewer}'), ('${stranger}');
    `);
    for (const name of ['20261122000000_initial', '20261122000001_manage_events', '20261122000002_event_theme', '20261122000004_delete_rsvps', '20261209000000_event_viewers']) {
      await db.exec(await readFile(new URL(`../supabase/migrations/${name}.sql`, import.meta.url), 'utf8'));
    }

    await db.exec(`set role authenticated; set test.user_id = '${owner}';`);
    const { rows: [shared] } = await db.query("insert into public.events (title) values ('Formatura') returning slug");
    await db.query("insert into public.events (title) values ('Outra festa')");
    await db.exec('set role anon');
    await db.query('select public.confirm_attendance($1, $2, $3, $4)', [shared.slug, '00000000-0000-0000-0000-00000000000a', 'Ana', []]);

    // Granted by an administrator (SQL Editor runs as a privileged role).
    await db.exec('reset role');
    await db.query('insert into public.event_viewers (event_slug, user_id) values ($1, $2)', [shared.slug, viewer]);

    await db.exec(`set role authenticated; set test.user_id = '${viewer}';`);
    assert.deepEqual((await db.query('select title from public.events')).rows, [{ title: 'Formatura' }]);
    assert.deepEqual((await db.query('select guest_name from public.rsvps')).rows, [{ guest_name: 'Ana' }]);
    assert.equal((await db.query("update public.events set title = 'Mudou' where slug = $1", [shared.slug])).affectedRows, 0);
    assert.equal((await db.query('delete from public.events where slug = $1', [shared.slug])).affectedRows, 0);
    assert.equal((await db.query('delete from public.rsvps')).affectedRows, 0);
    await assert.rejects(db.query('insert into public.event_viewers (event_slug, user_id) values ($1, $2)', [shared.slug, stranger]), { code: '42501' });

    await db.exec(`set test.user_id = '${stranger}';`);
    assert.deepEqual((await db.query('select * from public.events')).rows, []);
    assert.deepEqual((await db.query('select * from public.rsvps')).rows, []);
    assert.deepEqual((await db.query('select * from public.event_viewers')).rows, []);

    await db.exec(`set test.user_id = '${owner}';`);
    assert.equal((await db.query('select * from public.events')).rows.length, 2);
  } finally {
    await db.close();
  }
});
