# Hockey Moves · Changelog

One line per release, newest first. **Every release adds its line here in the same session**, then updates the piece's START-HERE "Live" line. Started Dec 4, 2026; earlier history is summarised at the bottom (full detail in each repo's git log and the old project's PM-BOARD.md).

Where: **LIVE** = merged to main and on the live site. **PREVIEW** = on the fixed preview address only. **SQL** = a step Cole ran in Supabase.

| Date | Piece | Version | What changed | Where | PR |
| --- | --- | --- | --- | --- | --- |
| Dec 4 | Admin | 2026-12-04.1 | Rinks taken off the contacts (Newmarket) leave the Rinks list; past bookings and papers keep their history | LIVE | hm-admin #12 |
| Dec 3 | Admin | 2026-12-04.2 (draft) | Paper tray: "Program not made yet" for papers whose ice has no program; books the weeks of ice from the paper | PREVIEW, not merged | hm-admin #11 |
| Dec 3 | Admin | 2026-12-03.7 | Money › Mileage: Jake's own section at the top, made for a phone (Anna adds his trips); "Days" becomes "Details" | LIVE | hm-admin #10 |
| Dec 3 | Admin | 2026-12-03.6 | Paper tray: rink emails with a link to an online application show up, with "Done online · mark {town}'s application sent"; DocuSign and Dropbox Sign count as signing requests | LIVE | hm-admin #9 |
| Dec 3 | Admin | 2026-12-03.5 | Money › Mileage: each coach can have their own rule (Jake: every km, $0.73, then $0.67 after 5,000 km a year); trips added by hand. SQL hm-admin-26 | LIVE + SQL | hm-admin #8 |
| Dec 3 | Admin | 2026-12-03.4 | Coach pay: four roles paid by the hour (solo head, tandem head, assistant, coach), solo prep hours; mileage only past 40 km each way. SQL hm-admin-25 | LIVE + SQL | hm-admin #7 |
| Dec 3 | Admin | 2026-12-03.3 | Paper tray: a paper is matched to a rink by the paper, not a shared sender or BCC thread (fixes Orillia's permit showing as Newmarket's); quick picks go dark when they match | LIVE | hm-admin #6 |
| Dec 3 | Admin | 2026-12-03.2 | Email buttons on a phone: Gmail app, Mail app or copy the addresses, with an amber "send from info@" warning | LIVE | hm-admin #5 |
| Dec 3 | Roster | 2026-12-03.1 | Email sheet: amber warning to send from info@ | LIVE | hm-roster #1 |
| Dec 3 | Admin | 2026-12-03.1 | Summer ice tags on rinks, "Rinks with summer ice" quick pick, the agreed summer ice email (one Gmail email in BCC, signed Lydia) | LIVE | hm-admin #4 |
| Dec 3 | Docs | — | One fixed preview address per app (`preview` branch); small tweaks skip the preview | — | hm-docs #6 (folded into the Dec 4 docs backfill) |
| Dec 1 | Docs | — | hm-docs set up: README, one START-HERE per piece, playbook, SQL log, database structure export | — | hm-docs #1–#3 |

## Before Dec 1 (summary)
- **Admin panel, Nov 25–26:** 2026-11-25.11 → .28 (bills and receipts, the three proofs, the Nov 25 line, tray accuracy record), 2026-11-26.1 Paperwork window sign-off, .2 readable side paper, .3 Paper tray rebuilt (round 3). LIVE.
- **Coaches app, Oct 21 – Nov 24:** first database and roster (Oct 21) through version .39 (Nov 24): check-in and roll call, iPlay waiver tags and QR, ice status, Find a goalie, MOMENTUM prospects and draft, notifications, error logging, coaching agreement v2, headshots, certifications. LIVE.
- **Registration form:** Optionize replaced by the theme snippet `hm-registration`; first-click snippet live Nov 25. LIVE (not in GitHub).
