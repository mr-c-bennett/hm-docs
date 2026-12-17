# Admin panel · START HERE

Lydia's panel for programs, ice paperwork, money, marketing and rinks. Updated in place by the chat that changes it. Condensed Dec 1, 2026 from the old project's docs (sources at the end); carry-over from the Nov 26 build chat merged Dec 1.

## Where it stands
- **Live:** admin.hockeymoves.ca, version **2026-12-03.7** (Jake's own mileage section). Cole to confirm the version in Settings after a refresh.
- **Shipped Dec 17 (2026-12-17.1, PR #17):** Programs › List shows everything added but not on sale yet under its month (pencilled or booked ice with nothing on it, hidden Shopify drafts), each with one next-step tag. The ice drawer has "What the ice is for" while no program is on it. MOMENTUM ID skates make their Shopify draft like a PA Day (birth years, $50, 24 players, 10 goalies, collection picked in Shopify); MOMENTUM team products stay by hand.
- **Shipped Dec 3 (.7, PR #10):** Money › Mileage: a coach with their own rule (Jake) gets a section of their own at the top, made for a phone (Anna adds his trips): his rule, this year's km against the 5,000 km cut-off, days/trips/distance/owed for the shown dates, an always-open "Add a trip" form, his trips with who added them. Other coaches stay in the table ("Details", "+ Trip"); the table total says it leaves out the section above and gives an all-coaches figure. Anna needs a partner login to use it.
- **Shipped Dec 3 (.5, PR #8):** Money › Mileage: each coach can have their own rule (open their Days): every km with no 40 km cut-off, and a second rate after N km a calendar year. Jake: every km, $0.73, then $0.67 after 5,000 km. Trips added by hand (date, reason, from, to, km one way or looked up, there and back) are paid every km and count toward the yearly total. Jake isn't counted in coach pay role counts (owner). SQL hm-admin-26 run Dec 3.
- **Shipped Dec 3 (.4, PR #7):** Money › Costs to run a program has four roles, paid by the hour: Head coach (solo: runs the camp without Jake and does the up-front planning, e.g. jerseys, batteries), Head coach (tandem: alongside Jake), Assistant coach, Coach. Plus hours paid per day, and prep hours × an adjustable wage for each solo head, once per camp week. Money › Mileage pays every coach only the km past a set distance each way (40 km, editable). SQL hm-admin-25 run Dec 3. Solo vs tandem is set per program type, not per program (per-program choice parked).
- **Shipped Dec 3 (.1, PR #4):** Email rinks about ice shows each rink's summer ice tag, has a "Rinks with summer ice" quick pick (and opens with those ticked), and uses Cole and Lydia's fixed email, signed Lydia Bennett, sent as one Gmail email in BCC. Tags checked against town pages Dec 3 (Claude Doc "Summer ice check").
- **Shipped Nov 26:** .1 Paperwork window sign-off · .2 readable side paper, each tab opens its own paper · .3 Paper tray rebuilt. Nothing is half-built; Lydia is using the tray now.
- **Code:** GitHub mr-c-bennett/hm-admin, one big index.html. Netlify site "hockeymoves-admin" deploys on push to main. A draft pull request makes a preview link (deploy-preview-N--hockeymoves-admin.netlify.app).
- **Database:** Supabase hm-roster-live, shared with the coaches app.
- **Helpers:** Gmail Apps Script in info@ (inbox, catch-up, outbox) and the Supabase function inbox-receive. Project copies may be behind the live ones.
- **Roll back:** Netlify › hockeymoves-admin › Deploys › an earlier deploy (from .3, that's 2026-11-26.2) › Publish deploy. Or revert commits on main.
- **Lydia's safety net:** Unfile in "Recently filed" under the Paper tray.

## What the panel is for (Cole's north star)
**Less admin, fewer errors, better decisions.** Nothing falls through the cracks. Paperwork first: registration numbers and ad results wait until paperwork is sorted.
- **Anyone can run it.** Cole, Lydia or a future admin hire. Nothing lives only in one person's head.
- **Every program proves three things: Booking, Insurance, Payment.**
- **Two places for paperwork.** The **Paper tray** is the in-box: filing a paper there is the sign-off. The **Paperwork window** on each program is the dashboard ("✓ Paperwork done · good to go" or "N of 3 proven").
- **Papers hang on the ice booking, not the program.** One contract can cover several programs. Once filed, a paper never waits "in limbo" in the tray.
- **Papers come in through the tray only.** The Paperwork window shows papers; it doesn't attach them.
- **The panel coordinates; other tools do their own jobs.** Shopify takes payments and refunds, Gmail sends.

## Rules (settled the hard way)
- **The panel only suggests what the paper itself shows**, and says why in green (an amount that matches, a number on file, ice dates). Never a guess from the sender, the subject, the file name or "only booking coming up". A false ✓ is the worst error it can make.
- **Three kinds of ✓:** proven by the rink's paper (solid ✓, e.g. the rink's confirmation) · our own evidence, like our signed-and-sent copy (dashed ✓, "rink hasn't confirmed") · signed off with no paper (grey, listed in Settings › Owner's checks).
- **The tray card asks, in order:** What's it about? (Booking · Insurance · Payment · Something else) → Which program? → one button that names the action. Answers are selections, not typing. (Nov 26)
- **Keep for later** puts the paper back in its own place in the pile.
- **A tap of Paid with no receipt** shows amber with the person's name and date, never green.
- **Facts, not advice.** Buttons say exactly what they do ("Attach to PA Day and 1 other program").
- **Plain words:** "What we owe" / "Proof we've paid"; Invoice and Receipt for the papers; "prove".
- **Programs are made in the panel** (it makes the Shopify draft); publishing stays in Shopify. Coaches are added in HM Roster, not here.
- **MOMENTUM is the exception: its Shopify products are made by hand.** One team registration covers two tournaments and about 8 development skates, not one rink week, so no single ice booking can make its draft. Ice marked MOMENTUM says "MOMENTUM products are made separately" (Cole, Dec 17).
- **Never commit rink papers to the repo** (it deploys publicly). No customer or kids' data in chats.
- **Shared readers** the coaches app depends on: hm_program_ice(), hm_goalie_pool(), hm_payments_owed(), hm_staff_extras(). Don't change them without the Roster App work.

## How we build
Sketch or mock up first (today's screen beside the proposed one, phone and computer) → build → preview link → Cole clicks through → independent reviewer → fixes → Cole says **"ship it"** → push to main. At most one release a day unless Cole calls it. SQL is pasted and run by Cole. Push back when Cole drifts into feature packing.

## Next, in order
1. **A week of Lydia using the tray.** Don't change it; note where she hesitates.
2. **Papers for programs not made yet:** tray option "Program not made yet", and "Make the program ›" on the ice-with-no-program row on Programs.
3. ~~Summer ice mark and the summer ice email~~ Done Dec 3. Next: show each rink's ice-out and ice-back-in dates on its profile and in the email window (playbook fields, no SQL), filled from the rinks' replies.
4. **Untangle the filing engine** under the tray (tests first, Cole around). Every review found spots where the new card and the old engine disagree.
5. **Audit the booking details screen.** Known bug: it shows a red "No record of payment" for Gravenhurst, which auto-charges.
6. **Audit Programs:** one status and one next thing per row; red only for first ice within 7 days and not good to go.
7. **Sign-off part 3:** a switcher for the other papers on a proof, "Download all" for one program, "Yes, I signed it", retire the old review page and Documents.
8. **Later:** the do-by timeline (start as a season playbook doc), the numbers, money page audit (season receipts for the accountant).

## Open decisions for Cole
- Should an invoice-proven booking show as confirmed to coaches? (Needs SQL; leaning yes.)
- On a computer, should the Paperwork window open with the Booking paper already beside it?
- The rest of the studs pass: list the remaining screens; Cole marks keep / cut / merge.
- "TEST Cole" rink still in the rink list: turn it off if it's only a test.

## Known infrastructure gotchas
- Supabase returns at most 1,000 rows per request (programs went missing once).
- Storage read rules can silently block files or logins (the insurance certificate once; fixed by SQL step hm-admin-24).
- Lydia's Portage email is invisible to the panel: all rink paperwork goes through info@.
- Previews run on real data: filing a paper on a preview really files it.
- Every review found bugs where the tray card and the old filing engine disagree: review before every release.
- The date reader sometimes catches only the first date on a paper.
- Mockups: design canvas https://claude.ai/artifact/6HhR3dcHWWZEGi9f5nZHwJ

## Sources (old project "Hockey Moves Digital")
claude/hm-admin-what-the-panel-is-for.md · claude/hm-admin-handoff-2026-11-26.md · claude/hm-admin-tray-round3.md · claude/hm-project-briefing-2026-11-30.md · claude/PM-BOARD.md (release log) · claude/hm-bills-and-receipts-plan.md · claude/hm-money-table-2026-11-25.md · claude/hm-summer-ice-rinks.md · SQL steps hm-admin-1…24 (listed in SQL-LOG.md)
