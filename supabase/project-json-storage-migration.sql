-- New storage model: keep the complete bead plan on the project row instead
-- of storing every bead as a separate project_cells row.

alter table public.projects
  add column if not exists cell_data jsonb,
  add column if not exists usage_data jsonb not null default '[]'::jsonb;
