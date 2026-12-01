-- Soumissions publiques de témoignages (non publiés tant que l'admin n'approuve pas)

alter table public.testimonials
  add column if not exists website_url text;

create or replace function public.submit_testimonial(
  p_author_name text,
  p_quote text,
  p_role text default '',
  p_company text default '',
  p_website_url text default ''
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
    5
  )
  returning id into new_id;

  return new_id;
end;
$$;

revoke all on function public.submit_testimonial(text, text, text, text, text) from public;
grant execute on function public.submit_testimonial(text, text, text, text, text) to anon, authenticated;
