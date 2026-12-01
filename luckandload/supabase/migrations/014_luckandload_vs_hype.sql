-- ================================================
-- LuckAndLoadTV – LuckAndLoad vs Hype results
-- ================================================

-- One row per round of our own "LuckAndLoad vs Hype" battle widget -- who won. Admins and mods
-- add results in the admin panel, and the stream overlay /overlay/luckandload-vs-hype shows the
-- running score. Same shape/pattern as chat_vs_results (012_chat_vs.sql).
create table if not exists public.luckandload_vs_hype_results (
  id          uuid primary key default uuid_generate_v4(),
  winner      text not null check (winner in ('luckandload', 'hype')),
  played_on   date not null default current_date,
  created_at  timestamptz not null default now(),
  created_by  uuid references public.users(id) on delete set null
);

create index if not exists lvh_results_played on public.luckandload_vs_hype_results (played_on desc, created_at desc);

alter table public.luckandload_vs_hype_results enable row level security;

drop policy if exists "lvh_results_service" on public.luckandload_vs_hype_results;
create policy "lvh_results_service" on public.luckandload_vs_hype_results using (auth.role() = 'service_role');
