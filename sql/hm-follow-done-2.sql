-- Follow-up done alert, part 2 of 2 (Dec 27, 2026). Run this BEFORE deploying the new notify function (then nothing is lost in between).
-- 1) the once-a-minute flush also wakes the notify function when a "done" ping is owed
CREATE OR REPLACE FUNCTION public.hm_notify_flush()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare u text; s text;
begin
  if not exists (select 1 from staffing_changes where created_at < now() - interval '50 seconds')
     and not exists (select 1 from staff_items where pinged_at is null and created_at < now() - interval '20 seconds')
     and not exists (select 1 from staff_items where kind = 'follow' and done_at is not null and done_pinged_at is null and done_at < now() - interval '20 seconds') then return; end if;
  select value into u from app_secrets where key = 'notify_url';
  select value into s from app_secrets where key = 'notify_secret';
  if u is null or s is null then return; end if;
  perform net.http_post(url := u, body := jsonb_build_object('action', 'flush'),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-hm-notify', s), timeout_milliseconds := 5000);
exception when others then
  return;
end $function$;

-- 2) ticking: undo + tick again no longer owes a second ping
CREATE OR REPLACE FUNCTION public.hm_item_done(p_id uuid, p_done boolean DEFAULT true, p_at timestamp with time zone DEFAULT NULL::timestamp with time zone)
 RETURNS staff_items
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare i staff_items; who text;
begin
  select * into i from staff_items where id = p_id;
  if i.id is null or not (i.user_id = auth.uid() or i.created_by = auth.uid() or is_admin()) or not can_see_player(i.player_id) then
    raise exception 'That isn''t yours to tick.';
  end if;
  select full_name into who from staff where user_id = auth.uid();
  update staff_items set
    done_at = case when p_done then least(coalesce(p_at, now()), now()) end,
    done_by = case when p_done then auth.uid() end,
    done_by_name = case when p_done then who end,
    seen_at = coalesce(seen_at, now()),
    -- null = the giver is owed a "done" ping (follow-ups ticked by someone else). Once pinged (or self-ticked) it stays set,
    -- so undo + tick again never pings twice (review fix, Dec 27)
    done_pinged_at = case when not p_done then i.done_pinged_at
                          when i.done_at is not null then i.done_pinged_at
                          when i.done_pinged_at is not null then i.done_pinged_at
                          when i.kind = 'follow' and i.created_by is not null and i.created_by <> auth.uid() then null
                          else now() end
  where id = p_id returning * into i;
  return i;
end $function$;

-- 3) switch the alert type on: it shows in Me › Notifications (on by default)
update notification_types set active = true where key = 'follow_done';
