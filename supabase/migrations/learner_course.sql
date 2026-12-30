-- Which language and story a learner follows, and their starting level in each language.
-- Everyone who is already here keeps German in the software office. Safe to run while people learn.
-- Depends on: onboarding_and_placement.sql.

alter table public.learner_preferences
  add column course_id text not null default 'de' check (course_id ~ '^[a-z]{2}$'),
  add column story_id text not null default 'office' check (story_id ~ '^[a-z0-9-]{1,32}$');

comment on column public.learner_preferences.course_id is
  'The language being learned now. The app falls back to German when a course is not offered.';

alter table public.learner_preferences drop constraint learner_preferences_onboarding_step_check;
alter table public.learner_preferences add constraint learner_preferences_onboarding_step_check
  check (onboarding_step in ('welcome', 'course', 'goal', 'level', 'context', 'daily', 'plan'));

-- The starting level in every language the learner has left, so coming back doesn't lose it.
-- learner_preferences.start_level is always the level in the current language.
create table public.learner_courses (
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id text not null check (course_id ~ '^[a-z]{2}$'),
  start_level text not null check (start_level in ('beginner', 'a1', 'a2', 'b1', 'b2')),
  updated_at timestamptz not null default now(),
  primary key (user_id, course_id)
);

alter table public.learner_courses enable row level security;
revoke all on public.learner_courses from anon, authenticated;
grant select on public.learner_courses to authenticated;
create policy "Learners read their own courses"
  on public.learner_courses for select to authenticated
  using ((select auth.uid()) = user_id);

-- Runs on every change of language, wherever it comes from. Definer rights, because learners can
-- only read learner_courses; it only ever writes the row of the learner being changed.
create function public.switch_learner_course()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.start_level is not null then
    insert into public.learner_courses (user_id, course_id, start_level)
    values (old.user_id, old.course_id, old.start_level)
    on conflict (user_id, course_id)
      do update set start_level = excluded.start_level, updated_at = now();
  end if;
  -- A level sent along with the change is the learner's answer for the new language.
  if new.start_level is null or new.start_level is not distinct from old.start_level then
    select start_level into new.start_level
      from public.learner_courses
      where user_id = new.user_id and course_id = new.course_id;
    -- Someone past onboarding always has a level; during onboarding the next step asks for it.
    if new.start_level is null and new.onboarded_at is not null then
      new.start_level := 'beginner';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public.switch_learner_course() from public, anon, authenticated;

create trigger learner_preferences_switch_course
  before update of course_id on public.learner_preferences
  for each row when (old.course_id is distinct from new.course_id)
  execute function public.switch_learner_course();
