# Hockey Moves · START HERE

Every chat in the Hockey Moves Manager project reads this first, then the START-HERE for its piece. Updated Dec 4, 2026.

Hockey Moves runs youth hockey programs (camps, PA Days, holiday camps, development, MOMENTUM spring teams) at rented rinks across central Ontario. The partners are Cole (designs and tests the tools), Lydia (ice and paperwork), Jake (head coach, MOMENTUM, go/no-go on programs) and Anna (moving into coaching). Aiden is the second head coach.

## The pieces
| Piece | Live | Code | Read first |
| --- | --- | --- | --- |
| Coaches app (HM Roster) | coach.hockeymoves.ca | GitHub mr-c-bennett/hm-roster | roster/START-HERE.md |
| Admin panel | admin.hockeymoves.ca | GitHub mr-c-bennett/hm-admin | admin/START-HERE.md |
| Registration form + iPlay waiver | Shopify program pages | Shopify theme snippet (not in GitHub yet) | registration/START-HERE.md |
| Business: MOMENTUM, ads, money, agreements, policies | — | — | business/START-HERE.md |

**Playbook** (how the business runs, for whoever does the job): playbook/rinks-and-ice.md · playbook/insurance.md · playbook/camp-day.md
**Project docs:** CHANGELOG.md (every release) · DECISIONS.md (big choices, with options and why) · NOT-NOW.md (parked ideas)
**Database:** db/schema-2026-12-01.md (current structure, access rules, functions) · SQL-LOG.md (history)
**How to work with Cole:** WORKING-WITH-COLE.md (read it before your first reply)

Both apps share one Supabase database (hm-roster-live) and deploy through Netlify from GitHub.

## Rules that apply everywhere
- Kids' and families' data stays out of Claude chats: counts, towns and dates only. Never put rink papers or family data in a repo.
- Anything the public website calls without signing in needs an explicit grant.
- Don't change hm_program_ice(), hm_goalie_pool(), hm_payments_owed() or hm_staff_extras() without checking the coaches app.
- All rink paperwork goes through info@hockeymoves.ca.
- Code ships only after a preview, Cole's click-through and an independent review, then Cole says "ship it". **Write the review in the pull request** (who reviewed, what was checked, what was fixed), so it can be seen later. Say whether a link is preview or live. Cole runs all SQL.
- **One fixed preview address per app** (Cole, Dec 3, 2026), so Cole logs in once: preview--hockeymoves-admin.netlify.app and preview--hmroster.netlify.app. To preview, push your work branch's commit to the `preview` branch (force if needed). Don't send Cole deploy-preview-N links. One thing on preview at a time: check with Cole before replacing something he hasn't clicked through yet.
- **Small tweaks skip the preview** (wording, spacing, colour, a one-line fix that doesn't touch filing, money or saved data): show the change, Cole says "ship it", push to main, Cole checks live. Roll back in Netlify › Deploys if it's off.
- Anything that spends money, contacts people or goes public needs Cole's explicit go.
- Push back when an idea adds complexity without solving a real problem.

## How docs are kept
- This repo (mr-c-bennett/hm-docs, private, never hosted) holds the working docs.
- One START-HERE per piece, updated in place. No new dated status files.
- A plan that replaces another says so, and the old one is removed.
- **Archive:** the old Claude project "Hockey Moves Digital" keeps every earlier doc, plan and handoff. Each START-HERE lists the archive docs it came from. Look there for detail; don't copy old docs back here.

## At the computer (open items from the Dec 1 clean-up)
- ~~Export the database's current structure~~ Done Dec 1: db/schema-2026-12-01.md. Row-level security and private buckets checked the same day. The old SQL files can go (SQL-LOG.md).
- Copy the live Gmail scripts and Supabase functions into this repo (folder `scripts/`).
- Set up the private "HM Finance" folder in the info@ Drive.
- Move Jake's signature to private storage.

## Gaps from the Dec 4 build-workflow audit (work through before summer)
- **Previews use the live database:** filing a paper on a preview really files it. Set up a test database with made-up data (the Dec 1 structure export makes this possible) and point the preview addresses at it.
- **Backup and restore test:** export the database and restore it into the test database once, to prove it works. Test the backup order sheet.
- **Code outside GitHub:** the Gmail scripts, the Supabase functions and the Shopify registration snippet (see "At the computer").
- **Release basics:** a named owner per app, the list of running costs, a usage alert on Netlify credits and Supabase, and an exit plan (how to export everything and shut down cleanly).
- **Time bomb: Netlify plan.** Pro ($20/month, 3,000 credits) during the build. Before going back to Free (300 credits, about 20 live releases a month for both apps together, sites pause when they run out), turn on a usage alert and plan releases around it.
- **Platform terms check:** Shopify, Meta, iPlay and Ontario privacy rules for kids' data, alongside the lawyer review in business/START-HERE.md.
