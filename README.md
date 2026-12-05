# Daybook

A calm, Apple-style place for your working day: reminders, lists and notes in one page.
It's a plain web page with no build step. It works entirely in your browser, and you can optionally add free sync across devices with an Apple Calendar feed.

## Features
- **Smart lists:** Today (with overdue items and a progress bar), Scheduled (grouped by date), All, Flagged, Completed
- **Your own lists** with colours: create, rename, recolour and delete them
- **Reminders** with a date, time, flag, notes and list. A details panel slides in, like the Reminders app on a Mac.
- **Day Planner:** a month calendar, a week strip and an hourly timeline split into tinted sections (weekdays: Night, Working Hours 7–17 with Lunch 12–13, Evening; weekends: Night, Morning, Afternoon, Evening), with ‹ Today › navigation, a "now" line and the total time planned.
  - Calendar markers: blue = planned blocks, orange ring = reminders still to schedule, green ✓ = everything done. Click any day to open it.
  - Drag a reminder from *To schedule* or *Anytime* onto the timeline to plan it. Times snap to 15 minutes.
  - Drag a block to move it, or drag its bottom edge to change how long it takes.
  - Click an empty slot, or drag across empty time, to create a new block.
  - Drag a block back to the side list to unschedule it. Overlapping blocks sit side by side.
  - On a phone, press and hold a reminder or block, then drag.
- **Notes** with headings, bold/italic/underline/strikethrough, bullet lists, checklists and pinning
- **Typing shortcuts in notes:** `# ` title, `## ` heading, `- ` bullets, `1. ` numbered list, `[] ` checklist
- **Search** across reminders and notes (`⌘K` / `Ctrl+K`)
- **Keys:** press `N` for a new reminder or note, and `Esc` to close panels
- Soft, card-based design on a pastel gradient. It follows your system's light/dark mode, and on phones it has a floating bottom bar (add it to the Home Screen from Safari).
- **Export / Import:** download a JSON backup and restore it on any device
- **Sync & Apple Calendar (optional):** sign in with a username and PIN to keep every device in step (with a "don't remember this device" option for work computers), and subscribe to your plan in Apple Calendar. See **[SETUP.md](SETUP.md)**.

## Put it online for free with GitHub Pages
1. Create a GitHub account if you don't have one, then click **New repository**. Name it `daybook` and make it **Public**. Free Pages hosting needs a public repo.
2. On the repo page, click **Add file → Upload files**. Drag in `index.html`, `config.js`, `README.md`, `SETUP.md` and the `supabase` folder, then click **Commit changes**.
3. Go to **Settings → Pages**. Under *Build and deployment*, set **Source: Deploy from a branch**, **Branch: `main` / `(root)`**, then **Save**.
4. After about a minute your app is live at `https://<your-username>.github.io/daybook/`.

To update the app later, upload the new `index.html` the same way. Your data isn't affected.
To turn on sync, follow [SETUP.md](SETUP.md); it ends with filling in `config.js`.

## About your data
- **Without sync:** everything is saved in this browser only, separately on each device, and nothing is sent anywhere. Clearing the browser's site data erases it, so use **Export** now and then.
- **With sync:** your items are also stored in *your own* Supabase project. Only your signed-in account can read them, enforced by the database rules in `supabase/schema.sql`. The calendar feed shows planned blocks to anyone who has its secret link.
- The code is public. The two values in `config.js` are designed to be public too. Never put a `service_role`/`secret` key in it.

## Files
| File | What it is |
|---|---|
| `index.html` | The whole app |
| `config.js` | Your Supabase project address and public key (leave empty to skip sync) |
| `SETUP.md` | Step-by-step sync and Apple Calendar setup |
| `supabase/schema.sql` | Database tables and privacy rules: paste into the Supabase SQL Editor |
| `supabase/functions/calendar/index.ts` | The calendar feed that Apple Calendar subscribes to |

## Run it locally
Double-click `index.html`, or run `python3 -m http.server` in this folder and open http://localhost:8000.
