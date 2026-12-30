-- Checks the rules of course_content.sql after an import. Changes nothing: it rolls back.
-- Run on a test database: psql -v ON_ERROR_STOP=1 -f supabase/tests/course_content.sql
begin;

create function pg_temp.refuses(p_what text, p_sql text) returns void language plpgsql as $$
begin
  begin
    execute p_sql;
    set constraints all immediate;
  exception when others then
    raise notice 'ok: refuses to % (%)', p_what, sqlerrm;
    return;
  end;
  raise exception 'NOT REFUSED: %', p_what;
end;
$$;

create function pg_temp.expect(p_what text, p_ok boolean) returns void language plpgsql as $$
begin
  if p_ok is not true then raise exception 'FAILED: %', p_what; end if;
  raise notice 'ok: %', p_what;
end;
$$;

select pg_temp.refuses('change a released version',
  $$update public.lesson_versions set content = content || '{"title":"x"}' where lesson_id = 'a1-u1-l1'$$);
select pg_temp.refuses('delete a released version',
  $$delete from public.lesson_versions where lesson_id = 'a1-u1-l1'$$);
select pg_temp.refuses('turn a released version back into a draft',
  $$update public.lesson_versions set status = 'draft', released_at = null where lesson_id = 'a1-u1-l1'$$);
select pg_temp.refuses('use an exercise number the lesson never issued',
  $$insert into public.lesson_versions (lesson_id, number, content, exercise_keys, origin)
    select lesson_id, 90, content, (select array_agg(k + 50) from unnest(exercise_keys) k)::smallint[], 'dashboard'
    from public.lesson_versions where lesson_id = 'a1-u1-l1'$$);
select pg_temp.refuses('use an exercise number twice',
  $$insert into public.lesson_versions (lesson_id, number, content, exercise_keys, origin)
    select lesson_id, 91, content, array_fill(0::smallint, array[cardinality(exercise_keys)]), 'dashboard'
    from public.lesson_versions where lesson_id = 'a1-u1-l1'$$);
select pg_temp.refuses('leave an exercise without a number',
  $$insert into public.lesson_versions (lesson_id, number, content, exercise_keys, origin)
    select lesson_id, 92, content, exercise_keys[2:], 'dashboard'
    from public.lesson_versions where lesson_id = 'a1-u1-l1'$$);
select pg_temp.refuses('hand out used exercise numbers again',
  $$update public.course_lessons set next_exercise_key = 1 where id = 'a1-u1-l1'$$);
select pg_temp.refuses('put another lesson''s version live',
  $$update public.course_lessons set live_version_id =
      (select live_version_id from public.course_lessons where id = 'a1-u1-l2') where id = 'a1-u1-l1'$$);

-- An editor inserts an exercise first. The other exercises keep their numbers.
update public.course_lessons set next_exercise_key = next_exercise_key + 1 where id = 'a1-u1-l1';
insert into public.lesson_versions (id, lesson_id, number, content, exercise_keys, origin)
select '00000000-0000-4000-8000-000000000001', v.lesson_id, 2,
  jsonb_set(v.content, '{exercises}', jsonb_build_array(v.content #> '{exercises,1}') || (v.content -> 'exercises')),
  array_prepend((l.next_exercise_key - 1)::smallint, v.exercise_keys), 'dashboard'
from public.lesson_versions v join public.course_lessons l on l.id = v.lesson_id
where v.lesson_id = 'a1-u1-l1' and v.id = l.live_version_id;

select pg_temp.refuses('put a draft live',
  $$update public.course_lessons set live_version_id = '00000000-0000-4000-8000-000000000001' where id = 'a1-u1-l1'$$);

-- What a signed-in learner and a visitor can do.
set local role authenticated;
select pg_temp.expect('a learner reads all live lessons', (select count(*) = 20 from public.live_lessons));
select pg_temp.expect('a learner cannot see the draft',
  (select count(*) = 0 from public.lesson_versions where status <> 'released'));
select pg_temp.refuses('let a learner write', $$update public.courses set position = 5$$);
select pg_temp.refuses('let a learner add a version',
  $$insert into public.lesson_versions (lesson_id, number, content, exercise_keys, origin) values ('a1-u1-l1', 9, '{}', '{}', 'dashboard')$$);
set local role anon;
select pg_temp.refuses('let a visitor read lessons', $$select * from public.live_lessons$$);
reset role;

-- Publish it, then undo.
update public.lesson_versions set status = 'released', released_at = now()
  where id = '00000000-0000-4000-8000-000000000001';
update public.course_lessons set live_version_id = '00000000-0000-4000-8000-000000000001' where id = 'a1-u1-l1';
select pg_temp.expect('after inserting an exercise first, number 3 is still the same exercise',
  (select n.content -> 'exercises' -> (array_position(n.exercise_keys, 3::smallint) - 1) = o.content #> '{exercises,3}'
   and array_position(n.exercise_keys, 3::smallint) = 5
   from public.live_lessons n, public.lesson_versions o
   where n.lesson_id = 'a1-u1-l1' and o.lesson_id = 'a1-u1-l1' and o.number = 1));
update public.course_lessons set live_version_id =
  (select id from public.lesson_versions where lesson_id = 'a1-u1-l1' and number = 1) where id = 'a1-u1-l1';
select pg_temp.expect('undo brings version 1 back',
  (select exercise_keys[1] = 0 from public.live_lessons where lesson_id = 'a1-u1-l1'));

-- Lessons can swap places, and a hidden course disappears.
update public.course_lessons set position = 1 - position where unit_id = 'a1-u1' and position < 2;
set constraints all immediate;
select pg_temp.expect('two lessons swap places',
  (select position = 1 from public.course_lessons where id = 'a1-u1-l1'));
update public.courses set status = 'hidden' where id = 'de';
set local role authenticated;
select pg_temp.expect('a hidden course is invisible to learners',
  (select count(*) = 0 from public.live_lessons)
  and (select count(*) = 0 from public.lesson_versions)
  and (select count(*) = 0 from public.course_units));
reset role;

rollback;
