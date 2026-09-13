-- Проекты пользователя. Паттерн хранится как jsonb: это ровно тот же
-- SequencerState, что живёт в zustand-сторе, без отдельных таблиц под шаги.

create table if not exists public.projects (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  name        text not null default 'Untitled',
  bpm         integer not null default 120 check (bpm between 20 and 400),
  swing       real not null default 0 check (swing between 0 and 100),
  tracks      jsonb not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists projects_user_id_updated_at_idx
  on public.projects (user_id, updated_at desc);

-- Защита данных живёт здесь, а не в UI: даже прямой запрос с анонимным
-- ключом не достанет чужие строки.
alter table public.projects enable row level security;

drop policy if exists "projects_select_own" on public.projects;
create policy "projects_select_own" on public.projects
  for select using (auth.uid() = user_id);

drop policy if exists "projects_insert_own" on public.projects;
create policy "projects_insert_own" on public.projects
  for insert with check (auth.uid() = user_id);

drop policy if exists "projects_update_own" on public.projects;
create policy "projects_update_own" on public.projects
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "projects_delete_own" on public.projects;
create policy "projects_delete_own" on public.projects
  for delete using (auth.uid() = user_id);

-- updated_at обновляем в базе, чтобы клиент не мог его подделать.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists projects_touch_updated_at on public.projects;
create trigger projects_touch_updated_at
  before update on public.projects
  for each row execute function public.touch_updated_at();

-- Мягкий лимит на количество проектов у одного пользователя,
-- чтобы регистрация ботом не превращалась в бесплатное хранилище.
create or replace function public.enforce_project_limit()
returns trigger
language plpgsql
as $$
declare
  project_count integer;
begin
  select count(*) into project_count
  from public.projects
  where user_id = new.user_id;

  if project_count >= 100 then
    raise exception 'Project limit reached (100)';
  end if;

  return new;
end;
$$;

drop trigger if exists projects_enforce_limit on public.projects;
create trigger projects_enforce_limit
  before insert on public.projects
  for each row execute function public.enforce_project_limit();
