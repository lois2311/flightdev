-- 0002: WhatsApp is the required contact channel; email becomes optional.
-- Contacts are deduplicated by email when there is one, otherwise by phone.
-- Idempotent, like 0001: safe to run more than once.

alter table public.contacts alter column email drop not null;

-- ponytail: last 10 digits = a Colombian mobile with or without +57. Foreign numbers of another length still dedupe, just less precisely.
create or replace function public.phone_key(p text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$ select nullif(right(regexp_replace(coalesce(p, ''), '\D', '', 'g'), 10), '') $$;

create unique index if not exists contacts_phone_key on public.contacts (public.phone_key(phone)) where email is null;

create or replace function public.create_lead(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_email      text := nullif(lower(btrim(payload ->> 'email')), '');
  v_phone      text := nullif(btrim(payload ->> 'phone'), '');
  v_product    text := payload ->> 'product_interest';
  v_company    text := nullif(btrim(payload ->> 'company'), '');
  v_ip_hash    text := payload ->> 'ip_hash';
  v_pipeline   text;
  v_contact_id uuid;
  v_company_id uuid;
  v_stage_id   uuid;
  v_lead_id    uuid;
  v_recent     int;
  v_new        boolean;
  -- Email and phone are unverified, so submitted fields never touch a stored contact; a person reviews them in the activity.
  v_submitted  text := left(jsonb_strip_nulls(jsonb_build_object(
    'first_name', payload ->> 'first_name', 'last_name', payload ->> 'last_name', 'phone', payload ->> 'phone',
    'email', payload ->> 'email', 'position', payload ->> 'position', 'company', payload ->> 'company',
    'business_type', payload ->> 'business_type', 'details', payload -> 'details',
    'marketing_opt_in', payload -> 'marketing_opt_in', 'message', payload ->> 'message'
  ))::text, 4000);
begin
  if v_email is not null and v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$' then
    raise exception 'invalid_email' using errcode = '22023';
  end if;
  if v_phone is null or char_length(regexp_replace(v_phone, '\D', '', 'g')) < 7 or char_length(v_phone) > 30 then
    raise exception 'invalid_phone' using errcode = '22023';
  end if;
  if v_product is null or v_product not in ('vendra', 'fleettrack', 'software', 'automation', 'other') then
    raise exception 'invalid_product' using errcode = '22023';
  end if;
  if coalesce((payload ->> 'consent')::boolean, false) is not true then
    raise exception 'consent_required' using errcode = '22023';
  end if;

  -- ponytail: counts stored leads per hashed IP; spam that never reaches here (honeypot) is not counted.
  if v_ip_hash is not null then
    select count(*) into v_recent from leads
    where ip_hash = v_ip_hash and created_at > now() - interval '10 minutes';
    if v_recent >= 5 then
      return jsonb_build_object('status', 'rate_limited');
    end if;
  end if;

  -- Existing contact: the no-op update only locks the row and returns it; nothing is changed (xmax = 0 means inserted).
  if v_email is not null then
    insert into contacts (first_name, last_name, email, phone, position)
    values (btrim(payload ->> 'first_name'), nullif(btrim(payload ->> 'last_name'), ''), v_email, v_phone, nullif(btrim(payload ->> 'position'), ''))
    on conflict ((lower(email))) do update set updated_at = contacts.updated_at
    returning id, company_id, (xmax = 0) into v_contact_id, v_company_id, v_new;
  else
    insert into contacts (first_name, last_name, email, phone, position)
    values (btrim(payload ->> 'first_name'), nullif(btrim(payload ->> 'last_name'), ''), null, v_phone, nullif(btrim(payload ->> 'position'), ''))
    on conflict ((public.phone_key(phone))) where email is null do update set updated_at = contacts.updated_at
    returning id, company_id, (xmax = 0) into v_contact_id, v_company_id, v_new;
  end if;

  if v_new and v_company is not null then
    insert into companies (name) values (v_company) returning id into v_company_id;
    update contacts set company_id = v_company_id where id = v_contact_id;
  end if;

  v_pipeline := case when v_product in ('vendra', 'fleettrack') then v_product else 'services' end;

  -- Duplicate = an open lead (not won/lost) for the same contact and product.
  select l.id into v_lead_id
  from leads l join pipeline_stages s on s.id = l.stage_id
  where l.contact_id = v_contact_id and l.product_interest = v_product and not s.is_won and not s.is_lost
  order by l.created_at desc
  limit 1;

  if v_lead_id is not null then
    -- Resubmissions add no lead, so the IP limit above never sees them: cap them per lead instead.
    select count(*) into v_recent from activities
    where lead_id = v_lead_id and type = 'form_resubmission' and created_at > now() - interval '10 minutes';
    if v_recent < 3 then
      insert into activities (lead_id, type, subject, body)
      values (v_lead_id, 'form_resubmission', 'Nuevo envío del formulario', v_submitted);
      update leads set updated_at = now() where id = v_lead_id;
    end if;
    return jsonb_build_object('status', 'duplicate');
  end if;

  select s.id into v_stage_id
  from pipeline_stages s join pipelines p on p.id = s.pipeline_id
  where p.key = v_pipeline
  order by s.position
  limit 1;

  insert into leads (contact_id, company_id, stage_id, product_interest, business_type, details, message,
                     source, medium, campaign, content, term, landing_page, referrer,
                     consent_status, consent_timestamp, consent_version, marketing_opt_in, ip_hash)
  values (v_contact_id, v_company_id, v_stage_id, v_product, nullif(payload ->> 'business_type', ''),
          coalesce(payload -> 'details', '{}'::jsonb), nullif(payload ->> 'message', ''),
          payload ->> 'source', payload ->> 'medium', payload ->> 'campaign', payload ->> 'content',
          payload ->> 'term', payload ->> 'landing_page', payload ->> 'referrer',
          'granted', now(), coalesce(payload ->> 'consent_version', 'unknown'),
          coalesce((payload ->> 'marketing_opt_in')::boolean, false)
            and (v_email is null or not exists (select 1 from suppression_list where email = v_email)),
          v_ip_hash)
  returning id into v_lead_id;

  insert into activities (lead_id, type, subject, body, due_at)
  values (v_lead_id, 'task', 'Primer contacto con el lead', v_submitted, now() + interval '1 day');

  return jsonb_build_object('status', 'created');
end;
$$;

revoke all on function public.create_lead(jsonb) from public, anon, authenticated;
grant execute on function public.create_lead(jsonb) to service_role;
