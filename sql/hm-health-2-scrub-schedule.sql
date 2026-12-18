-- Health scrub, step 3 of 3: turn on the nightly clean-up (hm-health-2, Dec 18, 2026).
-- Every night at 08:15 UTC (3:15 AM Toronto in winter, 4:15 AM in summer). First run: tonight.
-- Running this again just updates the same job. To stop it: select cron.unschedule('hm-health-scrub');
select cron.schedule('hm-health-scrub', '15 8 * * *', $$select public.hm_health_scrub()$$);

-- Last look: programs the clean-up will treat as over that have NO end date (it uses the start date).
-- If any of these is still running (a season or a weekly series), tell Claude before tonight.
select p.title, p.start_date, count(r.id) as registrations
from programs p join registrations r on r.program_id = p.id
where p.end_date is null and p.start_date < current_date - 30
group by p.id, p.title, p.start_date
order by p.start_date desc;
