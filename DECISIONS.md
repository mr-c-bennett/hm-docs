# Hockey Moves · Decision log

Big choices about how the tools are built and run, newest first. One entry each: date, decision, options considered, why. Rules about how a single screen behaves stay in that piece's START-HERE.
Started Dec 4, 2026. Entries before that are rebuilt from the docs; "not recorded" means the options weren't written down at the time.

## 2026-12-04 · Bundle releases to save Netlify credits (no daily limit)
- **Decision:** no fixed number of releases a day. Merge to main only when a release is worth it, and bundle small changes into one push.
- **Options:** at most one release a day (the old rule) · no limit, bundle wisely.
- **Why:** Cole (Dec 4): be wise about publishing so we don't burn Netlify credits, without an artificial cap. Every production deploy costs 15 credits; Netlify plan: Pro ($20/month, 3,000 credits, about 200 live releases) during the build; Cole plans to go back to Free (300 credits, about 20 live releases a month across both apps) once the apps are mostly built. Either way every site pauses when credits run out. Deploys to the `preview` branch cost no deploy credits (only page visits, 2 credits per 10,000). Source: docs.netlify.com › How credits work (checked Dec 4, 2026).

## 2026-12-04 · Four project docs plus CLAUDE.md in each repo
- **Decision:** hm-docs keeps CHANGELOG.md, DECISIONS.md and NOT-NOW.md beside the README (system map) and START-HEREs. Each app repo has a CLAUDE.md that points here.
- **Options:** keep history inside each START-HERE · separate files.
- **Why:** the Dec 4 audit against Cole's build workflow found release history and parked ideas scattered and stale.

## 2026-12-03 · One fixed preview address per app; small tweaks skip the preview
- **Decision:** previews go only to the `preview` branch (preview--hockeymoves-admin.netlify.app, preview--hmroster.netlify.app). Wording, spacing, colour and one-line fixes that don't touch filing, money or saved data go live after "ship it" without a preview.
- **Options:** a new deploy-preview-N link per pull request · one fixed branch address.
- **Why:** logins are kept per web address; a new link meant logging in again every time.

## 2026-12-03 · Coach pay by role and hour; mileage past 40 km
- **Decision:** four roles paid by the hour (solo head, tandem head, assistant, coach). Mileage $0.70/km only past 40 km each way. Jake has his own rule ($0.73 every business km, $0.67 after 5,000 km a year). Solo vs tandem set per program type.
- **Options:** flat day rates · hourly by role. Per-program solo/tandem was parked.
- **Why:** Aiden can now run camps without Jake; pay should follow the job done. Details: memory and admin START-HERE.

## 2026-12-01 · hm-docs is the single source of truth
- **Decision:** one private docs repo, one START-HERE per piece, updated in place. The old project "Hockey Moves Digital" is the read-only archive.
- **Options:** keep dated status files in Claude projects · one repo.
- **Why:** dated handoffs piled up and contradicted each other.

## 2026-11-26 · Paper tray: suggest only what the paper shows
- **Decision:** the panel never guesses from the sender, subject or file name; answers are selections; one button names the action.
- **Options:** not recorded.
- **Why:** a false ✓ is the worst error the panel can make.

## 2026-11-25 · Email and texts through Shopify Messaging; 30-day first ad click
- **Decision:** marketing email and texts go through Shopify Messaging (free under 10,000 emails a month). A theme snippet keeps a family's first tagged visit for 30 days.
- **Options:** not recorded.
- **Why:** no extra subscription; ad sales credited even when families come back through Google.

## Before Nov 25 · The stack
- **Decision:** both apps are plain HTML files (no build step) on Netlify, deployed from GitHub; one shared Supabase database (hm-roster-live); Shopify takes payments and hosts the registration form (own theme snippet, Optionize removed); Gmail Apps Script brings rink email into the panel.
- **Options:** not recorded.
- **Why (from the docs):** reliability first, then simplicity, then avoiding monthly costs.

## Standing · Claude stays off Supabase
- **Decision:** no connector, keys or logins for Claude; Cole runs every SQL step in the SQL Editor.
- **Why:** kids' and families' data never reaches Claude.
