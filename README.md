# Goal & Target Tracker

A single-page sales tracker for a Singapore property agent, with eight tabs:

- **CRM:** opens on Today, a list of who to contact with one-tap WhatsApp, Message, Call, Log and Later, plus a timed power hour. Below it is a client pipeline with board and list views, follow-ups, sortable columns and inline notes.
- **ECB Recruitment:** a separate pipeline for recruits, as a list or a board with one-tap moves.
- **My Team:** photos, contact details, join dates and birthdays, with a birthday card maker.
- **Templates:** WhatsApp messages, most in English and Chinese, that fill themselves in. You can edit them and add your own.
- **Scoreboard:** pace against a target, new leads by week, results by source and how far people got.
- **Targets:** turns a yearly commission goal and your conversion rates into lead, catch-up, appointment and closing targets.
- **Daily numbers:** log each day's activity and check whether you're on track.
- **Conversion calculator:** works out your conversion rates for each lead-generation method.

Files: `index.html` (page and core features), `oneclick.js` and `oneclick.css` (one-click features), `templates.js` (built-in messages), `theme.css` (purple, gold, brown and red theme).

Open `index.html` in a browser. Data is saved in the browser's localStorage. On the claude.ai version, data also syncs privately to your Claude account.

Live version: https://claude.ai/artifact/Awy8Xm4X3ZVrWLCtytGRNX

## Activity

Every save of a client, recruit or team member goes through `audit()` in `oneclick.js`, which adds what changed to that person's history with the time. The Activity tab lists it all, with search and filters. Removed people are kept in `gtt-act-v1` (last 500).
