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
  -- Skip the registrations triggers (moves, merges, MOMENTUM matching, sale alerts): only health fields change.
  -- Done in the dry run too, so a permission problem shows up now, not at night. If it's refused, nothing changes.
  perform set_config('session_replication_role', 'replica', true);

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

  perform set_config('session_replication_role', 'origin', true);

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
