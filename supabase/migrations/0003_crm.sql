-- 0003: the team's CRM at /crm. Needs 0001 and 0002. Idempotent, like them: safe to run more than once.
-- Same security model: RLS with no policies, and functions only service_role may call. Each one takes the email of the
-- signed-in person and refuses anyone who is not an active member, so a check forgotten in the app opens nothing.

create table if not exists public.crm_members (
  email       text primary key check (email = lower(email) and char_length(email) <= 160),
  name        text not null check (char_length(name) between 1 and 80),
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);
alter table public.crm_members enable row level security;
revoke all on public.crm_members from anon, authenticated;

alter table public.activities add column if not exists actor text check (char_length(actor) <= 160);
alter table public.activities drop constraint if exists activities_type_check;
alter table public.activities add constraint activities_type_check check (type in
  ('form_submission', 'form_resubmission', 'call', 'whatsapp', 'email', 'meeting', 'demo', 'follow_up', 'note', 'task', 'stage_change'));

update public.pipelines set name = 'Nexo' where key = 'fleettrack' and name = 'FleetTrack Pro';

create or replace function public.crm_guard(p_actor text)
returns text language plpgsql stable set search_path = public, pg_temp as $$
declare v_name text;
begin
  select name into v_name from crm_members where email = lower(p_actor) and active;
  if v_name is null then raise exception 'not_a_member' using errcode = '42501'; end if;
  return v_name;
end $$;

-- What the form stored in an activity is text cut at 4000 characters: a cut one is not JSON, and must not break a screen.
create or replace function public.crm_json(p text)
returns jsonb language plpgsql immutable set search_path = public, pg_temp as $$
begin return p::jsonb; exception when others then return null; end $$;

-- One lead as every screen shows it. The quote is the last one asked for: a second request lives in the history.
create or replace function public.crm_card(l public.leads)
returns jsonb language sql stable set search_path = public, pg_temp as $$
  select jsonb_build_object(
    'id', l.id, 'product', l.product_interest, 'pipeline', p.key, 'stage', s.key, 'stageName', s.name, 'won', s.is_won, 'lost', s.is_lost,
    'name', concat_ws(' ', c.first_name, c.last_name), 'company', co.name, 'phone', c.phone, 'email', c.email,
    'message', l.message, 'source', l.source, 'medium', l.medium, 'landing', l.landing_page,
    'createdAt', l.created_at, 'updatedAt', l.updated_at,
    'quote', coalesce((
      select crm_json(a.body) #> '{details,quote}' from activities a
      where a.lead_id = l.id and a.type = 'form_resubmission' and crm_json(a.body) #> '{details,quote}' is not null
      order by a.created_at desc limit 1), l.details -> 'quote'),
    -- Since when this person waits for an answer: a request sent after our last contact counts again.
    'waitingSince', (select case when t.ours is null then l.created_at when t.theirs > t.ours then t.theirs end from (
      select max(a.created_at) filter (where a.type in ('call', 'whatsapp', 'email', 'meeting', 'demo')) as ours,
             max(a.created_at) filter (where a.type = 'form_resubmission' and a.actor is null) as theirs
      from activities a where a.lead_id = l.id) t),
    'next', (select jsonb_build_object('subject', a.subject, 'dueAt', a.due_at) from activities a
      where a.lead_id = l.id and a.type = 'task' and a.done_at is null order by a.due_at nulls last limit 1))
  from pipeline_stages s join pipelines p on p.id = s.pipeline_id, contacts c left join companies co on co.id = c.company_id
  where s.id = l.stage_id and c.id = l.contact_id
$$;

-- ponytail: the whole board in one answer. Past 500 live leads, page it by pipeline.
create or replace function public.crm_board(p_actor text)
returns jsonb language plpgsql stable security definer set search_path = public, pg_temp as $$
declare v_name text := crm_guard(p_actor);
begin
  return jsonb_build_object(
    'member', v_name,
    'stages', (select jsonb_agg(jsonb_build_object('pipeline', p.key, 'key', s.key, 'name', s.name, 'won', s.is_won, 'lost', s.is_lost) order by p.key, s.position)
      from pipeline_stages s join pipelines p on p.id = s.pipeline_id),
    'leads', coalesce((select jsonb_agg(crm_card(l) order by l.created_at desc) from (
      select l.* from leads l join pipeline_stages s on s.id = l.stage_id
      where not (s.is_won or s.is_lost) or l.updated_at > now() - interval '90 days'
      order by l.created_at desc limit 500) l), '[]'::jsonb));
end $$;

create or replace function public.crm_lead(p_actor text, p_lead uuid)
returns jsonb language plpgsql stable security definer set search_path = public, pg_temp as $$
declare v_name text := crm_guard(p_actor);
begin
  return (select crm_card(l) || jsonb_build_object(
    'member', v_name, 'businessType', l.business_type, 'details', l.details - 'quote',
    'consentAt', l.consent_timestamp, 'consentVersion', l.consent_version, 'marketing', l.marketing_opt_in,
    'stages', (select jsonb_agg(jsonb_build_object('key', s.key, 'name', s.name, 'won', s.is_won, 'lost', s.is_lost) order by s.position)
      from pipeline_stages s where s.pipeline_id = (select pipeline_id from pipeline_stages where id = l.stage_id)),
    'history', (select jsonb_agg(jsonb_build_object('id', a.id, 'type', a.type, 'subject', a.subject, 'body', a.body, 'dueAt', a.due_at,
        'doneAt', a.done_at, 'at', a.created_at, 'actor', m.name) order by a.created_at desc, case a.type when 'task' then 0 when 'stage_change' then 1 else 2 end)
      from activities a left join crm_members m on m.email = a.actor where a.lead_id = l.id))
    from leads l where l.id = p_lead);
