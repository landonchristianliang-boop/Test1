create table if not exists user_state (
  device_id   text        not null,
  state_key   text        not null,
  state_value jsonb       not null,
  updated_at  timestamptz not null default now(),
  primary key (device_id, state_key)
);

alter table user_state enable row level security;

-- Single-user app, no auth: open policy. Lock down later if multi-user.
create policy "open access"
  on user_state
  for all
  using (true)
  with check (true);
