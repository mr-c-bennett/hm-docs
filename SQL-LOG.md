# Hockey Moves · SQL log

One line per SQL file, oldest first. The files themselves are in claude/code/ in the old project "Hockey Moves Digital" (the archive). Every file runs in Supabase → hm-roster-live → SQL Editor, and Cole runs them all.
Written 2026-12-01 from the PM boards, status docs and file headers. "Run" means a doc records it as run. "Probably run" means later releases depend on it but no doc says so. "Unknown" means it needs checking.

**Plan (Dec 1):** export the database's current structure from Supabase once, at the computer. That one file replaces the build steps below for any rebuild. Then this log plus the export replace the separate SQL files, except the reusable tools.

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
| Oct 22 | hm-app-1-access.sql | First app access rules | Probably run |
| Oct 22 | hm-app-2-clear-test-checkins.sql | Clears test check-ins (one-off) | Probably run |
| Oct 23 | hm-full-import.sql | Full sheet import (all past seasons) | Run |
| Oct 23 | hm-link-sessions.sql | Joins same-day age splits into one roster | Probably run |
| Oct 23 | hm-programs-auto.sql | Programs made automatically from orders | Probably run |
| Oct 23 | hm-staff.sql | Staff logins; coaches see only the programs a partner switches on | Run |
| Oct 23 | hm-notes-fixes.sql | Coaches fix parent contacts and jersey sizes (logged); comments that follow a player | Probably run |
| Oct 23 | hm-schedules.sql | Schedule tab times | Probably run |
| Oct 23 | hm-lineup.sql | Lineup tab: teams and groups | Probably run |
| Oct 23 | hm-ice-contracts.sql | Early ice contracts in the coaches app (replaced by admin step 4) | Probably run |
| Oct 23 | hm-me.sql | Me page | Probably run |
| Oct 23 | hm-fix-coldwater.sql | One-off: Coldwater 5-week dates and roster joined | Run |
| Oct 24 | hm-head-coach-staff.sql | Head coach role | Probably run |
| Oct 24 | hm-agreements-2.sql | First agreement drafts (switched off Nov 24) | Probably run |
| Oct 24 | hm-lineup-2.sql | Pinnies and saved lineups | Probably run |
| Oct 24 | hm-first-aid.sql | First Aid tracking for staff | Probably run |
| Oct 25 | hm-test-order-check.sql | Read-only: lists test-form orders | Check only |
| Oct 25 | hm-test-order-cleanup.sql | Removes test orders | Probably run |
| Oct 26 | hm-momentum-picks.sql | MOMENTUM draft picks | Probably run |
| Oct 26 | hm-merge-1-review.sql | Duplicate kids: builds the review list | Run |
| Oct 26 | hm-merge-2-merge.sql | Duplicate kids: merges approved pairs | Run |
| Oct 26 | hm-permissions.sql | Only partners put coaches on programs | Run |
| Oct 27 | hm-checkin-fixes.sql | Check-in fixes from the Oct 26 assessment | Probably run |
| Oct 27 | hm-momentum-access.sql | "Builds MOMENTUM teams" switch per person | Run |
| Oct 28 | hm-ice-history.sql | Past ice loaded for the admin panel | Unknown |
| Oct 28 | hm-shopify-pushes.sql | Shopify product drafts from the panel | Probably run |
| Oct 31 | hm-mileage.sql | Coach mileage | Probably run |
| Nov 4 | hm-notifications.sql | Partner alerts (new registrations, cancellations) | Run |
| Nov 4 | hm-notifications-2.sql | Alerts for coaches; added-to-a-program pings | Run |
| Nov 4 | hm-security-fixes-1.sql | Security sweep fixes | Probably run |
| Nov 4 | hm-error-log.sql | App error log and "App problems" alert | Probably run |
| Nov 4 | hm-tags.sql | Tags and follow-ups on players' comments | Probably run |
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
| Nov 24 | hm-headshots.sql | Staff headshots; reader hm_staff_extras() (shared) | Probably run |

