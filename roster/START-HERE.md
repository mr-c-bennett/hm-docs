# Coaches app (HM Roster) · START HERE

The app coaches use at the rink: rosters, check-in, agreements, finding goalies, MOMENTUM teams. Condensed Dec 1, 2026 from the old project's docs (sources at the end). Updated in place by the chat that changes it.

## Where it stands
- **Live:** coach.hockeymoves.ca, version **.39** (Nov 24). Installable on the home screen; check-in works offline.
- **Demo:** hmroster-demo.netlify.app (access code 55555), made-up data.
- **Code:** GitHub mr-c-bennett/hm-roster. Netlify site "hmroster". Pushed only after Cole says "ship it". **Preview:** always preview--hmroster.netlify.app, built from the `preview` branch (Cole stays logged in).
- **Database:** Supabase hm-roster-live, shared with the admin panel. Functions: notify, invite-staff, shopify-orders (the order receiver, owned by the registration work).

## What coaches see
- Their programs and rosters only. Partners see everything.
- **Check-in and roll call** (never locks; late kids show "Late · call parent"). The waiver step comes first: unsigned players get a QR code for the parent.
- **Player pages:** medical (red when there's a concern), contacts (head coaches and partners), live waiver status, past programs.
- **Ice status** from the database: "✓ Ice booked" (contract signed and sent back), "Ice being booked", "Contract being updated with the rink".
- **Find a goalie** (partners and head coaches): ranks past goalies by age, then town, then distance.
- **MOMENTUM:** prospects, flags ("Flagged by me / by any coach / In the draft"), draft picks, invite and welcome letters.
- **Staff:** coaching agreement v2 signed on the Me page (4 steps, finger signature, PDF); headshots; phone and emergency contact; optional certifications partners approve; a safety refresher at a coach's first check-in of a program.
- **$ OWED** on pay-later families (partners and head coaches only); clears when Shopify marks the order paid.
- **Sale alerts** and sales by source (partners).

## Rules it lives by
- Kids' data never goes into Claude chats: counts, towns and dates only. SQL results given to Cole avoid player names.
- Anything the public website calls without signing in needs an explicit grant (the public key can only report an app error and check the waiver step).
- Coaches see only the programs a partner switched on for them. People are switched off, never deleted (deleting a login deletes their signed agreements).
- Coaches never see payments.
- **Feature gate:** for every new feature, push back on whether it's worth it and name the tier (display / new data / hard: offline, permissions, notifications, money). Flag anything that could break the app mid-season. **Summer is when it can't break.**
- Bundle releases to save Netlify credits.

## Checks on every release
- Privacy check as a coach, a head coach and a partner: nobody sees kids, parents, money or staff details they shouldn't.
- Core still works: check-in and check-out, roll call, offline, the update bar.
- Monthly with Cole: run claude/code/hm-security-check.sql (read-only), review leftover test data and whether each feature still earns its place.

## Before summer
- A test copy of the app on a separate test database (needs the Supabase structure export).
- Error logging is in (app_errors and "App problems" in the admin panel).
- June rehearsal on real phones with the check-in practice kit (see SQL-LOG.md, reusable tools).

## Parked ideas
Hide cancelled programs from coaches · who sees programs with no sales yet (partners and Jake: all live ones; other coaches: about 2 weeks before) · weekly coach invoices through the app (next after the agreement) · a Training tab · summer and head coach agreements (Cole + Jake) · partner ping when a program starts after the insurance season ends.

## Sources (old project "Hockey Moves Digital")
claude/hm-roster-requirements.md (the full spec: player profiles, lineup, schedule, groups, jerseys) · claude/hm-project-briefing-2026-11-30.md §2 · claude/PM-BOARD.md · claude/hm-maintenance.md · claude/hm-security-review-2026-11-04.md · claude/hm-data-fields.md · claude/hm-momentum-2027.md · claude/hm-momentum-sales-plan.md · claude/hm-goalie-pool.md · claude/hm-pay-later-orders.md
