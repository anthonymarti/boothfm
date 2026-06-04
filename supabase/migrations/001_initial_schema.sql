-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Users (extends auth.users)
create table public.users (
  id uuid references auth.users(id) on delete cascade primary key,
  username text not null unique,
  avatar_id text not null default 'default',
  level integer not null default 1,
  points integer not null default 0,
  created_at timestamptz not null default now()
);

-- Rooms
create table public.rooms (
  id uuid primary key default uuid_generate_v4(),
  slug text not null unique,
  name text not null,
  description text,
  owner_id uuid not null references public.users(id) on delete cascade,
  welcome_message text,
  max_djs integer not null default 5,
  is_private boolean not null default false,
  created_at timestamptz not null default now()
);

-- Room members (current session roles)
create table public.room_members (
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  role text not null check (role in ('host', 'co-host', 'bouncer', 'dj', 'audience')),
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

-- Play history
create table public.queue_entries (
  id uuid primary key default uuid_generate_v4(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete set null,
  video_id text not null,
  title text not null,
  duration integer not null,
  woots integer not null default 0,
  mehs integer not null default 0,
  grabs integer not null default 0,
  played_at timestamptz not null default now()
);

-- Chat messages
create table public.chat_messages (
  id uuid primary key default uuid_generate_v4(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  content text not null,
  type text not null default 'chat' check (type in ('chat', 'emote', 'system')),
  sent_at timestamptz not null default now()
);

-- Bans
create table public.bans (
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  banned_by uuid not null references public.users(id) on delete cascade,
  reason text,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

-- Indexes
create index on public.rooms (slug);
create index on public.rooms (is_private, created_at desc);
create index on public.queue_entries (room_id, played_at desc);
create index on public.chat_messages (room_id, sent_at desc);
create index on public.bans (room_id, user_id);

-- Row Level Security
alter table public.users enable row level security;
alter table public.rooms enable row level security;
alter table public.room_members enable row level security;
alter table public.queue_entries enable row level security;
alter table public.chat_messages enable row level security;
alter table public.bans enable row level security;

-- RLS Policies

-- Users: anyone can read, only own row can update
create policy "users_select" on public.users for select using (true);
create policy "users_insert" on public.users for insert with check (auth.uid() = id);
create policy "users_update" on public.users for update using (auth.uid() = id);

-- Rooms: public rooms anyone can read; private only members
create policy "rooms_select_public" on public.rooms for select using (
  is_private = false or
  exists (select 1 from public.room_members where room_id = id and user_id = auth.uid())
);
create policy "rooms_insert" on public.rooms for insert with check (auth.uid() = owner_id);
create policy "rooms_update" on public.rooms for update using (auth.uid() = owner_id);
create policy "rooms_delete" on public.rooms for delete using (auth.uid() = owner_id);

-- Room members: authenticated users can read; insert own row; host can manage
create policy "room_members_select" on public.room_members for select using (auth.uid() is not null);
create policy "room_members_insert" on public.room_members for insert with check (auth.uid() = user_id);
create policy "room_members_delete" on public.room_members for delete using (auth.uid() = user_id);

-- Queue entries: anyone can read
create policy "queue_entries_select" on public.queue_entries for select using (true);
create policy "queue_entries_insert" on public.queue_entries for insert with check (auth.uid() is not null);

-- Chat messages: authenticated users
create policy "chat_messages_select" on public.chat_messages for select using (auth.uid() is not null);
create policy "chat_messages_insert" on public.chat_messages for insert with check (auth.uid() = user_id);

-- Bans: room members can read
create policy "bans_select" on public.bans for select using (auth.uid() is not null);

-- Auto-create user profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (id, username, avatar_id)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    'default'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