## Admin panel
| Date | File | What it did | Status |
| --- | --- | --- | --- |
| Oct 29 | hm-admin-1-database.sql | Admin panel tables | Run |
| Oct 29 | hm-admin-2-inbox-health.sql | Gmail inbox and System health | Run |
| Oct 29 | hm-admin-2b-practice.sql | Practice run (feature since removed) | Run |
| Oct 29 | hm-admin-2c-given-back.sql | Ice given back | Probably run |
| Oct 29 | hm-admin-3-sync.sql | Sync | Probably run |
| Oct 29 | hm-nov20-readiness.sql | Check before the Nov 20 PA Days | Check only |
| Oct 30 | hm-admin-2d-simple.sql | Simpler ice pipeline | Probably run |
| Oct 30 | hm-admin-2e-pipeline.sql | Ice pipeline | Probably run |
| Oct 30 | hm-admin-2f-official.sql | "Official" ice step | Probably run |
| Nov 14 | hm-admin-4-contracts.sql | Contracts and payments; reader hm_program_ice() (shared) | Run |
| Nov 14 | hm-admin-5-suggestions.sql | Gmail suggestions; script heartbeats | Run |
| Nov 14 | hm-admin-6-health-rules.sql | Program health rules | Run |
| Nov 19 | hm-admin-7-moves.sql | Move a player to another program | Run |
| Nov 20 | hm-admin-8-contract-chase.sql | Updated contracts the rink owes | Unknown |
| Nov 20 | hm-admin-9-rink-owner.sql | Rink owner names for insurance | Run |
| Nov 21 | hm-admin-10-summer-ice.sql | Summer ice per rink; owner names | Run |
| Nov 21 | hm-admin-11-certificate-read.sql | Certificate readable by ice managers | Unknown |
| Nov 21 | hm-admin-12-owner-names.sql | Georgina, Parry Sound, Seguin owner names | Unknown |
| Nov 21 | hm-admin-13-catchup.sql | Gmail catch-up; certificate-sent tracking | Run |
| Nov 21 | hm-admin-14-sign-send.sql | Sign and send outbox | Run |
| Nov 22 | hm-admin-15-summer-rinks.sql | 7 summer-ice rinks added | Run |
| Nov 23 | hm-admin-16-request-dates.sql | Summer request open dates | Run |
| Nov 24 | hm-admin-18-review.sql | Paperwork review column | Unknown |
| Nov 24 | hm-admin-19-new-programs.sql | Programs exist before their first order | Run |
| Nov 24 | hm-admin-20-rink-playbooks.sql | Rink playbook cards | Unknown |
| Nov 25 | hm-admin-21-unfile.sql | Unfile a paper (per-filing record) | Unknown |
| Nov 25 | hm-admin-22-no-names-login.sql | Claude test login | Not run (dropped) |
| Nov 25 | hm-claude-login-check.sql | Claude test login check | Not run (dropped) |
| Nov 25 | hm-claude-login-make.sql | Claude test login | Not run (dropped) |
| Nov 25 | hm-marketing-check.sql | Check: Meta numbers for the Marketing tab | Run |
| Nov 25 | hm-admin-23-tray-accuracy.sql | Tracks how often the tray's suggestion was right | Unknown |
| Nov 26 | hm-admin-24-cert-read-admins.sql | Admins can open the insurance certificate | Run |

## Ads
| Date | File | What it did | Status |
| --- | --- | --- | --- |
| Nov 14 | hm-ad-spend.sql | Ad spend tables and marketing summary | Probably run (spend syncs) |
| Nov 14 | hm-ad-match-1.sql | Ad spend matched to programs, part 1 | Probably run |
| Nov 24 | hm-ad-match-2.sql | Last season's campaigns matched | Unknown |
| Nov 24 | hm-ad-match-3.sql | Ad matching, part 3 | Unknown |

## To check at the computer
The "Unknown" rows. One quick query in the SQL Editor can confirm most of them by checking whether each column or table exists. Ask the PM chat for it.
