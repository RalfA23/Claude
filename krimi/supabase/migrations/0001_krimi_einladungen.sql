-- Einladungen in einen Krimi-Raum. Jeder sieht nur Einladungen, die er bekommen oder verschickt hat; geschrieben wird nur über die Funktionen.
create table if not exists public.krimi_einladungen (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  von uuid not null references auth.users(id) on delete cascade,
  von_name text not null check (char_length(von_name) between 1 and 40),
  an uuid not null references auth.users(id) on delete cascade,
  raum text not null check (raum ~ '^[A-Z0-9]{4,8}$'),
  status text not null default 'offen' check (status in ('offen', 'angenommen', 'abgelehnt')),
  unique (von, an, raum),
  check (von <> an)
);
create index if not exists krimi_einladungen_an on public.krimi_einladungen (an, status);
alter table public.krimi_einladungen enable row level security;
revoke all on public.krimi_einladungen from anon, authenticated;
grant select on public.krimi_einladungen to authenticated;
drop policy if exists krimi_einladungen_read on public.krimi_einladungen;
create policy krimi_einladungen_read on public.krimi_einladungen for select to authenticated using ((select auth.uid()) in (von, an));

-- Selbst gewählter Spielername eines Kontos (Krimi, Götterquiz, Wortwürfel, Poker). Nie die E-Mail-Adresse.
create or replace function public.krimi_name(meta jsonb) returns text
language sql immutable set search_path = '' as $$
  select left(coalesce(nullif(trim(meta->>'krimi_name'), ''), nullif(trim(meta->>'gq_name'), ''), nullif(trim(meta->>'ww_name'), ''), nullif(trim(meta->>'poker_name'), '')), 40)
$$;
revoke all on function public.krimi_name(jsonb) from public, anon, authenticated;

-- Wen kann ich einladen? Nur Kennung, Spielername (leer, wenn keiner gewählt ist) und Beitrittstag.
create or replace function public.krimi_spieler() returns table (id uuid, name text, seit date)
language sql stable security definer set search_path = '' as $$
  select u.id, public.krimi_name(u.raw_user_meta_data), u.created_at::date
    from auth.users u where auth.uid() is not null and u.id <> auth.uid() and u.last_sign_in_at is not null
   order by 2 nulls last, 3
$$;
revoke all on function public.krimi_spieler() from public, anon;
grant execute on function public.krimi_spieler() to authenticated;

-- Einladen: Absender ist immer das angemeldete Konto. Erneutes Einladen in denselben Raum frischt die Einladung auf.
create or replace function public.krimi_einladen(ziel uuid, raum_code text, name text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or ziel = auth.uid() then return false; end if;
  if (select count(*) from public.krimi_einladungen e where e.von = auth.uid() and e.created_at > now() - interval '1 day') >= 50 then return false; end if;
  insert into public.krimi_einladungen (von, von_name, an, raum)
  values (auth.uid(), coalesce(nullif(left(trim(name), 40), ''), 'Ermittler'), ziel, upper(raum_code))
  on conflict (von, an, raum) do update set status = 'offen', created_at = now(), von_name = excluded.von_name;
  return true;
end $$;
revoke all on function public.krimi_einladen(uuid, text, text) from public, anon;
grant execute on function public.krimi_einladen(uuid, text, text) to authenticated;

-- Antworten kann nur, wer eingeladen ist. Gilt für alle offenen Einladungen in denselben Raum.
create or replace function public.krimi_antwort(raum_code text, ja boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.krimi_einladungen e set status = case when ja then 'angenommen' else 'abgelehnt' end
   where e.an = auth.uid() and e.raum = upper(raum_code) and e.status = 'offen';
  return found;
end $$;
revoke all on function public.krimi_antwort(text, boolean) from public, anon;
grant execute on function public.krimi_antwort(text, boolean) to authenticated;
