# Hockey Moves · SQL log

One line per SQL file, oldest first. The files themselves are in claude/code/ in the old project "Hockey Moves Digital" (the archive). Every file runs in Supabase → hm-roster-live → SQL Editor, and Cole runs them all.
Written 2026-12-01 from the PM boards, status docs and file headers. "Run" means a doc records it as run. "Probably run" means later releases depend on it but no doc says so. "Unknown" means it needs checking.

**Structure export (Dec 1):** db/schema-2026-12-01.md, with the raw export in db/raw/. It replaces the build steps below for any rebuild; this log plus the export replace the separate SQL files, except the reusable tools. "Run (in Dec 1 export)" means the step's tables, columns or rules are in that export.

## Reusable tools (keep)
| File | What it does |
| --- | --- |
| hm-test-checkin-setup.sql | Adds "TEST · Check-in practice" with 6 made-up kids for a two-phone rehearsal |
| hm-test-checkin-restart.sql | Fresh practice session; clears today's practice check-ins |
| hm-test-checkin-cleanup.sql | Removes the practice program |
| hm-security-check.sql | Lists access rules and what the public key can reach |
| hm-admin-17-inbox-check.sql | Counts emails and papers the Gmail script brought in, and what wasn't placed |

## Coaches app and shared database
| Date | File | What it did | Status |
| --- | --- | --- | --- |
| Oct 21 | hm-stage0-database.sql | First database: programs, families, players, registrations | Run |
| Oct 21 | hm-stage0-roster.sql | Roster and check-in tables | Run |
| Oct 22 | hm-import-1-prepare.sql | Sheet import step 1: holding table and age → birth year rule | Run |
| Oct 22 | hm-import-2-preview.sql | Import step 2: preview | Run |
| Oct 22 | hm-import-3-import.sql | Import step 3: imports upcoming sheet rows | Run |
| Oct 22 | hm-import-4-review.sql | Import step 4: review | Run |
| Oct 22 | hm-import-5-cleanup.sql | Import step 5: empties and removes the holding table | Run |
| Oct 22 | hm-app-1-access.sql | First app access rules | Run (in Dec 1 export) |
| Oct 22 | hm-app-2-clear-test-checkins.sql | Clears test check-ins (one-off) | Probably run |
| Oct 23 | hm-full-import.sql | Full sheet import (all past seasons) | Run |
| Oct 23 | hm-link-sessions.sql | Joins same-day age splits into one roster | Run (in Dec 1 export) |
| Oct 23 | hm-programs-auto.sql | Programs made automatically from orders | Run (in Dec 1 export) |
| Oct 23 | hm-staff.sql | Staff logins; coaches see only the programs a partner switches on | Run |
| Oct 23 | hm-notes-fixes.sql | Coaches fix parent contacts and jersey sizes (logged); comments that follow a player | Run (in Dec 1 export) |
| Oct 23 | hm-schedules.sql | Schedule tab times | Run (in Dec 1 export) |
| Oct 23 | hm-lineup.sql | Lineup tab: teams and groups | Run (in Dec 1 export) |
| Oct 23 | hm-ice-contracts.sql | Early ice contracts in the coaches app (replaced by admin step 4) | Run (in Dec 1 export) |
| Oct 23 | hm-me.sql | Me page | Run (in Dec 1 export) |
| Oct 23 | hm-fix-coldwater.sql | One-off: Coldwater 5-week dates and roster joined | Run |
| Oct 24 | hm-head-coach-staff.sql | Head coach role | Run (in Dec 1 export) |
| Oct 24 | hm-agreements-2.sql | First agreement drafts (switched off Nov 24) | Run (in Dec 1 export) |
| Oct 24 | hm-lineup-2.sql | Pinnies and saved lineups | Run (in Dec 1 export) |
| Oct 24 | hm-first-aid.sql | First Aid tracking for staff | Run (in Dec 1 export) |
| Oct 25 | hm-test-order-check.sql | Read-only: lists test-form orders | Check only |
| Oct 25 | hm-test-order-cleanup.sql | Removes test orders | Probably run |
| Oct 26 | hm-momentum-picks.sql | MOMENTUM draft picks | Run (in Dec 1 export) |
| Oct 26 | hm-merge-1-review.sql | Duplicate kids: builds the review list | Run |
| Oct 26 | hm-merge-2-merge.sql | Duplicate kids: merges approved pairs | Run |
| Oct 26 | hm-permissions.sql | Only partners put coaches on programs | Run |
| Oct 27 | hm-checkin-fixes.sql | Check-in fixes from the Oct 26 assessment | Probably run |
| Oct 27 | hm-momentum-access.sql | "Builds MOMENTUM teams" switch per person | Run |
| Oct 28 | hm-ice-history.sql | Past ice loaded for the admin panel | Unknown (data; check query in db/schema-2026-12-01.md) |
| Oct 28 | hm-shopify-pushes.sql | Shopify product drafts from the panel | Run (in Dec 1 export) |
| Oct 31 | hm-mileage.sql | Coach mileage | Run (in Dec 1 export) |
| Nov 4 | hm-notifications.sql | Partner alerts (new registrations, cancellations) | Run |
| Nov 4 | hm-notifications-2.sql | Alerts for coaches; added-to-a-program pings | Run |
| Nov 4 | hm-security-fixes-1.sql | Security sweep fixes | Probably run |
| Nov 4 | hm-error-log.sql | App error log and "App problems" alert | Run (in Dec 1 export) |
| Nov 4 | hm-tags.sql | Tags and follow-ups on players' comments | Run (in Dec 1 export) |
| Nov 4 | hm-security-fixes-2.sql | Public key locked down (only the waiver check and error log) | Run Nov 11 |
| Nov 5 | hm-extend-oro-medonte.sql | One-off: Oro-Medonte program extended to Nov 17 | Run Nov 11 |
| Nov 7 | hm-waiver.sql | Insurance seasons and the waiver step | Run |
| Nov 9 | hm-sale-source.sql | Sale source and amount paid on registrations | Run (live Nov 8) |
| Nov 9 | hm-sales-by-source.sql | Partners-only sales reader; sale fields hidden from coaches | Run |
| Nov 9 | hm-waiver-2.sql | Waiver timing columns; final agreements version | Run |
| Nov 10 | hm-sales-by-source-2.sql | Sales by source, part 2 | Run Nov 11 |
| Nov 10 | hm-iplay-1.sql | iPlay waiver check and reminder tables | Run |
| Nov 10 | hm-waiver-3.sql | Waiver step 3 | Run |
| Nov 10 | hm-iplay-2.sql | Reminder schedule: one email + one day-before | Run Nov 11 |
| Nov 12 | hm-check-sale-alerts.sql | One-off check on sale alerts | Check only |
| Nov 15 | hm-check-missing-names.sql | One-off check: registrations missing a name | Check only |
| Nov 19 | hm-move-3852.sql | One-off: moved one order's two players to another program | Run |
| Nov 20 | hm-goalie-finder.sql | Find a goalie: reader hm_goalie_pool() (shared) | Run Nov 19 |
| Nov 23 | hm-demo-export.sql | Export for the demo site | Unknown |
| Nov 24 | hm-agreement-general-v2.sql | Coaching agreement v2 (replaced by v2b) | Run |
| Nov 24 | hm-agreement-general-v2b.sql | Coaching agreement v2, final wording (live text) | Run |
| Nov 24 | hm-payment-owed.sql | Payment owed fields; reader hm_payments_owed() (shared) | Run |
| Nov 24 | hm-link-balance-orders.sql | One-off: linked pay-later orders to their kid | Run |
| Nov 24 | hm-other-certs.sql | Optional coaching certifications | Probably run |
| Nov 24 | hm-headshots.sql | Staff headshots; reader hm_staff_extras() (shared) | Run (in Dec 1 export) |

