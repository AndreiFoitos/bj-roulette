create extension if not exists "uuid-ossp";

-- PROFILES
create table public.profiles (
  id            uuid references auth.users(id) on delete cascade primary key,
  username      text unique not null,
  avatar_url    text,
  role          text not null default 'user' check (role in ('user', 'admin')),
  balance       bigint not null default 1000,
  total_wagered bigint not null default 0,
  total_won     bigint not null default 0,
  games_played  int not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view all profiles"
  on public.profiles for select using (true);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- GAME SESSIONS
create table public.game_sessions (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid references public.profiles(id) on delete cascade not null,
  game_type       text not null check (game_type in ('blackjack', 'roulette')),
  status          text not null default 'active' check (status in ('active', 'completed', 'abandoned')),
  initial_balance bigint not null,
  final_balance   bigint,
  net_result      bigint,
  state           jsonb,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

alter table public.game_sessions enable row level security;

create policy "Users can manage own sessions"
  on public.game_sessions for all using (auth.uid() = user_id);

create policy "Admins can view all sessions"
  on public.game_sessions for select using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- GAME ROUNDS
create table public.game_rounds (
  id          uuid primary key default uuid_generate_v4(),
  session_id  uuid references public.game_sessions(id) on delete cascade not null,
  user_id     uuid references public.profiles(id) on delete cascade not null,
  game_type   text not null,
  bet_amount  bigint not null,
  payout      bigint not null default 0,
  net_result  bigint not null,
  outcome     text not null,
  details     jsonb,
  created_at  timestamptz not null default now()
);

alter table public.game_rounds enable row level security;

create policy "Users can view own rounds"
  on public.game_rounds for select using (auth.uid() = user_id);

create policy "Users can insert own rounds"
  on public.game_rounds for insert with check (auth.uid() = user_id);

create policy "Admins can view all rounds"
  on public.game_rounds for select using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- LEADERBOARD VIEW
create or replace view public.leaderboard as
select
  p.id, p.username, p.avatar_url, p.balance,
  p.total_won, p.total_wagered, p.games_played,
  case when p.total_wagered > 0
    then round((p.total_won::numeric / p.total_wagered::numeric) * 100, 2)
    else 0
  end as win_rate,
  rank() over (order by p.balance desc) as balance_rank,
  rank() over (order by p.total_won desc) as winnings_rank
from public.profiles p
where p.role = 'user'
order by p.balance desc;

-- SETTLE ROUND FUNCTION
create or replace function public.settle_round(
  p_user_id    uuid,
  p_session_id uuid,
  p_game_type  text,
  p_bet        bigint,
  p_payout     bigint,
  p_outcome    text,
  p_details    jsonb default '{}'::jsonb
)
returns table(new_balance bigint) language plpgsql security definer as $$
declare
  v_net bigint := p_payout - p_bet;
begin
  update public.profiles set
    balance        = balance + v_net,
    total_wagered  = total_wagered + p_bet,
    total_won      = total_won + p_payout,
    games_played   = games_played + 1,
    updated_at     = now()
  where id = p_user_id;

  insert into public.game_rounds (session_id, user_id, game_type, bet_amount, payout, net_result, outcome, details)
  values (p_session_id, p_user_id, p_game_type, p_bet, p_payout, v_net, p_outcome, p_details);

  return query select balance from public.profiles where id = p_user_id;
end;
$$;

-- INDEXES
create index idx_game_rounds_user_id    on public.game_rounds(user_id);
create index idx_game_rounds_session_id on public.game_rounds(session_id);
create index idx_game_rounds_created_at on public.game_rounds(created_at desc);
create index idx_game_sessions_user_id  on public.game_sessions(user_id);
create index idx_profiles_balance       on public.profiles(balance desc);