-- Sample data: 3 demo authors (they cannot log in) and 12 use cases across 5 departments.
-- Run after the migration. Safe to run twice.

insert into auth.users (instance_id, id, aud, role, email, encrypted_password, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token, email_change, email_change_token_new)
values
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-000000000001', 'authenticated', 'authenticated', 'ana@sample.invalid', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Ana Petrova"}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-000000000002', 'authenticated', 'authenticated', 'marko@sample.invalid', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Marko Ilievski"}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-000000000003', 'authenticated', 'authenticated', 'elena@sample.invalid', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Elena Stojanova"}', now(), now(), '', '', '', '')
on conflict (id) do nothing;

update public.profiles set department_id = (select id from public.departments where name = 'Sales') where id = '00000000-0000-4000-a000-000000000001';
update public.profiles set department_id = (select id from public.departments where name = 'Marketing') where id = '00000000-0000-4000-a000-000000000002';
update public.profiles set department_id = (select id from public.departments where name = 'IT') where id = '00000000-0000-4000-a000-000000000003';

insert into public.use_cases (id, user_id, title, problem, ai_tool, department_id, hours_saved_per_week, status, manager_comment, created_at)
select v.id::uuid, v.user_id::uuid, v.title, v.problem, v.ai_tool, d.id, v.hours, v.status, v.comment, now() - v.age * interval '1 day'
from (values
  ('00000000-0000-4000-b000-000000000001', '00000000-0000-4000-a000-000000000001', 'Draft follow-up emails', 'Writing follow-ups after client calls takes too long', 'ChatGPT', 'Sales', 3, 'In use', 'Great, keep going', 12),
  ('00000000-0000-4000-b000-000000000002', '00000000-0000-4000-a000-000000000001', 'Summarise sales calls', 'Call notes are inconsistent', 'Claude', 'Sales', 2.5, 'In use', null, 11),
  ('00000000-0000-4000-b000-000000000003', '00000000-0000-4000-a000-000000000001', 'Lead research briefs', 'Preparing for first meetings is manual', 'Gemini', 'Sales', 2, 'Testing', null, 10),
  ('00000000-0000-4000-b000-000000000004', '00000000-0000-4000-a000-000000000002', 'Campaign copy variants', 'Need many ad variants quickly', 'ChatGPT', 'Marketing', 4, 'In use', null, 9),
  ('00000000-0000-4000-b000-000000000005', '00000000-0000-4000-a000-000000000002', 'Social media calendar', 'Planning posts takes a full morning', 'Claude', 'Marketing', 1.5, 'Idea', null, 8),
  ('00000000-0000-4000-b000-000000000006', '00000000-0000-4000-a000-000000000002', 'Image briefs for designers', 'Briefs are often unclear', 'Gemini', 'Marketing', 1, 'Rejected', 'The design team prefers their own template', 7),
  ('00000000-0000-4000-b000-000000000007', '00000000-0000-4000-a000-000000000003', 'Code review assistant', 'Reviews wait too long', 'Copilot', 'IT', 5, 'In use', null, 6),
  ('00000000-0000-4000-b000-000000000008', '00000000-0000-4000-a000-000000000003', 'Unit test generation', 'Test coverage is low', 'Claude', 'IT', 4, 'In use', 'Share this with the whole team', 5),
  ('00000000-0000-4000-b000-000000000009', '00000000-0000-4000-a000-000000000003', 'Helpdesk answer drafts', 'Same questions arrive every day', 'ChatGPT', 'IT', 3, 'Testing', null, 4),
  ('00000000-0000-4000-b000-000000000010', '00000000-0000-4000-a000-000000000003', 'Invoice data extraction', 'Typing invoice data by hand', 'Other', 'Finance', 2, 'Idea', null, 3),
  ('00000000-0000-4000-b000-000000000011', '00000000-0000-4000-a000-000000000001', 'CV screening summaries', 'Reading many applications', 'Claude', 'HR', 3, 'Testing', 'Check for bias before wider use', 2),
  ('00000000-0000-4000-b000-000000000012', '00000000-0000-4000-a000-000000000002', 'Excel formula help', 'Looking up formulas interrupts work', 'Copilot', 'Finance', 1, 'In use', null, 1)
) as v (id, user_id, title, problem, ai_tool, department, hours, status, comment, age)
join public.departments d on d.name = v.department
on conflict (id) do nothing;