## Admin panel
| Date | File | What it did | Status |
| --- | --- | --- | --- |
| Oct 29 | hm-admin-1-database.sql | Admin panel tables | Run |
| Oct 29 | hm-admin-2-inbox-health.sql | Gmail inbox and System health | Run |
| Oct 29 | hm-admin-2b-practice.sql | Practice run (feature since removed) | Run |
| Oct 29 | hm-admin-2c-given-back.sql | Ice given back | Run (in Dec 1 export) |
| Oct 29 | hm-admin-3-sync.sql | Sync | Run (in Dec 1 export) |
| Oct 29 | hm-nov20-readiness.sql | Check before the Nov 20 PA Days | Check only |
| Oct 30 | hm-admin-2d-simple.sql | Simpler ice pipeline | Run (in Dec 1 export) |
| Oct 30 | hm-admin-2e-pipeline.sql | Ice pipeline | Run (in Dec 1 export) |
| Oct 30 | hm-admin-2f-official.sql | "Official" ice step | Run (in Dec 1 export) |
| Nov 14 | hm-admin-4-contracts.sql | Contracts and payments; reader hm_program_ice() (shared) | Run |
| Nov 14 | hm-admin-5-suggestions.sql | Gmail suggestions; script heartbeats | Run |
| Nov 14 | hm-admin-6-health-rules.sql | Program health rules | Run |
| Nov 19 | hm-admin-7-moves.sql | Move a player to another program | Run |
| Nov 20 | hm-admin-8-contract-chase.sql | Updated contracts the rink owes | Run (in Dec 1 export) |
| Nov 20 | hm-admin-9-rink-owner.sql | Rink owner names for insurance | Run |
| Nov 21 | hm-admin-10-summer-ice.sql | Summer ice per rink; owner names | Run |
| Nov 21 | hm-admin-11-certificate-read.sql | Certificate readable by ice managers | Run (in Dec 1 export) |
| Nov 21 | hm-admin-12-owner-names.sql | Georgina, Parry Sound, Seguin owner names | Unknown (data; check query in db/schema-2026-12-01.md) |
| Nov 21 | hm-admin-13-catchup.sql | Gmail catch-up; certificate-sent tracking | Run |
| Nov 21 | hm-admin-14-sign-send.sql | Sign and send outbox | Run |
| Nov 22 | hm-admin-15-summer-rinks.sql | 7 summer-ice rinks added | Run |
| Nov 23 | hm-admin-16-request-dates.sql | Summer request open dates | Run |
| Nov 24 | hm-admin-18-review.sql | Paperwork review column | Run (in Dec 1 export) |
| Nov 24 | hm-admin-19-new-programs.sql | Programs exist before their first order | Run |
| Nov 24 | hm-admin-20-rink-playbooks.sql | Rink playbook cards | Run (in Dec 1 export) |
| Nov 25 | hm-admin-21-unfile.sql | Unfile a paper (per-filing record) | Run (in Dec 1 export) |
| Nov 25 | hm-admin-22-no-names-login.sql | Claude test login | Not run (dropped) |
| Nov 25 | hm-claude-login-check.sql | Claude test login check | Not run (dropped) |
| Nov 25 | hm-claude-login-make.sql | Claude test login | Not run (dropped) |
| Nov 25 | hm-marketing-check.sql | Check: Meta numbers for the Marketing tab | Run |
| Nov 25 | hm-admin-23-tray-accuracy.sql | Tracks how often the tray's suggestion was right | Run (in Dec 1 export) |
| Nov 26 | hm-admin-24-cert-read-admins.sql | Admins can open the insurance certificate | Run |
| Dec 3 | hm-admin-25-coach-roles.sql (project files coach-pay/) | Solo head coach, hours per day, solo prep (cost_settings); mileage distance, default 40 km each way (admin_settings) | Run (Dec 3) |
| Dec 3 | hm-admin-26-mileage-rules-trips.sql (project files coach-pay/) | Each coach's own mileage rule (staff.km_rule, km_rate_after, km_tier_km); table mileage_trips (partners only) | Run (Dec 3) |
| Dec 27 | sql/hm-follow-done-1.sql | staff_items.done_pinged_at (null = the giver is owed a "follow-up done" ping); alert type follow_done (off); hm_item_done marks it | Run Dec 27 |
| Dec 27 | sql/hm-follow-done-2.sql | hm_notify_flush also wakes notify for owed done pings; hm_item_done: undo + re-tick never pings twice; follow_done switched on. Run before deploying scripts/notify/index.ts | Not run yet |

