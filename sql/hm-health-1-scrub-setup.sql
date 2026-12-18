-- Health scrub, step 2 of 3: set up the clean-up and DRY RUN it (hm-health-1, Dec 18, 2026).
-- Nothing is scheduled and no health details are removed by this block.
-- 30 days after a program ends, its registrations lose their health details:
--   registrations.medical, form_answers medicalnotes / relevantallergiesorhealthconcerns / detailsabouttheconcerns,
--   original "Allergies" (old sheet import), and the same three answers anywhere inside saved Shopify webhooks.
-- A yes/no mark (registrations.health_noted) keeps the fact that a concern was mentioned.

-- 1. The yes/no mark and when the scrub ran
alter table public.registrations add column if not exists health_noted boolean not null default false;
alter table public.registrations add column if not exists health_scrubbed_at timestamptz;

-- 2. Does an answer actually say something? ("none", "no", "n/a", blanks, false/null/[] don't count)
create or replace function public.hm_health_text(t text)
returns boolean language sql immutable as $$
  select t is not null and btrim(t) <> ''
     and lower(btrim(t)) !~ '^(none|no|nope|n/?a|nil|nothing|no concerns?|none known|false|null|\[\]|\{\}|-+|\.+|0)\.?$'
$$;

-- 3. Blank every {"name": <one of names>, "value": ...} pair anywhere in a JSON document
--    (order line items, refund line items, note attributes), keeping everything else as is.
create or replace function public.hm_blank_named(j jsonb, names text[])
returns jsonb language plpgsql immutable as $$
declare out jsonb;
begin
  if j is null then return null; end if;
  case jsonb_typeof(j)
    when 'object' then
      select coalesce(jsonb_object_agg(k, public.hm_blank_named(v, names)), '{}'::jsonb) into out from jsonb_each(j) e(k, v);
      if (out->>'name') = any(names) and out ? 'value' and coalesce(out->>'value', '') <> '' then
        out := jsonb_set(out, '{value}', '""'::jsonb);
      end if;
      return out;
    when 'array' then
      select coalesce(jsonb_agg(public.hm_blank_named(v, names) order by o), '[]'::jsonb) into out
        from jsonb_array_elements(j) with ordinality a(v, o);
      return out;
    else return j;
  end case;
end $$;

-- 4a. MOMENTUM matching trigger: unchanged, except it stands aside while the health clean-up runs.
create or replace function public.hm_mi_registered()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare pr record; pl record; fam_email text; yr int;
begin
  -- Health clean-up (2026-12-18): only health fields change, so nothing to match
  if coalesce(current_setting('hm.health_scrub', true), '') = 'on' then return new; end if;
  -- Review fix (2026-12-17): a registration that stops being active (cancelled, refunded) undoes the Registered it set
  if tg_op = 'UPDATE' and new.status <> 'active' then
    update momentum_interest set status = 'new', registration_id = null, status_at = now(), status_by = null,
           status_by_name = 'Registration ' || new.status
     where registration_id = new.id;
    return new;
  end if;
  if new.status <> 'active' or new.player_id is null then return new; end if;
  select title, start_date into pr from programs where id = new.program_id;
  if pr.title is null or pr.title !~* 'momentum' or pr.title ~* 'id skate|tryout|try-out|try out' then return new; end if;
  -- the team's season: its start year, else a year in the title like \"Spring 2027\"
  yr := coalesce(extract(year from pr.start_date)::int, nullif(substring(pr.title from 'Spring (20[0-9]{2})'), '')::int);
  if yr is null then return new; end if;
  select first_name, last_name, birth_year, family_id into pl from players where id = new.player_id;
  select lower(email) into fam_email from families where id = pl.family_id;
  update momentum_interest mi set
      status = 'registered', status_at = now(), status_by = null, status_by_name = 'Registration',
      registration_id = new.id,
      player_id = coalesce(mi.player_id, new.player_id),
      family_id = coalesce(mi.family_id, pl.family_id),
      match_state = case when mi.match_state in ('new', 'possible') then 'matched' else mi.match_state end
   where mi.org_id = new.org_id and mi.status <> 'registered' and mi.season = yr
     and (mi.player_id = new.player_id
          or (mi.player_id is null and mi.parent_email = fam_email
              and lower(btrim(mi.first_name)) = lower(btrim(pl.first_name))
              and lower(btrim(mi.last_name)) = lower(btrim(coalesce(pl.last_name, mi.last_name)))
              and mi.birth_year = pl.birth_year));
  return new;
exception when others then
  return new;   -- never let this get in the way of saving an order
end $function$;

-- 4. The clean-up itself. hm_health_scrub(true) = dry run (counts only, changes nothing).
create or replace function public.hm_health_scrub(p_dry_run boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  fa_keys  text[] := array['medicalnotes', 'relevantallergiesorhealthconcerns', 'detailsabouttheconcerns'];
  og_keys  text[] := array['Allergies'];
  wh_names text[] := array['Medical notes', 'Relevant Allergies or Health Concerns?', 'Details about the concerns?'];
  cutoff   date   := current_date - 30;
  n_regs int := 0; n_noted int := 0; n_hooks int := 0;
begin
  -- Tell the MOMENTUM matching trigger to stand aside: only health fields change.
  -- (The other registrations triggers are harmless here: moves and merges re-apply what's already true,
  --  sale alerts only fire for the Shopify receiver, the sheet copy only on a status change.)
  perform set_config('hm.health_scrub', 'on', true);

  create temp table if not exists hm_scrub_regs (id uuid primary key, noted boolean) on commit drop;
  truncate hm_scrub_regs;
  insert into hm_scrub_regs
  select r.id,
         r.health_noted or hm_health_text(r.medical)
         or exists (select 1 from unnest(fa_keys) k where hm_health_text(r.form_answers->>k))
         or exists (select 1 from unnest(og_keys) k where hm_health_text(r.original->>k))
    from registrations r left join programs p on p.id = r.program_id
   where (coalesce(p.end_date, p.start_date) < cutoff
          or (r.program_id is null and r.created_at < now() - interval '1 year'))
     and (r.medical is not null
          or (jsonb_typeof(r.form_answers) = 'object' and r.form_answers ?| fa_keys)
          or (jsonb_typeof(r.original) = 'object' and r.original ?| og_keys));
  select count(*), count(*) filter (where noted) into n_regs, n_noted from hm_scrub_regs;

  -- Saved Shopify webhooks with health answers, once every program on that order is 30+ days over.
  -- Webhooks that match no registration are cleaned after a year.
  create temp table if not exists hm_scrub_hooks (id uuid primary key) on commit drop;
  truncate hm_scrub_hooks;
  insert into hm_scrub_hooks
  select w.id
    from webhook_events w
   where hm_blank_named(w.payload, wh_names) is distinct from w.payload
     and (w.received_at < now() - interval '1 year'
          or (exists (select 1 from registrations r
                       where r.shopify_order_id = coalesce(w.payload->>'order_id', w.payload->>'id'))
              and not exists (select 1 from registrations r join programs p on p.id = r.program_id
                               where r.shopify_order_id = coalesce(w.payload->>'order_id', w.payload->>'id')
                                 and (coalesce(p.end_date, p.start_date) is null
                                      or coalesce(p.end_date, p.start_date) >= cutoff))));
  select count(*) into n_hooks from hm_scrub_hooks;

  if not p_dry_run then
    update registrations r set
      health_noted = s.noted,
      medical = null,
      form_answers = case when jsonb_typeof(r.form_answers) = 'object' then r.form_answers - fa_keys else r.form_answers end,
      original = case when jsonb_typeof(r.original) = 'object' then r.original - og_keys else r.original end,
      health_scrubbed_at = now()
    from hm_scrub_regs s where s.id = r.id;
    get diagnostics n_regs = row_count;

    update webhook_events w set payload = hm_blank_named(w.payload, wh_names)
      from hm_scrub_hooks h where h.id = w.id;
    get diagnostics n_hooks = row_count;
  end if;

  perform set_config('hm.health_scrub', 'off', true);

  return jsonb_build_object(
    'dry_run', p_dry_run,
    'registrations_cleaned', n_regs,
    'of_which_had_a_health_concern', n_noted,
    'shopify_webhooks_cleaned', n_hooks);
end $$;

revoke all on function public.hm_health_scrub(boolean) from public, anon, authenticated;

-- 5. Dry run plus one check: do saved webhooks match registrations by order id?
--    (if order_ids_matching is 0, orders are only cleaned after a year; tell Claude)
select jsonb_build_object(
  'dry_run', public.hm_health_scrub(true),
  'registrations_with_order_id', (select count(*) from registrations where shopify_order_id is not null),
  'order_ids_matching_saved_webhooks', (select count(*) from registrations r where r.shopify_order_id is not null
       and exists (select 1 from webhook_events w where coalesce(w.payload->>'order_id', w.payload->>'id') = r.shopify_order_id))
) as result;