end $$;

-- The one way to write: what happened, where the sale stands now and what comes next, saved together or not at all.
-- A lead has one next step at most: a contact, a new step or a closed sale completes the one that was open.
create or replace function public.crm_progress(p_actor text, p_lead uuid, payload jsonb)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_type   text := nullif(payload ->> 'type', '');
  v_body   text := nullif(btrim(payload ->> 'body'), '');
  v_next   text := nullif(btrim(payload ->> 'next'), '');
  v_due    date := nullif(payload ->> 'due', '')::date;
  v_stage  text := nullif(payload ->> 'stage', '');
  v_from   pipeline_stages;
  v_to     pipeline_stages;
begin
  perform crm_guard(p_actor);
  p_actor := lower(p_actor);
  perform 1 from leads where id = p_lead for update;
  if not found then raise exception 'lead_not_found' using errcode = 'P0002'; end if;
  select s.* into v_from from pipeline_stages s join leads l on l.stage_id = s.id where l.id = p_lead;
  select s.* into v_to from pipeline_stages s where s.pipeline_id = v_from.pipeline_id and s.key = coalesce(v_stage, v_from.key);
  if v_to.id is null then raise exception 'invalid_stage' using errcode = '22023'; end if;
  if v_type is not null and v_type not in ('note', 'call', 'whatsapp', 'email', 'meeting', 'demo') then raise exception 'invalid_type' using errcode = '22023'; end if;
  if v_type = 'note' and v_body is null then raise exception 'empty_note' using errcode = '22023'; end if;
  if v_to.is_lost and v_to.id <> v_from.id and v_body is null then raise exception 'reason_required' using errcode = '22023'; end if;
  if v_next is not null and v_due is null then raise exception 'due_required' using errcode = '22023'; end if;
  if v_type is null and v_next is null and v_to.id = v_from.id then raise exception 'nothing_to_save' using errcode = '22023'; end if;

  if v_to.is_lost and v_type = 'note' then v_type := null; end if; -- the reason belongs to the closing itself

  if v_type is not null then
    insert into activities (lead_id, type, subject, body, actor, done_at)
    values (p_lead, v_type, case v_type when 'note' then 'Nota' when 'call' then 'Llamada' when 'whatsapp' then 'WhatsApp'
      when 'email' then 'Correo' when 'meeting' then 'Reunión' else 'Demostración' end, v_body, p_actor, now());
  end if;
  if v_to.id <> v_from.id then
    update leads set stage_id = v_to.id where id = p_lead;
    insert into activities (lead_id, type, subject, body, actor, done_at)
    values (p_lead, 'stage_change', v_from.name || ' a ' || v_to.name, case when v_type is null then v_body end, p_actor, now());
  end if;
  if coalesce(v_type, 'note') <> 'note' or v_next is not null or v_to.is_won or v_to.is_lost then
    update activities set done_at = now() where lead_id = p_lead and type = 'task' and done_at is null;
  end if;
  if v_next is not null and not (v_to.is_won or v_to.is_lost) then
    insert into activities (lead_id, type, subject, actor, due_at)
    values (p_lead, 'task', left(v_next, 160), p_actor, (v_due + time '09:00') at time zone 'America/Bogota');
  end if;
  update leads set updated_at = now() where id = p_lead;
end $$;

-- Someone who wrote or called directly, or a new quote for a person already here. Same rules and duplicates as the form.
create or replace function public.crm_create(p_actor text, payload jsonb)
returns uuid language plpgsql security definer set search_path = public, pg_temp as $$
declare v_lead uuid;
begin
  perform crm_guard(p_actor);
  perform create_lead(payload - 'ip_hash');
  select l.id into v_lead from leads l join contacts c on c.id = l.contact_id join pipeline_stages s on s.id = l.stage_id
  where l.product_interest = payload ->> 'product_interest' and not (s.is_won or s.is_lost)
    and case when nullif(btrim(payload ->> 'email'), '') is null then c.email is null and phone_key(c.phone) = phone_key(payload ->> 'phone')
             else lower(c.email) = lower(btrim(payload ->> 'email')) end
  order by l.created_at desc limit 1;
  update activities set actor = lower(p_actor) where lead_id = v_lead and created_at = now(); -- now() is the same for the whole transaction
  -- create_lead drops the fourth request in ten minutes without a word: nobody may walk away with a number that was not stored.
  if not found then raise exception 'too_many' using errcode = '22023'; end if;
  return v_lead;
end $$;

revoke all on function public.crm_guard(text), public.crm_json(text), public.crm_card(public.leads), public.crm_board(text),
  public.crm_lead(text, uuid), public.crm_progress(text, uuid, jsonb), public.crm_create(text, jsonb) from public, anon, authenticated;
grant execute on function public.crm_guard(text), public.crm_create(text, jsonb), public.crm_board(text), public.crm_lead(text, uuid), public.crm_progress(text, uuid, jsonb) to service_role;
