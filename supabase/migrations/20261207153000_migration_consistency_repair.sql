begin;

-- Backward-compatible contact JSON normalization.
-- This preserves valid text, booleans, and enabled/published flags while
-- removing unknown fields and replacing invalid values with safe defaults.
alter table public.site_settings
  drop constraint if exists site_settings_contact_settings_check;

update public.site_settings
set contact = jsonb_build_object(
  'heading',
  case
    when jsonb_typeof(contact->'heading') = 'string'
      then left(contact->>'heading', 80)
    else ''
  end,
  'description',
  case
    when jsonb_typeof(contact->'description') = 'string'
      then left(contact->>'description', 360)
    else ''
  end,
  'iconOnly',
  case
    when jsonb_typeof(contact->'iconOnly') = 'boolean'
      then (contact->>'iconOnly')::boolean
    else false
  end,
  'phone',
  jsonb_build_object(
    'value',
    case
      when jsonb_typeof(contact->'phone'->'value') = 'string'
        and char_length(contact->'phone'->>'value') <= 40
        and (
          contact->'phone'->>'value' = ''
          or contact->'phone'->>'value' ~ '^\+?[0-9][0-9 ()-]{5,39}$'
        )
        then contact->'phone'->>'value'
      else ''
    end,
    'enabled',
    case when jsonb_typeof(contact->'phone'->'enabled') = 'boolean'
      then (contact->'phone'->>'enabled')::boolean else false end,
    'published',
    case when jsonb_typeof(contact->'phone'->'published') = 'boolean'
      then (contact->'phone'->>'published')::boolean else false end
  ),
  'whatsapp',
  jsonb_build_object(
    'value',
    case
      when jsonb_typeof(contact->'whatsapp'->'value') = 'string'
        and char_length(contact->'whatsapp'->>'value') <= 40
        and (
          contact->'whatsapp'->>'value' = ''
          or contact->'whatsapp'->>'value' ~ '^\+?[0-9][0-9 ()-]{5,39}$'
        )
        then contact->'whatsapp'->>'value'
      else ''
    end,
    'enabled',
    case when jsonb_typeof(contact->'whatsapp'->'enabled') = 'boolean'
      then (contact->'whatsapp'->>'enabled')::boolean else false end,
    'published',
    case when jsonb_typeof(contact->'whatsapp'->'published') = 'boolean'
      then (contact->'whatsapp'->>'published')::boolean else false end
  ),
  'email',
  jsonb_build_object(
    'value',
    case
      when jsonb_typeof(contact->'email'->'value') = 'string'
        and char_length(contact->'email'->>'value') <= 254
        and (
          contact->'email'->>'value' = ''
          or contact->'email'->>'value' ~ '^[A-Za-z0-9!#$%&''*+/=?^_`{|}~-]+([.][A-Za-z0-9!#$%&''*+/=?^_`{|}~-]+)*@[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?([.][A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*$'
        )
        then contact->'email'->>'value'
      else ''
    end,
    'enabled',
    case when jsonb_typeof(contact->'email'->'enabled') = 'boolean'
      then (contact->'email'->>'enabled')::boolean else false end,
    'published',
    case when jsonb_typeof(contact->'email'->'published') = 'boolean'
      then (contact->'email'->>'published')::boolean else false end
  ),
  'linkedin',
  jsonb_build_object(
    'value',
    case
      when jsonb_typeof(contact->'linkedin'->'value') = 'string'
        and char_length(contact->'linkedin'->>'value') <= 2048
        and (
          contact->'linkedin'->>'value' = ''
          or contact->'linkedin'->>'value' ~ '^https?://[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?([.][A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*(:[0-9]{1,5})?([/?#][^[:space:]]*)?$'
        )
        then contact->'linkedin'->>'value'
      else ''
    end,
    'enabled',
    case when jsonb_typeof(contact->'linkedin'->'enabled') = 'boolean'
      then (contact->'linkedin'->>'enabled')::boolean else false end,
    'published',
    case when jsonb_typeof(contact->'linkedin'->'published') = 'boolean'
      then (contact->'linkedin'->>'published')::boolean else false end
  ),
  'github',
  jsonb_build_object(
    'value',
    case
      when jsonb_typeof(contact->'github'->'value') = 'string'
        and char_length(contact->'github'->>'value') <= 2048
        and (
          contact->'github'->>'value' = ''
          or contact->'github'->>'value' ~ '^https?://[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?([.][A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*(:[0-9]{1,5})?([/?#][^[:space:]]*)?$'
        )
        then contact->'github'->>'value'
      else ''
    end,
    'enabled',
    case when jsonb_typeof(contact->'github'->'enabled') = 'boolean'
      then (contact->'github'->>'enabled')::boolean else false end,
    'published',
    case when jsonb_typeof(contact->'github'->'published') = 'boolean'
      then (contact->'github'->>'published')::boolean else false end
  ),
  'location',
  jsonb_build_object(
    'value',
    case
      when jsonb_typeof(contact->'location'->'value') = 'string'
        then left(contact->'location'->>'value', 180)
      else ''
    end,
    'enabled',
    case when jsonb_typeof(contact->'location'->'enabled') = 'boolean'
      then (contact->'location'->>'enabled')::boolean else false end,
    'published',
    case when jsonb_typeof(contact->'location'->'published') = 'boolean'
      then (contact->'location'->>'published')::boolean else false end
  )
)
where contact is not null;

