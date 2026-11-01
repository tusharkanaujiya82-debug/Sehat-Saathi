-- Starter schema. Do not put identifiable patient data in this hackathon prototype.
create table if not exists public.cases (
  id uuid primary key default gen_random_uuid(),
  case_code text not null,
  clinical_notes text not null,
  age integer check (age between 0 and 120),
  created_at timestamptz not null default now()
);
-- Service-role-only backend access. Never expose service-role key to browser.
alter table public.cases enable row level security;
