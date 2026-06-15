-- Run this if you already executed the earlier schema that limited canvas size
-- to 8-160. New projects now derive canvas size directly from the uploaded image.

do $$
declare
  constraint_record record;
begin
  for constraint_record in
    select conname
    from pg_constraint
    where conrelid = 'public.projects'::regclass
      and contype = 'c'
      and (
        pg_get_constraintdef(oid) like '%canvas_width%'
        or pg_get_constraintdef(oid) like '%canvas_height%'
      )
  loop
    execute format(
      'alter table public.projects drop constraint if exists %I',
      constraint_record.conname
    );
  end loop;
end $$;

alter table public.projects
  alter column canvas_width set default 0,
  alter column canvas_height set default 0;

alter table public.projects
  add constraint projects_canvas_width_nonnegative check (canvas_width >= 0),
  add constraint projects_canvas_height_nonnegative check (canvas_height >= 0);
