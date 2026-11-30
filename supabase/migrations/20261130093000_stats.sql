-- Chiffres clés. À exécuter une seule fois dans le SQL Editor Supabase (rôle postgres).
-- Aucune ligne d'exemple : les valeurs viennent uniquement de l'administration.

-- Le slug automatique des autres tables lit title_fr, name_fr, etc.
-- label_fr est ajouté pour que cette table obtienne le même comportement.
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
    case when to_jsonb(new) ? 'label_fr' then to_jsonb(new) ->> 'label_fr' end,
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

revoke all on function public.fill_slug() from public;

create table public.stats (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  position integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  value numeric not null,
  suffix text not null default '',
  label_fr text not null,
  label_en text not null default '',
  constraint stats_slug_unique unique (slug)
);

create trigger stats_fill_slug
  before insert or update of slug on public.stats
  for each row execute function public.fill_slug();

create trigger stats_set_updated_at
  before update on public.stats
  for each row execute function public.set_updated_at();

create index stats_published_position_idx
  on public.stats (is_published, position);

alter table public.stats enable row level security;

create policy stats_select
  on public.stats
  for select
  using (is_published or (select public.is_admin()));

create policy stats_insert
  on public.stats
  for insert
  to authenticated
  with check ((select public.is_admin()));

create policy stats_update
  on public.stats
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy stats_delete
  on public.stats
  for delete
  to authenticated
  using ((select public.is_admin()));

grant select on public.stats to anon, authenticated;
grant insert, update, delete on public.stats to authenticated;
revoke insert, update, delete, truncate on public.stats from anon;