alter table public.site_settings
  add constraint site_settings_contact_settings_check
  check (contact is null or public.is_valid_portfolio_contact(contact));

-- Coding Profiles has a different TypeScript/Supabase section key.
drop policy if exists coding_profiles_public_read_published on public.coding_profiles;
create policy coding_profiles_public_read_published
  on public.coding_profiles
  for select to anon, authenticated
  using (
    published
    and exists (
      select 1
      from public.portfolio_sections section
      where section.section_key = 'codingProfiles'
        and section.deleted_at is null
        and section.is_enabled
        and section.is_public
    )
  );

-- Backfill and constrain workshop categories without rewriting existing titles or dates.
alter table public.workshops
  add column if not exists category text not null default '';

alter table public.workshops
  alter column category set default '';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.workshops'::regclass
      and conname = 'workshops_category_check'
  ) then
    alter table public.workshops
      add constraint workshops_category_check
      check (char_length(category) <= 120);
  end if;
end;
$$;

-- Repair the gallery table used by the forward gallery migration.
update public.gallery
set record_id = replace(gen_random_uuid()::text, '-', '')
where record_id is null or btrim(record_id) = '';

alter table public.gallery
  alter column record_id set not null,
  alter column title set default '',
  alter column category set default '',
  alter column description set default '',
  alter column image_url set default '',
  alter column display_order set default 0,
  alter column published set default false;

alter table public.gallery
  add column if not exists published_at timestamptz,
  add column if not exists created_at timestamptz,
  add column if not exists updated_at timestamptz,
  add column if not exists updated_by uuid;

update public.gallery
set
  created_at = coalesce(created_at, now()),
  updated_at = coalesce(updated_at, now())
where created_at is null or updated_at is null;

alter table public.gallery
  alter column created_at set default now(),
  alter column updated_at set default now(),
  alter column created_at set not null,
  alter column updated_at set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.gallery'::regclass
      and conname = 'gallery_record_id_check'
  ) then
    alter table public.gallery
      add constraint gallery_record_id_check
      check (record_id ~ '^[A-Za-z0-9_-]+$');
  end if;
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.gallery'::regclass
      and conname = 'gallery_display_order_check'
  ) then
    alter table public.gallery
      add constraint gallery_display_order_check
      check (display_order >= 0);
  end if;
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.gallery'::regclass
      and conname = 'gallery_title_check'
  ) then
    alter table public.gallery
      add constraint gallery_title_check
      check (char_length(title) <= 240);
  end if;
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.gallery'::regclass
      and conname = 'gallery_category_check'
  ) then
    alter table public.gallery
      add constraint gallery_category_check
      check (char_length(category) <= 120);
  end if;
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.gallery'::regclass
      and conname = 'gallery_description_check'
  ) then
    alter table public.gallery
      add constraint gallery_description_check
      check (char_length(description) <= 5000);
  end if;
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.gallery'::regclass
      and conname = 'gallery_image_url_check'
  ) then
    alter table public.gallery
      add constraint gallery_image_url_check
      check (
        image_url = ''
        or (
          char_length(image_url) <= 2048
          and image_url ~ '^https?://[^[:space:]]+$'
        )
      );
  end if;
end;
$$;

create index if not exists gallery_published_order_idx
  on public.gallery (published, display_order);

create or replace function public.touch_gallery_record()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  new.updated_by := (select auth.uid());
  if tg_op = 'INSERT' then
    if new.published and new.published_at is null then
      new.published_at := now();
    end if;
  elsif new.published and old.published is distinct from new.published then
    new.published_at := now();
  elsif not new.published then
    new.published_at := null;
  end if;
  return new;
end;
$$;

alter function public.touch_gallery_record() owner to postgres;
revoke all on function public.touch_gallery_record() from public, anon, authenticated;

drop trigger if exists gallery_touch_updated_at on public.gallery;
create trigger gallery_touch_updated_at
  before insert or update on public.gallery
  for each row execute function public.touch_gallery_record();

alter table public.admin_activity_logs
  alter column action set not null,
  alter column module set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.admin_activity_logs'::regclass
      and conname = 'admin_activity_logs_action_check'
  ) then
    alter table public.admin_activity_logs
      add constraint admin_activity_logs_action_check
      check (char_length(action) between 1 and 240);
  end if;
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.admin_activity_logs'::regclass
      and conname = 'admin_activity_logs_module_check'
  ) then
    alter table public.admin_activity_logs
      add constraint admin_activity_logs_module_check
      check (char_length(module) between 1 and 160);
  end if;
end;
$$;

commit;
