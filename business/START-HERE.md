# Business · START HERE

MOMENTUM, ads, money, agreements, policies and the big picture. Condensed Dec 1, 2026 from the old project's docs and Cole's stated plans (sources at the end). Decisions here are the partners' (Cole, Lydia, Jake, Anna); Claude helps think and draft.

## What the business needs (Cole's model)
Four things: **customers** (marketing; Jake's relationships with parents), **ice** (booking, managing, contracts), **people** (coaches on the ice) and **systems** that make the three work together profitably.
**Vision:** step 1, technology cuts the partners' day-to-day work. Step 2, a part-time hire runs admin and ice with the admin panel, and the right head coaches run programs, so partners aren't answering emails or at every rink. Hockey Moves is built so it could be sold one day, so documentation matters.

## Hard dates
- **December–February:** summer ice requests (see playbook/rinks-and-ice.md).
- **Before January registration:** privacy policy pasted into Shopify (rewritten Dec 18, no lawyer review). Safety policy still to update.
- **February:** summer registration opens.
- **July 6, 2027:** iPlay coverage ends. Get the 2027/28 waiver link and certificate before summer sign-ups.

## MOMENTUM Spring Teams (Jake)
- 2027 teams: 2020/2019 · 2018/2017 · 2016/2015 · 2014. Registrations open before ice is booked.
- Each team's Shopify product is made by hand, not by the admin panel: one registration covers two tournaments and about 8 development skates (Cole, Dec 17).
- What we sell: development, team atmosphere, affordable tournaments (Canlan, the 400 Cup Series). Development ice around Orillia or Gravenhurst.
- Prospect lists in the coaches app rank by loyalty and closeness; beginners are left out; level mix shown per team.
- **Open (from Oct 26):** the 2013s have no 2027 team. Decide what to tell those families (a fifth team, another program, or a note from Jake). Silence is the worst option.
- **Open:** 2014 is the thinnest pool; work it first. The two younger teams are built from camp families.
- Last year's teams lost most games: say clearly what the teams promise, in the invite letters.
- Parked: MOMENTUM interest form; girls' team page once a coach is confirmed.

## Ads and marketing
- Meta ads run from Hockey Moves' own Business account. Spend imports into Supabase daily at 7:23 am (function ad-spend) and shows in the admin panel's Marketing tab. Every ad link carries a utm_campaign code so spend matches programs; last season's spend is all matched. Marketing tab fixes belong to the admin panel (admin/START-HERE.md).
- Great Blue Therapy spend is kept out of HM ad data (Nov 24; a database trigger blocks it).
- Sale sources recorded since Nov 8, 2026, and Meta return counts from Nov 8 onward (Nov 25). A 30-day first-click cookie since Nov 25 (registration/START-HERE.md).
- Google Ads: connect its spend when the summer programs launch, not before.
- Email and texts go through Shopify Messaging (Nov 25). Email is free under 10,000 a month; text costs are typed into the panel from the Shopify bill.

### Christmas camps campaign (Dec 2026)
- **Live since Nov 26:** "HM | Christmas Camps | Dec 2026 | Sales", 8 ads (a video and a still per town): Alliston, Elmvale and Seguin+Parry Sound at $8/day each, Gravenhurst at $4/day. Campaign cap $1,000; ends Dec 27, 11:59 pm. Product tiles off. Links carry utm_campaign=xmas26-<town>, already matched to programs in Supabase.
- Two older ad drafts sit unpublished on purpose.
- **Rules (Nov 26):** the $1,000 cap stands. No moving money between towns before Dec 6; after that Claude suggests and Cole or Anna decides. Give each town a real try: pausing at $75 with no sales is a guide, not a rule.
- **Next:** Dec 10 go/no-go on Seguin and Alliston (registrations vs ads). Dec 14 raise Alliston, Seguin and Elmvale to $12/day. Dec 21 last-call copy; Cole approves before the swap. After Dec 27, results review per town.
- **Check-ins** (Dec 3, 7, 10, 14, 17, 21) were scheduled in the old chat and need Cole's Mac awake with the Claude app open. Recreate them in this project if the old chat is retired.
- **Open:** how check-ins should get the numbers (keep the Mac awake, give Claude read access to the Supabase ad data, or a paid Meta connector). The Elmvale still ad has Meta's "Website summaries" on (shows a 5.0/5 rating): keep it or replace the ad?
- The Christmas ad plan's budget section is out of date; the $1,000 cap wins.

### Meta Ads Manager gotchas
- Ad sets made with "Quick duplicate" fail on publish with "link field is required". Copy an already-published ad into the ad set, then edit it.
- Opening a live ad can create Meta's own unpublished edits. Undo with More > Revert on that ad. Never use "Discard drafts": it also wipes the older drafts.
- Meta turns product tiles back on when an ad's media changes. Check after every edit.
- URL field: triple-click, cmd+A, Delete, then type. Set end dates with the calendar picker.
- The media library asks for a 2FA code on Cole's phone; upload through the ad editor's media picker instead.
- If spend looks flat, check ad_sync_runs: Meta locked the developer account Nov 18–24 and the import stopped silently.
- The Supabase SQL Editor shows only the last statement's result.
- **Parked to January:** customer value and ad payback. Judge ads by each family's lifetime value (first source → every later registration), with return rates calculated live from the data, never hard-coded. Last measured: 41% of the 2024–25 families returned.
- Spend decisions involve all four partners.

## Money
- Expenses paid on personal cards get reimbursed by Hockey Moves; card details and amounts never go in these docs. A private **"HM Finance"** folder in the info@ Drive is planned for money records (to set up).
- Monthly spend at a glance (subscriptions, Meta ads, ice, coach mileage) is a goal for the admin panel's Money tab.
- Coach pay: weekly e-transfers today; coaches agreed to invoice weekly through the app once it's built.

## Agreements and policies
- **General coaching agreement v2:** live; coaches sign it on their Me page. Final wording is the Claude Doc "Hockey Moves General Coaching Agreement (for Jake and Cole)".
- **Still to write (Cole + Jake):** summer staff and head coach agreements. Rowan's Law return-to-sport steps (revisit with the head coach agreement).
- **Parent agreements** (on the registration form): participation and conduct, concussion awareness, photos and video, cancellations and refunds ("if Hockey Moves cancels, you choose a refund or credit").
- **Privacy policy (on Shopify):** rewritten Dec 18, 2026, paste-ready, no lawyer review (Cole's call). Claude Doc "Hockey Moves privacy policy (2027 draft)" (claude.ai/artifact/MYENmX3QEtyra6THffF4i8); Cole pastes it into Shopify › Settings › Policies. Wording rules: no absolute promises; says personal info may sometimes reach Claude (kept to a minimum); all four partners share info@; the coaches app suggests groups by skill (rule-based); records are kept long term (returning families, planning) with deletion on request; database in Canada (Supabase ca-central-1), other providers mostly US. Privacy contact: Cole.
- **Health notes scrubbed 30 days after each program** (Cole, Dec 18; not promised in the policy). SQL in sql/hm-health-1 (setup + dry run) and hm-health-2 (nightly pg_cron job), see SQL-LOG.md. Blanks registrations.medical, the three health form answers, original "Allergies" and the same answers in saved Shopify webhooks; keeps registrations.health_noted (yes/no). Not covered: coaches' comments, original "Coach Notes"/"Notes", Shopify itself, the backup order Sheet, info@ emails, database backups. Check cron.job_run_details after the first night. Supabase refused session_replication_role, so hm-health-1 also redefines hm_mi_registered() (MOMENTUM matching) to return early when the setting hm.health_scrub is on; the other triggers are harmless for this update.

## Open
- Season playbook: do-by dates for each kind of program (ice requests, insurance, jerseys, gifts and merch, marketing launch), each with an owner. Agreed Nov 25; not written yet.
- Handover gaps: "if something goes wrong" steps, password resets and alerts, costs and Shopify apps list.
- Who answers parent emails in info@, so they don't sit.
- Where to grow next: the market opportunities log in the old project.

## Sources (old project "Hockey Moves Digital")
claude/hm-business-considerations.md · claude/hm-momentum-2027.md · claude/hm-momentum-sales-plan.md · claude/hm-momentum-season-plan.md · claude/hm-momentum-invites.md · claude/hm-ad-spend.md (setup + fixes) · claude/code/hm-ad-match-2.sql, hm-ad-match-3.sql, hm-marketing-check.sql · claude/hm-first-click.md · claude/hm-customer-value-brief.md (+ admin answers) · claude/hm-market-opportunities.md · claude/PM-BOARD.md · the Christmas ad plan (claude.ai/artifact/VAq8Cou1KMsrWpdLV2y7qp) · the "Hockey Moves Digital" chat carry-over on Meta ads (Dec 1, 2026) · the handover Doc "Hockey Moves Digital: How It All Works" (claude.ai/artifact/2cvRXFg4vVbdtswzJNKDr2)
