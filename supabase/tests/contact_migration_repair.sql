-- Run only in a disposable Supabase/PostgreSQL database after applying all migrations.
begin;

do $$
declare
  v_valid_legacy jsonb := jsonb_build_object(
    'heading', 'Contact',
    'description', 'Description',
    'phone', jsonb_build_object('value', '', 'enabled', false, 'published', false),
    'whatsapp', jsonb_build_object('value', '', 'enabled', false, 'published', false),
    'email', jsonb_build_object('value', 'person@example.com', 'enabled', true, 'published', true),
    'linkedin', jsonb_build_object('value', '', 'enabled', false, 'published', false),
    'github', jsonb_build_object('value', 'https://github.com/perfect-29', 'enabled', true, 'published', true),
    'location', jsonb_build_object('value', 'Tamil Nadu, India', 'enabled', true, 'published', true)
  );
  v_valid_new jsonb := v_valid_legacy || jsonb_build_object('iconOnly', true);
begin
  if not public.is_valid_portfolio_contact(v_valid_legacy) then
    raise exception 'Valid legacy contact settings rejected.';
  end;
  if not public.is_valid_portfolio_contact(v_valid_new) then
    raise exception 'Valid contact settings with iconOnly rejected.';
  end;
  if public.is_valid_portfolio_contact(v_valid_new || jsonb_build_object('unexpected', true)) then
    raise exception 'Unexpected contact settings fields accepted.';
  end;
end;
$$;

rollback;