## Ads
| Date | File | What it did | Status |
| --- | --- | --- | --- |
| Nov 14 | hm-ad-spend.sql | Ad spend tables and marketing summary | Run (in Dec 1 export) |
| Nov 14 | hm-ad-match-1.sql | Ad spend matched to programs, part 1 | Run (in Dec 1 export) |
| Nov 24 | hm-ad-match-2.sql | Last season's campaigns matched | Probably run (data; check query in db/schema-2026-12-01.md) |
| Nov 24 | hm-ad-match-3.sql | Ad matching, part 3 | Unknown |

## Privacy
| Date | File | What it did | Status |
| --- | --- | --- | --- |
| Dec 18 | sql/hm-health-1-scrub-setup.sql | Adds registrations.health_noted + health_scrubbed_at and hm_health_scrub(): blanks health details 30 days after a program ends (medical, 3 form answers, original "Allergies", the same answers in webhook_events), keeps the yes/no mark. Ends with a dry run | Run Dec 18 (dry run: 1,430 regs, 82 with a concern, 26 webhooks) |
| Dec 18 | sql/hm-health-2-scrub-schedule.sql | pg_cron job hm-health-scrub, nightly 08:15 UTC | Run Dec 18 (job 4) |

## To check at the computer
- hm-admin-12, hm-ice-history, hm-ad-match-2 changed data, not structure: the read-only check query in db/schema-2026-12-01.md answers them.
- hm-ad-match-3 and hm-demo-export: the export can't tell. The file headers in the archive would.
