begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('portfolio-images', 'portfolio-images', true, 10485760, array['image/jpeg', 'image/png']),
  ('portfolio-documents', 'portfolio-documents', false, 15728640, array['application/pdf'])
on conflict (id) do nothing;

do $$
begin
  if exists (
    select 1
    from storage.buckets
    where id = 'portfolio-documents'
      and public
  ) then
    raise exception 'The portfolio-documents bucket is public; review its existing objects before applying private-document policies.';
  end if;

  if exists (
    select 1
    from storage.buckets
    where id = 'portfolio-images'
      and not public
  ) then
    raise exception 'The portfolio-images bucket is private; review its existing objects before enabling public image URLs.';
  end if;
end;
$$;

create schema if not exists portfolio_private;
revoke all on schema portfolio_private from public, anon, authenticated;
grant usage on schema portfolio_private to anon, authenticated;

create or replace function portfolio_private.is_published_portfolio_document(object_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  with document_references(section_key, document_url) as (
    select 'resume', settings.resume_url
    from public.site_settings as settings
    where settings.record_id = 'main'
      and settings.published

    union all
    select 'resume', resume.file_url
    from public.resume as resume
    where resume.published

    union all
    select 'achievements', achievement.certificate_url
    from public.achievements as achievement
    where achievement.published

    union all
    select 'achievements', achievement.proof_url
    from public.achievements as achievement
    where achievement.published

    union all
    select 'certifications', certification.certificate_url
    from public.certifications as certification
    where certification.published

    union all
    select 'internships', internship.certificate_url
    from public.internships as internship
    where internship.published

    union all
    select 'workshops', workshop.certificate_url
    from public.workshops as workshop
    where workshop.published

    union all
    select 'publications', publication.pdf_url
    from public.publications as publication
    where publication.published
  )
  select exists (
    select 1
    from document_references as reference
    join public.portfolio_sections as section
      on section.section_key = reference.section_key
      and section.is_enabled
      and section.is_public
      and section.deleted_at is null
    where reference.document_url is not null
      and btrim(reference.document_url) <> ''
      and (
        case
          when position('/storage/v1/object/' in reference.document_url) > 0 then
            regexp_replace(
              split_part(
                split_part(reference.document_url, '/storage/v1/object/', 2),
                '?',
                1
              ),
              '^(?:(sign|public)/)?portfolio-documents/',
              ''
            )
          when reference.document_url like 'portfolio-documents/%' then
            substring(reference.document_url from length('portfolio-documents/') + 1)
          else
            ltrim(reference.document_url, '/')
        end
      ) = object_name
  );
$$;

alter function portfolio_private.is_published_portfolio_document(text) owner to postgres;
revoke all on function portfolio_private.is_published_portfolio_document(text) from public, anon, authenticated;
grant execute on function portfolio_private.is_published_portfolio_document(text) to anon, authenticated;

drop policy if exists portfolio_documents_public_published_read on storage.objects;
create policy portfolio_documents_public_published_read
  on storage.objects
  for select
  to anon, authenticated
  using (
    bucket_id = 'portfolio-documents'
    and portfolio_private.is_published_portfolio_document(name)
  );

drop policy if exists portfolio_admin_manage_assets on storage.objects;
create policy portfolio_admin_manage_assets
  on storage.objects
  for all
  to authenticated
  using (
    bucket_id in ('portfolio-images', 'portfolio-documents')
    and public.is_portfolio_admin()
  )
  with check (
    bucket_id in ('portfolio-images', 'portfolio-documents')
    and public.is_portfolio_admin()
  );

commit;
