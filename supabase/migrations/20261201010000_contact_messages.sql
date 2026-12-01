-- Messages du formulaire contact (visibles dans l'admin, non publics)

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  position integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  name text not null,
  email text not null,
  subject text not null default '',
  message text not null,
  constraint contact_messages_slug_unique unique (slug)
);

create trigger contact_messages_fill_slug
  before insert or update of slug on public.contact_messages
  for each row execute function public.fill_slug();

create trigger contact_messages_set_updated_at
  before update on public.contact_messages
  for each row execute function public.set_updated_at();

create index if not exists contact_messages_created_idx
  on public.contact_messages (created_at desc);

alter table public.contact_messages enable row level security;

drop policy if exists contact_messages_select on public.contact_messages;
create policy contact_messages_select on public.contact_messages
  for select using ((select public.is_admin()));

drop policy if exists contact_messages_insert on public.contact_messages;
create policy contact_messages_insert on public.contact_messages
  for insert to authenticated with check ((select public.is_admin()));

drop policy if exists contact_messages_update on public.contact_messages;
create policy contact_messages_update on public.contact_messages
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists contact_messages_delete on public.contact_messages;
create policy contact_messages_delete on public.contact_messages
  for delete to authenticated using ((select public.is_admin()));

grant select on public.contact_messages to authenticated;
grant insert, update, delete on public.contact_messages to authenticated;
revoke all on public.contact_messages from anon;

create or replace function public.submit_contact_message(
  p_name text,
  p_email text,
  p_subject text default '',
  p_message text default ''
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  clean_name text := left(trim(both from coalesce(p_name, '')), 80);
  clean_email text := lower(left(trim(both from coalesce(p_email, '')), 160));
  clean_subject text := left(trim(both from coalesce(p_subject, '')), 160);
  clean_message text := left(trim(both from coalesce(p_message, '')), 4000);
  new_slug text;
  new_id uuid;
begin
  if char_length(clean_name) < 2 then
    raise exception 'invalid_name';
  end if;
  if clean_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'invalid_email';
  end if;
  if char_length(clean_message) < 5 then
    raise exception 'invalid_message';
  end if;

  new_slug := public.slugify(clean_name || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));

  insert into public.contact_messages (
    slug,
    position,
    is_published,
    name,
    email,
    subject,
    message
  )
  values (
    new_slug,
    0,
    false,
    clean_name,
    clean_email,
    clean_subject,
    clean_message
  )
  returning id into new_id;

  return new_id;
end;
$$;

revoke all on function public.submit_contact_message(text, text, text, text) from public;
grant execute on function public.submit_contact_message(text, text, text, text) to anon, authenticated;
