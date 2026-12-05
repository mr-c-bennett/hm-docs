# Registration form + iPlay waiver · START HERE

Everything a parent touches when registering, plus the Shopify → database pipe. Condensed Dec 1, 2026 from the old project's docs (sources at the end). Updated in place by the chat that changes it.

## Where it stands
- **Live:** the registration form on every Shopify program page (products tagged `hm-form`, plus `hm-jersey` / `hm-10-14` / `hm-momentum` where needed). Optionize is gone.
- **Form code:** Shopify theme snippet `hm-registration` (project copy: claude/code/hm-registration.liquid in the old project). It's pasted in Shopify's code editor and placed with a Custom Liquid block. **Not in GitHub.** The publishable key is never stored in the copy; the paste-ready version with the key is the artifact "HM registration form snippet".
- **First ad click:** theme snippet `hm-first-click` (live Nov 25). It keeps a family's first tagged visit for 30 days so ad sales are credited even when they come back through Google.
- **Order receiver:** Supabase function `shopify-orders`. It saves form answers, sale source, amount paid, payment owed and waiver confirmations. Its copy in the old project may be behind the live one (it was redeployed Nov 24 and Nov 25).
- **Backup order sheet** "HM Backup Order Log" in the info@ Drive, fed by Shopify Flow. **Not tested yet.**

## The form (decided)
- **30–60 seconds.** Questions only where they apply. Parent name, email and phone come from Shopify checkout (it autofills).
- Page order: Player → Safety and pick-up → Your details → Gear → **Season sign-off** (last, right above the button).
- **Season sign-off, once a season:** ① four Hockey Moves agreements, one tick (participation and conduct; concussion awareness / Rowan's Law; photos and video; cancellations and refunds) ② the iPlay waiver. Both on file → "All signed for the season. Nothing to do."
- Button: "Add Sam's registration to cart" (Sam is the placeholder for the child's name). No marketing opt-in on the form: Shopify checkout's box does that.
- Draft-saving: answers are kept on the device for 2 hours, so a trip to iPlay loses nothing.
- **Goalie minimum age** (form 2026-12-05.1, Dec 5, 2026): picking the Goalie option with a birth year that's too young this year shows a note and blocks Add to cart. 7+ for "Ages 5-9", 11+ for "Ages 10-14" (proposed, waiting on Cole's OK). Per-product override tag `hm-goalie-min-N` (`hm-goalie-min-0` turns it off). Not on MOMENTUM. Age is by birth year only, like self check-out.

## The iPlay waiver
- iPlay (the broker) requires parents to sign **iPlay's own waiver**, once per player per season. It can't be embedded or pre-filled, and iPlay can't send parents back to our page. So the form opens iPlay in a new tab with a guide sheet ("Welcome back · Yes, I signed it").
- **Daily check:** an Apps Script in info@ requests iPlay's signed-names report each morning; the function `iplay-report` reads it and matches names. Status per registration: **signed / check by hand (near match) / not signed**.
- **Reminders:** one email when found unsigned, one urgent email the day before the program. Never twice a day, nothing once signed. The coaches app shows the QR code at check-in as the last line of defence.
- **Each June:** add next season's row in `hm_insurance_years` with both iPlay links. **Coverage ends July 6, 2027**: get the 2027/28 link before summer sign-ups (asked, not confirmed).
- Confirm at the computer: the doc from Nov 10 says the waiver check was "not installed yet", but the PM board says reminders are running. Likely installed Nov 10–11.

## Rules
- No friction for parents: fewest steps, nothing after checkout.
- Test products must NOT be tagged "Program". Test-store orders don't reach the database.
- If the order receiver or a shared table changes, tell the coaches app and admin panel work (one line in the release log).
- Bundle form revisions so Cole pastes rarely; give Liquid as copy-and-paste text.

## Still to do
- Paste form 2026-12-05.1 (goalie minimum age) once Cole OKs the ages, then test a Goalie + too-young year on one live camp page.
- Test the backup order sheet after the next order; then turn off the old Flow "Cole's Test Summer Camp Order to Google Sheets" (keep "All order" on) and set the old registration sheet to view-only.
- The Concept 4.2 theme update (December or early January): compare a fresh theme with the current one, redo the past coder's changes.
- If iPlay can't send the 2027/28 link early: a "we'll email you the link" version for summer sign-ups.
- Privacy and use policy update + lawyer review before summer registration opens (see business/START-HERE.md).

## Sources (old project "Hockey Moves Digital")
claude/hm-registration-forms-handoff.md · claude/hm-iplay-waiver-system.md · claude/hm-first-click.md · claude/hm-insurance-waiver-options.md · claude/hm-waiver-insurance-alerts-handoff.md · claude/hm-backup-order-sheet-plan.md · claude/hm-data-fields.md · claude/PM-BOARD.md
