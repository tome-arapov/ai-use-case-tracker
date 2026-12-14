-- Schema, triggers and Row Level Security for the AI Use-Case Tracker.
-- Run once in the Supabase SQL editor.

create table public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  department_id uuid references public.departments (id),
  role text not null default 'employee' check (role in ('employee', 'manager')),
  created_at timestamptz not null default now()
);

create table public.use_cases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title text not null check (length(trim(title)) > 0),
  problem text not null check (length(trim(problem)) > 0),
  ai_tool text not null check (ai_tool in ('ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Other')),
  department_id uuid not null references public.departments (id),
  hours_saved_per_week numeric not null check (hours_saved_per_week >= 0 and hours_saved_per_week <= 1000),
  status text not null default 'Idea' check (status in ('Idea', 'Testing', 'In use', 'Rejected')),
  manager_comment text check (length(manager_comment) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.departments (name)
values ('Sales'), ('Marketing'), ('Finance'), ('HR'), ('IT');

-- security definer: reads profiles without re-triggering the profiles policy
create function public.is_manager() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'manager');
$$;
grant execute on function public.is_manager() to authenticated;

-- Every sign-up gets a profile. The role is never read from user input.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), 'employee');
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- RLS is per row, so this trigger protects individual columns.
create function public.protect_use_case_fields() returns trigger
language plpgsql set search_path = '' as $$
begin
  -- No end user: SQL editor or seed script.
  if auth.uid() is null then
    if tg_op = 'UPDATE' then new.updated_at := now(); end if;
    return new;
  end if;

  if tg_op = 'INSERT' then
    if new.status <> 'Idea' or new.manager_comment is not null then
      raise exception 'New use cases start as Idea without a manager comment' using errcode = '42501';
    end if;
    new.created_at := now();
  else
    if new.id <> old.id or new.user_id <> old.user_id or new.created_at <> old.created_at then
      raise exception 'id, user_id and created_at cannot be changed' using errcode = '42501';
    end if;
    if not public.is_manager()
       and (new.status is distinct from old.status
            or new.manager_comment is distinct from old.manager_comment) then
      raise exception 'Only a manager can change status or manager_comment' using errcode = '42501';
    end if;
    if old.user_id <> auth.uid()
       and (new.title, new.problem, new.ai_tool, new.department_id, new.hours_saved_per_week)
           is distinct from
           (old.title, old.problem, old.ai_tool, old.department_id, old.hours_saved_per_week) then
      raise exception 'Only the author can edit a use case' using errcode = '42501';
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

create trigger protect_use_case_fields
before insert or update on public.use_cases
for each row execute function public.protect_use_case_fields();

alter table public.departments enable row level security;
alter table public.profiles enable row level security;
alter table public.use_cases enable row level security;

-- Table privileges. No insert/update on profiles, so nobody can change a role from the app.
revoke all on public.departments, public.profiles, public.use_cases from anon, authenticated;
grant select on public.departments, public.profiles to authenticated;
grant select, insert, update, delete on public.use_cases to authenticated;

create policy "logged-in users read departments" on public.departments
  for select to authenticated using (true);

create policy "read own profile, managers read all" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_manager());

create policy "read own use cases, managers read all" on public.use_cases
  for select to authenticated using (user_id = auth.uid() or public.is_manager());

create policy "create own use cases" on public.use_cases
  for insert to authenticated with check (user_id = auth.uid());

create policy "update own use cases, managers update all" on public.use_cases
  for update to authenticated
  using (user_id = auth.uid() or public.is_manager())
  with check (user_id = auth.uid() or public.is_manager());

create policy "delete own use cases" on public.use_cases
  for delete to authenticated using (user_id = auth.uid());
