-- Follow-up done alert, part 1 of 2 (Dec 27, 2026). Safe to run on its own:
-- nothing is sent until part 2 updates the notify function.
-- 1) remembers which ticked follow-ups still owe the giver a "done" ping
alter table staff_items add column if not exists done_pinged_at timestamptz;
update staff_items set done_pinged_at = coalesce(done_at, now()) where done_at is not null and done_pinged_at is null;   -- old ticks never ping

-- 2) the alert type, switched off until part 2
insert into notification_types (key, label, description, audience, default_on, sort, active)
select 'follow_done', 'Your follow-ups are done', 'Someone ticks a follow-up you gave them.', 'staff', true,
       coalesce((select sort from notification_types where key = 'follow_up'), 0) + 1, false
where not exists (select 1 from notification_types where key = 'follow_done');

-- 3) ticking: same as before, plus marks a ping as due when someone other than the giver ticks it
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
    -- null = the giver is owed a "done" ping (follow-ups only, ticked by someone else); undo or self-tick = nothing owed
    done_pinged_at = case when not p_done then now()                        -- undone: nothing owed
                          when i.done_at is not null then i.done_pinged_at    -- ticked again: leave as it was
                          when i.kind = 'follow' and i.created_by is not null and i.created_by <> auth.uid() then null   -- giver is owed a ping
                          else now() end                                      -- ticked your own: nothing owed
  where id = p_id returning * into i;
  return i;
end $function$;
