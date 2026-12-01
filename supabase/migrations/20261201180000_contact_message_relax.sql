-- Assouplir la validation message (min 2 caractères) si la RPC existe déjà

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
  if char_length(clean_message) < 2 then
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
