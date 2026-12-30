-- Who may open the dashboard, and what they can read there: every course, also hidden ones, and
-- every version of a lesson, also drafts. Learners' own rules stay as they are.
-- Nobody writes through the API yet: that comes with two-step sign-in.
-- Members are added by hand in Supabase's SQL editor; the app can't do it.
-- Depends on: course_content.sql.

create table public.dashboard_members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'editor' check (role in ('owner', 'editor')),
  added_at timestamptz not null default now()
);

alter table public.dashboard_members enable row level security;
revoke all on public.dashboard_members from anon, authenticated;
grant select on public.dashboard_members to authenticated;
create policy "Members see their own membership"
  on public.dashboard_members for select to authenticated
  using ((select auth.uid()) = user_id);

-- Definer rights, so the policies below don't depend on what the reader may see.
create function public.is_dashboard_member()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.dashboard_members where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_dashboard_member() from public, anon, authenticated;
grant execute on function public.is_dashboard_member() to authenticated;

create policy "Dashboard members read every course"
  on public.courses for select to authenticated
  using ((select public.is_dashboard_member()));
create policy "Dashboard members read every level"
  on public.course_levels for select to authenticated
  using ((select public.is_dashboard_member()));
create policy "Dashboard members read every unit"
  on public.course_units for select to authenticated
  using ((select public.is_dashboard_member()));
create policy "Dashboard members read every lesson"
  on public.course_lessons for select to authenticated
  using ((select public.is_dashboard_member()));
create policy "Dashboard members read every lesson version"
  on public.lesson_versions for select to authenticated
  using ((select public.is_dashboard_member()));
