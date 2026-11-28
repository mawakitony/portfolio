-- À exécuter une seule fois. En cas d'erreur, ne pas relancer sans vérifier ce qui a déjà été créé.
-- Schéma du portfolio. À exécuter une fois dans le SQL Editor Supabase (rôle postgres).
-- Aucune clé ni aucun email dans ce fichier. L'ajout d'un admin se fait ensuite, à part.

-- ---------------------------------------------------------------------------
-- Fonctions
-- ---------------------------------------------------------------------------

create or replace function public.slugify(source text)
returns text
language sql
immutable
set search_path = ''
as $$
  select nullif(
    btrim(
      regexp_replace(
        regexp_replace(
          translate(
            replace(replace(lower(coalesce(source, '')), 'œ', 'oe'), 'æ', 'ae'),
            'àáâäãåèéêëìíîïòóôöõùúûüýÿñç',
            'aaaaaaeeeeiiiiooooouuuuyync'
          ),
          '[^a-z0-9]+',
          '-',
          'g'
        ),
        '(^-+|-+$)',
        '',
        'g'
      ),
      '-'
    ),
    ''
  );
$$;

create or replace function public.fill_slug()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  source text;
  base text;
  candidate text;
  n integer := 2;
  exists_row boolean;
begin
  if new.slug is not null and btrim(new.slug) <> '' then
    new.slug := coalesce(public.slugify(new.slug), 'item');
    return new;
  end if;

  source := coalesce(
    case when to_jsonb(new) ? 'title_fr' then to_jsonb(new) ->> 'title_fr' end,
    case when to_jsonb(new) ? 'name_fr' then to_jsonb(new) ->> 'name_fr' end,
    case when to_jsonb(new) ? 'full_name' then to_jsonb(new) ->> 'full_name' end,
    case when to_jsonb(new) ? 'alt_fr' then to_jsonb(new) ->> 'alt_fr' end,
    case when to_jsonb(new) ? 'platform' then to_jsonb(new) ->> 'platform' end,
    'item'
  );

  base := coalesce(public.slugify(source), 'item');
  candidate := base;

  loop
    execute format(
      'select exists(select 1 from public.%I where slug = $1 and id is distinct from $2)',
      tg_table_name
    )
    into exists_row
    using candidate, new.id;

    exit when not exists_row;
    candidate := base || '-' || n;
    n := n + 1;
    exit when n > 200;
  end loop;

  new.slug := candidate;
  return new;
end;
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admins
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.slugify(text) from public;
grant execute on function public.slugify(text) to authenticated, service_role;
revoke all on function public.fill_slug() from public;
revoke all on function public.set_updated_at() from public;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Le propriétaire doit contourner la RLS de admins, sinon la fonction ne voit aucune ligne.
alter function public.is_admin() owner to postgres;

-- ---------------------------------------------------------------------------
-- Admins : RLS activée, aucune policy (refus par défaut)
-- ---------------------------------------------------------------------------

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

alter table public.admins enable row level security;

revoke all on table public.admins from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Contenu
-- ---------------------------------------------------------------------------

create table public.profile (
  id uuid primary key default gen_random_uuid(),
  slug text not null default 'profil',
  position integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  singleton boolean not null default true,
  full_name text not null,
  job_title_fr text not null default '',
  job_title_en text not null default '',
  hero_intro_fr text not null default '',
  hero_intro_en text not null default '',
  hero_tag_fr text not null default '',
  hero_tag_en text not null default '',
  bio_fr text not null default '',
  bio_en text not null default '',
  email text not null default '',
  phone text not null default '',
  phone_href text not null default '',
  photo_path text,
  photo_width integer,
  photo_height integer,
  cv_path text,
  github_url text,
  constraint profile_singleton unique (singleton),
  constraint profile_singleton_true check (singleton),
  constraint profile_slug_unique unique (slug)
);

create table public.settings (
  id uuid primary key default gen_random_uuid(),
  slug text not null default 'reglages',
  position integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  singleton boolean not null default true,
  address_fr text not null default '',
  address_en text not null default '',
  constraint settings_singleton unique (singleton),
  constraint settings_singleton_true check (singleton),
  constraint settings_slug_unique unique (slug)
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  position integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  title_fr text not null,
  title_en text not null default '',
  description_fr text not null default '',
  description_en text not null default '',
  constraint services_slug_unique unique (slug)
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  position integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  title_fr text not null,
  title_en text not null default '',
  description_fr text not null default '',
  description_en text not null default '',
  context_fr text not null default '',
  context_en text not null default '',
  problem_fr text not null default '',
  problem_en text not null default '',
  solution_fr text not null default '',
  solution_en text not null default '',
  result_fr text not null default '',
  result_en text not null default '',
  role_fr text not null default '',
  role_en text not null default '',
  technologies text[] not null default '{}',
  demo_url text,
  repo_url text,
  image_path text,
  image_sm_path text,
  image_width integer,
  image_height integer,
  image_sm_width integer,
  alt_fr text not null default '',
  alt_en text not null default '',
  constraint projects_slug_unique unique (slug)
);

create table public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  slug text not null,
  position integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  alt_fr text not null default '',
  alt_en text not null default '',
  image_path text,
  image_sm_path text,
  image_width integer,
  image_height integer,
  image_sm_width integer,
  constraint project_images_slug_unique unique (slug)
);

