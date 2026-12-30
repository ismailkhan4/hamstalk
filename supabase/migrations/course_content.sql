-- Course content the dashboard will manage: courses, levels, units, lessons and lesson versions.
-- Filled from content/courses/de by scripts/course-content.ts. See docs/course-content.md.
--
-- Two rules hold everywhere:
--   * An exercise has a permanent number (its key), separate from its place in the lesson. A
--     learner's saved mistakes point at '<lesson_id>:<key>', so moving or inserting exercises never
--     moves a mistake. Numbers are never reused.
--   * A released version never changes. Editing makes a new version; undoing points the lesson back
--     at an old one.
--
-- Learners can only read what is released, in open courses. Nobody writes through the API yet.
-- Creates new tables only. Depends on: onboarding_and_placement.sql (public.set_updated_at).

create table public.courses (
  -- ISO 639-1 code, e.g. 'de'.
  id text primary key check (id ~ '^[a-z]{2}$'),
  position smallint not null check (position >= 0),
  status text not null default 'hidden' check (status in ('hidden', 'open')),
  -- Language names, phrases, story world and voices: Course in content/courses/types.ts.
  settings jsonb not null check (jsonb_typeof(settings) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.course_levels (
  course_id text not null references public.courses (id),
  code text not null check (code ~ '^[A-C][12]$'),
  position smallint not null check (position >= 0),
  details jsonb not null check (jsonb_typeof(details) = 'object'),
  updated_at timestamptz not null default now(),
  primary key (course_id, code),
  -- Checked at commit, so two rows can swap places.
  unique (course_id, position) deferrable initially deferred
);

create table public.course_units (
  id text primary key check (id ~ '^[a-z0-9-]{2,32}$'),
  course_id text not null,
  level_code text not null,
  position smallint not null check (position >= 0),
  details jsonb not null check (jsonb_typeof(details) = 'object'),
  updated_at timestamptz not null default now(),
  foreign key (course_id, level_code) references public.course_levels (course_id, code),
  unique (course_id, level_code, position) deferrable initially deferred
);

create table public.course_lessons (
  id text primary key check (id ~ '^[a-z0-9-]{3,64}$'),
  unit_id text not null references public.course_units (id),
  position smallint not null check (position >= 0),
  -- What the course map shows. A lesson can be on the map before it has any content.
  details jsonb not null check (jsonb_typeof(details) = 'object'),
  -- The number the next new exercise gets. It only goes up.
  next_exercise_key smallint not null default 0 check (next_exercise_key between 0 and 1000),
  -- The version learners get. Null while the lesson is only planned.
  live_version_id uuid,
  updated_at timestamptz not null default now(),
  unique (unit_id, position) deferrable initially deferred
);

create table public.lesson_versions (
  id uuid primary key default gen_random_uuid(),
  lesson_id text not null references public.course_lessons (id),
  number integer not null check (number >= 1),
  status text not null default 'draft' check (status in ('draft', 'review', 'released')),
  -- The whole lesson, as validated by lessonSchema in features/lessons/schema.ts.
  content jsonb not null check (
    jsonb_typeof(content) = 'object'
    and content ->> 'id' = lesson_id
    and jsonb_typeof(content -> 'exercises') = 'array'
  ),
  -- The permanent number of each exercise, in the order of content.exercises.
  exercise_keys smallint[] not null,
  -- 'code': imported from the repository. 'dashboard': written in the dashboard.
  origin text not null check (origin in ('code', 'dashboard')),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  released_at timestamptz,
  unique (lesson_id, number),
  unique (lesson_id, id),
  constraint one_key_per_exercise
    check (cardinality(exercise_keys) = jsonb_array_length(content -> 'exercises')),
  constraint released_has_time check ((status = 'released') = (released_at is not null))
);

-- Both columns, so a lesson can never go live with another lesson's version.
alter table public.course_lessons
  add constraint course_lessons_live_version_fkey
  foreign key (id, live_version_id) references public.lesson_versions (lesson_id, id);

create index course_units_course_idx on public.course_units (course_id);

create function public.check_lesson_version()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_next smallint;
begin
  if tg_op = 'DELETE' then
    if old.status = 'released' then
      raise exception 'A released lesson version cannot be deleted' using errcode = '55000';
    end if;
    return old;
  end if;

  if tg_op = 'UPDATE' and old.status = 'released' then
    -- Only the author may change, when their account is deleted.
    if (to_jsonb(new) - 'created_by') is distinct from (to_jsonb(old) - 'created_by')
      or new.created_by is not null and new.created_by is distinct from old.created_by then
      raise exception 'A released lesson version cannot be changed' using errcode = '55000';
    end if;
    return new;
  end if;

  if array_position(new.exercise_keys, null) is not null
    or (select count(distinct k) from unnest(new.exercise_keys) k)
      <> cardinality(new.exercise_keys) then
    raise exception 'Every exercise needs its own number' using errcode = '23514';
  end if;
  select next_exercise_key into v_next
    from public.course_lessons where id = new.lesson_id for share;
  if exists (select 1 from unnest(new.exercise_keys) k where k < 0 or k >= v_next) then
    raise exception 'An exercise number was not issued by its lesson' using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger lesson_versions_check
  before insert or update or delete on public.lesson_versions
  for each row execute function public.check_lesson_version();

create function public.check_course_lesson()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and new.next_exercise_key < old.next_exercise_key then
    raise exception 'Exercise numbers are never reused' using errcode = '23514';
  end if;
  if new.live_version_id is not null and not exists (
    select 1 from public.lesson_versions
    where id = new.live_version_id and status = 'released'
  ) then
    raise exception 'Only a released version can go live' using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger course_lessons_check
  before insert or update on public.course_lessons
  for each row execute function public.check_course_lesson();

create trigger courses_updated_at before update on public.courses
  for each row execute function public.set_updated_at();
create trigger course_levels_updated_at before update on public.course_levels
  for each row execute function public.set_updated_at();
create trigger course_units_updated_at before update on public.course_units
  for each row execute function public.set_updated_at();
create trigger course_lessons_updated_at before update on public.course_lessons
  for each row execute function public.set_updated_at();

alter table public.courses enable row level security;
alter table public.course_levels enable row level security;
alter table public.course_units enable row level security;
alter table public.course_lessons enable row level security;
alter table public.lesson_versions enable row level security;

revoke all on public.courses, public.course_levels, public.course_units, public.course_lessons,
  public.lesson_versions from anon, authenticated;
grant select on public.courses, public.course_levels, public.course_units, public.course_lessons,
  public.lesson_versions to authenticated;

create policy "Learners read open courses"
  on public.courses for select to authenticated using (status = 'open');
-- Each of these reads its parent through the parent's own policy.
create policy "Learners read levels of open courses"
  on public.course_levels for select to authenticated
  using (exists (select 1 from public.courses c where c.id = course_id));
create policy "Learners read units of open courses"
  on public.course_units for select to authenticated
  using (exists (select 1 from public.courses c where c.id = course_id));
create policy "Learners read lessons of open courses"
  on public.course_lessons for select to authenticated
  using (exists (select 1 from public.course_units u where u.id = unit_id));
create policy "Learners read released lesson versions"
  on public.lesson_versions for select to authenticated
  using (
    status = 'released'
    and exists (select 1 from public.course_lessons l where l.id = lesson_id)
  );

-- The lessons learners get, one row each. Runs with the reader's own rights.
create view public.live_lessons with (security_invoker = true) as
select l.id as lesson_id, v.id as version_id, v.content, v.exercise_keys
from public.course_lessons l
join public.lesson_versions v on v.lesson_id = l.id and v.id = l.live_version_id;

revoke all on public.live_lessons from anon, authenticated;
grant select on public.live_lessons to authenticated;
