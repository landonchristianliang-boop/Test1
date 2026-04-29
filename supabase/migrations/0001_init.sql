-- MLS Next Level — CF Performance System v5
-- Initial schema with row-level security.

create table if not exists wellness_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade,
  date date not null,
  sleep smallint check (sleep between 1 and 5),
  soreness smallint check (soreness between 1 and 5),
  mood smallint check (mood between 1 and 5),
  energy smallint check (energy between 1 and 5),
  stress smallint check (stress between 1 and 5),
  readiness_score smallint,
  created_at timestamptz default now(),
  unique(user_id, date)
);

create table if not exists session_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade,
  date date not null,
  session_type text check (session_type in ('field','gym','recovery','match')),
  rpe smallint check (rpe between 1 and 10),
  duration_minutes smallint,
  session_load integer,
  blocks jsonb,
  pillars jsonb,
  notes text,
  completed_blocks smallint,
  created_at timestamptz default now()
);

create table if not exists match_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade,
  date date not null,
  opponent text not null,
  competition text,
  result text check (result in ('W','D','L')),
  goals_scored smallint default 0,
  goals_assisted smallint default 0,
  minutes_played smallint default 90,
  pillars jsonb,
  moments jsonb,
  overall_rating smallint check (overall_rating between 1 and 10),
  notes text,
  created_at timestamptz default now()
);

create table if not exists video_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade,
  date date not null,
  film_type text check (film_type in ('own','elite')),
  reference_player text,
  timestamp text,
  note text not null,
  pillar_tags text[],
  flagged boolean default false,
  created_at timestamptz default now()
);

create table if not exists diagnostic_profile (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade unique,
  data jsonb not null default '{}',
  updated_at timestamptz default now()
);

-- Row Level Security
alter table wellness_entries enable row level security;
alter table session_logs enable row level security;
alter table match_reports enable row level security;
alter table video_notes enable row level security;
alter table diagnostic_profile enable row level security;

create policy "Own data only" on wellness_entries for all using (auth.uid() = user_id);
create policy "Own data only" on session_logs for all using (auth.uid() = user_id);
create policy "Own data only" on match_reports for all using (auth.uid() = user_id);
create policy "Own data only" on video_notes for all using (auth.uid() = user_id);
create policy "Own data only" on diagnostic_profile for all using (auth.uid() = user_id);
