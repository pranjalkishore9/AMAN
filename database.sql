-- Run once in a NEW Supabase project, in SQL Editor. All tables private.
create table if not exists public.wedding_blessings (
 id bigint generated always as identity primary key,
 name text not null check (char_length(name) between 1 and 80),
 message text not null check (char_length(message) between 1 and 600),
 visible boolean not null default true,
 created_at timestamptz not null default now()
);
create table if not exists public.wedding_rsvps (
 id bigint generated always as identity primary key,
 name text not null check (char_length(name) between 1 and 80),
 contact text not null check (char_length(contact) between 1 and 120),
 attending text not null check (attending in ('yes','no')),
 guests integer not null check (guests between 0 and 5),
 note text not null default '' check (char_length(note)<=600),
 created_at timestamptz not null default now()
);
create table if not exists public.wedding_submission_limits (
 client_hash text not null, entry_type text not null, created_at timestamptz not null default now()
);
create index if not exists wedding_limit_idx on public.wedding_submission_limits(client_hash,entry_type,created_at);
alter table public.wedding_blessings enable row level security;
alter table public.wedding_rsvps enable row level security;
alter table public.wedding_submission_limits enable row level security;
revoke all on public.wedding_blessings,public.wedding_rsvps,public.wedding_submission_limits from public,anon,authenticated;
grant select,insert,update,delete on public.wedding_blessings,public.wedding_rsvps,public.wedding_submission_limits to service_role;
grant usage,select on all sequences in schema public to service_role;
create or replace function public.submit_wedding_entry(entry_type text,client_hash text,payload jsonb) returns boolean
language plpgsql security invoker set search_path=public as $$
begin
 if entry_type not in ('blessing','rsvp') then raise exception 'invalid entry'; end if;
 perform pg_advisory_xact_lock(hashtextextended(client_hash || entry_type,0));
 delete from public.wedding_submission_limits l where l.created_at < now()-interval '1 day';
 if (select count(*) from public.wedding_submission_limits l where l.client_hash=$2 and l.entry_type=$1 and l.created_at>now()-interval '1 minute')>=3 then return false; end if;
 if entry_type='blessing' then
  insert into public.wedding_blessings(name,message) values(payload->>'name',payload->>'message');
 else
  insert into public.wedding_rsvps(name,contact,attending,guests,note) values(payload->>'name',payload->>'contact',payload->>'attending',(payload->>'guests')::integer,coalesce(payload->>'note',''));
 end if;
 insert into public.wedding_submission_limits(client_hash,entry_type) values($2,$1);
 return true;
end; $$;
revoke all on function public.submit_wedding_entry(text,text,jsonb) from public,anon,authenticated;
grant execute on function public.submit_wedding_entry(text,text,jsonb) to service_role;

-- V2: indexes for the public counter, guestbook and admin pages.
create index if not exists wedding_blessings_public_idx on public.wedding_blessings(created_at desc,id desc) where visible;
create index if not exists wedding_blessings_order_idx on public.wedding_blessings(created_at desc,id desc);
create index if not exists wedding_rsvps_order_idx on public.wedding_rsvps(created_at desc,id desc);
