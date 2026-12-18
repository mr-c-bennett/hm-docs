-- Health scrub, step 3 of 3: turn on the nightly clean-up (run only after step 2's dry run looks right).
-- Every night at 08:15 UTC (3:15 AM Toronto in winter, 4:15 AM in summer).
-- Running this again just updates the same job. To stop it: select cron.unschedule('hm-health-scrub');
select cron.schedule('hm-health-scrub', '15 8 * * *', $$select public.hm_health_scrub()$$);
