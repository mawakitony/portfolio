-- Photo de profil optionnelle sur les témoignages publics

create policy media_testimonial_avatar_insert
  on storage.objects
  for insert
  to anon, authenticated
  with check (
    bucket_id = 'media'
    and (storage.foldername(name))[1] = 'testimonials'
    and (storage.foldername(name))[2] = 'avatars'
  );

drop function if exists public.submit_testimonial(text, text, text, text, text);

create or replace function public.submit_testimonial(
  p_author_name text,
  p_quote text,
  p_role text default '',
  p_company text default '',
  p_website_url text default '',
  p_avatar_path text default null,
  p_avatar_width integer default null,
  p_avatar_height integer default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  clean_name text := trim(both from coalesce(p_author_name, ''));
  clean_quote text := trim(both from coalesce(p_quote, ''));
  clean_role text := left(trim(both from coalesce(p_role, '')), 120);
  clean_company text := left(trim(both from coalesce(p_company, '')), 120);
  clean_url text := left(trim(both from coalesce(p_website_url, '')), 240);
  clean_avatar text := nullif(trim(both from coalesce(p_avatar_path, '')), '');
  clean_w integer := nullif(p_avatar_width, 0);
  clean_h integer := nullif(p_avatar_height, 0);
  new_slug text;
  new_id uuid;
begin
  if char_length(clean_name) < 2 or char_length(clean_name) > 80 then
    raise exception 'invalid_name';
  end if;
  if char_length(clean_quote) < 12 or char_length(clean_quote) > 1200 then
    raise exception 'invalid_quote';
  end if;
  if clean_url <> '' and clean_url !~* '^https?://' then
    raise exception 'invalid_url';
  end if;
  if clean_avatar is not null then
    if clean_avatar !~ '^testimonials/avatars/[a-zA-Z0-9._-]+\.(webp|jpg|jpeg|png)$' then
      raise exception 'invalid_avatar';
    end if;
    if clean_w is not null and (clean_w < 32 or clean_w > 2000) then
      raise exception 'invalid_avatar_size';
    end if;
    if clean_h is not null and (clean_h < 32 or clean_h > 2000) then
      raise exception 'invalid_avatar_size';
    end if;
  end if;

  new_slug := public.slugify(clean_name || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));

  insert into public.testimonials (
    slug,
    position,
    is_published,
    author_name,
    role_fr,
    role_en,
    company,
    website_url,
    quote_fr,
    quote_en,
    avatar_path,
    avatar_width,
    avatar_height,
    stars
  )
  values (
    new_slug,
    9999,
    false,
    clean_name,
    clean_role,
    clean_role,
    clean_company,
    nullif(clean_url, ''),
    clean_quote,
    clean_quote,
    clean_avatar,
    clean_w,
    clean_h,
    5
  )
  returning id into new_id;

  return new_id;
end;
$$;

revoke all on function public.submit_testimonial(text, text, text, text, text, text, integer, integer) from public;
grant execute on function public.submit_testimonial(text, text, text, text, text, text, integer, integer) to anon, authenticated;
