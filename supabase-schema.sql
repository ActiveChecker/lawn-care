-- Lawn Care Tracker - Supabase Schema
-- Run this in your Supabase SQL editor to set up the database

-- Treatments table: logs fertilizer, pre-emergent, weed killer, etc.
create table if not exists treatments (
  id uuid default gen_random_uuid() primary key,
  type text not null check (type in ('fertilizer', 'pre-emergent', 'weed-killer', 'aeration', 'overseeding', 'other')),
  product text not null,
  date date not null,
  notes text,
  created_at timestamptz default now()
);

-- Watering logs: records of when/how long you watered
create table if not exists watering_logs (
  id uuid default gen_random_uuid() primary key,
  date date not null,
  duration_minutes integer not null,
  zones text,
  notes text,
  created_at timestamptz default now()
);

-- Watering schedule: your recurring weekly watering plan
create table if not exists watering_schedule (
  id uuid default gen_random_uuid() primary key,
  day_of_week integer not null check (day_of_week between 0 and 6), -- 0=Sun, 6=Sat
  duration_minutes integer not null default 30,
  active boolean default true,
  created_at timestamptz default now(),
  unique (day_of_week)
);

-- Enable Row Level Security (optional - useful if you add auth later)
alter table treatments enable row level security;
alter table watering_logs enable row level security;
alter table watering_schedule enable row level security;

-- Allow all operations without auth for now (single-user app)
create policy "Allow all" on treatments for all using (true) with check (true);
create policy "Allow all" on watering_logs for all using (true) with check (true);
create policy "Allow all" on watering_schedule for all using (true) with check (true);