create table public.posters (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  position integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  title_fr text not null,
  title_en text not null default '',
  description_fr text not null default '',
  description_en text not null default '',
  context_fr text not null default '',
  context_en text not null default '',
  problem_fr text not null default '',
  problem_en text not null default '',
  solution_fr text not null default '',
  solution_en text not null default '',
  result_fr text not null default '',
  result_en text not null default '',
  image_path text,
  image_sm_path text,
  image_width integer,
  image_height integer,
  image_sm_width integer,
  alt_fr text not null default '',
  alt_en text not null default '',
  constraint posters_slug_unique unique (slug)
);

create table public.videos (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  position integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  title_fr text not null default '',
  title_en text not null default '',
  source text not null default 'url',
  url text,
  file_path text,
  poster_path text not null,
  poster_width integer,
  poster_height integer,
  placement text not null default 'embed',
  page text,
  constraint videos_slug_unique unique (slug),
  constraint videos_source_check check (source in ('url', 'file')),
  constraint videos_payload_check check (
    (source = 'url' and url is not null and file_path is null)
    or (source = 'file' and file_path is not null and url is null)
  ),
  constraint videos_placement_check check (placement in ('hero', 'embed')),
  constraint videos_page_check check (page is null or page in ('about', 'skills', 'projects')),
  constraint videos_hero_page_check check (placement = 'embed' or page is not null)
);

create unique index videos_one_hero_per_page
  on public.videos (page)
  where placement = 'hero' and page is not null;

create table public.skill_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  position integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  name_fr text not null,
  name_en text not null default '',
  constraint skill_categories_slug_unique unique (slug)
);

create table public.skills (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.skill_categories (id) on delete cascade,
  slug text not null,
  position integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  name_fr text not null,
  name_en text not null default '',
  level integer not null default 0,
  icon_url text,
  icon_bg boolean not null default false,
  constraint skills_slug_unique unique (slug),
  constraint skills_level_check check (level >= 0 and level <= 100)
);

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  position integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  title_fr text not null,
  title_en text not null default '',
  issued_label_fr text not null default '',
  issued_label_en text not null default '',
  organization_fr text not null default '',
  organization_en text not null default '',
  location_fr text not null default '',
  location_en text not null default '',
  description_fr text not null default '',
  description_en text not null default '',
  pdf_path text,
  pdf_filename text,
  constraint certificates_slug_unique unique (slug)
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  position integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  author_name text not null,
  role_fr text not null default '',
  role_en text not null default '',
  company text not null default '',
  quote_fr text not null default '',
  quote_en text not null default '',
  highlight_fr text not null default '',
  highlight_en text not null default '',
  avatar_path text,
  avatar_width integer,
  avatar_height integer,
  stars integer not null default 5,
  constraint testimonials_slug_unique unique (slug),
  constraint testimonials_stars_check check (stars >= 0 and stars <= 5)
);

create table public.social_links (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  position integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  platform text not null,
  url text not null,
  label_fr text not null default '',
  label_en text not null default '',
  constraint social_links_slug_unique unique (slug)
);

-- ---------------------------------------------------------------------------
-- Triggers et index
-- ---------------------------------------------------------------------------

do $$
declare
  content_table text;
begin
  foreach content_table in array array[
    'profile',
    'settings',
    'services',
    'projects',
    'project_images',
    'posters',
    'videos',
    'skill_categories',
    'skills',
    'certificates',
    'testimonials',
    'social_links'
  ]
  loop
    execute format(
      'create trigger %I before insert or update of slug on public.%I for each row execute function public.fill_slug()',
      content_table || '_fill_slug',
      content_table
    );
    execute format(
      'create trigger %I before update on public.%I for each row execute function public.set_updated_at()',
      content_table || '_set_updated_at',
      content_table
    );
    execute format(
      'create index %I on public.%I (is_published, position)',
      content_table || '_published_position_idx',
      content_table
    );
  end loop;
end;
$$;

create index project_images_project_position_idx
  on public.project_images (project_id, position);

create index skills_category_position_idx
  on public.skills (category_id, position);

-- ---------------------------------------------------------------------------
-- RLS contenu
-- ---------------------------------------------------------------------------

do $$
declare
  content_table text;
begin
  foreach content_table in array array[
    'profile',
    'settings',
    'services',
    'projects',
    'project_images',
    'posters',
    'videos',
    'skill_categories',
    'skills',
    'certificates',
    'testimonials',
    'social_links'
  ]
  loop
    execute format('alter table public.%I enable row level security', content_table);

    execute format(
      'create policy %I on public.%I for select using (is_published or (select public.is_admin()))',
      content_table || '_select',
      content_table
    );

    execute format(
      'create policy %I on public.%I for insert to authenticated with check ((select public.is_admin()))',
      content_table || '_insert',
      content_table
    );

    execute format(
      'create policy %I on public.%I for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',
      content_table || '_update',
      content_table
    );

    execute format(
      'create policy %I on public.%I for delete to authenticated using ((select public.is_admin()))',
      content_table || '_delete',
      content_table
    );

    execute format(
      'grant select on public.%I to anon, authenticated',
      content_table
    );
    execute format(
      'grant insert, update, delete on public.%I to authenticated',
      content_table
    );
    execute format(
      'revoke insert, update, delete, truncate on public.%I from anon',
      content_table
    );
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Storage : bucket public media, 10 Mo
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  10485760,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif',
    'image/svg+xml',
    'video/mp4',
    'application/pdf'
  ]
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy media_admin_select
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));

create policy media_admin_insert
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));

create policy media_admin_update
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'media' and (select public.is_admin()))
  with check (bucket_id = 'media' and (select public.is_admin()));

create policy media_admin_delete
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
