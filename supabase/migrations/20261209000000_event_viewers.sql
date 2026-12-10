begin;

-- Read-only access to one event for someone who is not its owner (for example, the person
-- being celebrated). Rows are added by an administrator in the SQL Editor; the panel never
-- writes here, and edit/delete policies stay owner-only.
create table public.event_viewers (
  event_slug text not null references public.events (slug) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  primary key (event_slug, user_id)
);

create index event_viewers_user_idx on public.event_viewers (user_id);

alter table public.event_viewers enable row level security;

revoke all on public.event_viewers from public, anon, authenticated;
grant select on public.event_viewers to authenticated;

create policy "Viewers read their own access" on public.event_viewers
  for select to authenticated using (user_id = (select auth.uid()));

create policy "Viewers read events shared with them" on public.events
  for select to authenticated using (
    exists (select 1 from public.event_viewers v where v.event_slug = events.slug and v.user_id = (select auth.uid()))
  );

create policy "Viewers read responses to events shared with them" on public.rsvps
  for select to authenticated using (
    exists (select 1 from public.event_viewers v where v.event_slug = rsvps.event_slug and v.user_id = (select auth.uid()))
  );

commit;
