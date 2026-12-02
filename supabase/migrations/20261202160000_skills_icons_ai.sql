-- Corrige les icônes cassées et ajoute VS Code, Cursor, Claude

update public.skills
set
  icon_url = 'https://cdn.jsdelivr.net/npm/simple-icons@v13/icons/adobeindesign.svg',
  icon_bg = true,
  updated_at = now()
where slug = 'design-adobe-indesign'
   or name_fr = 'Adobe InDesign';

update public.skills
set
  icon_url = 'https://cdn.jsdelivr.net/npm/simple-icons@v13/icons/cinema4d.svg',
  icon_bg = true,
  updated_at = now()
where slug = 'motion-3d-cinema-4d'
   or name_fr = 'Cinema 4D';

insert into public.skills (
  slug,
  position,
  is_published,
  category_id,
  name_fr,
  name_en,
  level,
  icon_url,
  icon_bg
)
select
  'developpement-vs-code',
  5,
  true,
  c.id,
  'VS Code',
  'VS Code',
  90,
  'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vscode/vscode-original.svg',
  false
from public.skill_categories c
where c.slug = 'developpement'
  and not exists (select 1 from public.skills s where s.slug = 'developpement-vs-code');

insert into public.skills (
  slug,
  position,
  is_published,
  category_id,
  name_fr,
  name_en,
  level,
  icon_url,
  icon_bg
)
select
  'developpement-cursor',
  6,
  true,
  c.id,
  'Cursor',
  'Cursor',
  90,
  'https://cdn.simpleicons.org/cursor',
  true
from public.skill_categories c
where c.slug = 'developpement'
  and not exists (select 1 from public.skills s where s.slug = 'developpement-cursor');

insert into public.skills (
  slug,
  position,
  is_published,
  category_id,
  name_fr,
  name_en,
  level,
  icon_url,
  icon_bg
)
select
  'developpement-claude',
  7,
  true,
  c.id,
  'Claude',
  'Claude',
  85,
  'https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/claude-ai.svg',
  false
from public.skill_categories c
where c.slug = 'developpement'
  and not exists (select 1 from public.skills s where s.slug = 'developpement-claude');
