# BeeSure

BeeSure is Shaw Global Advisory's private command center. It covers the planner and calendar, clients and partners with deliverables boards, contacts, the strategic plan and proposal library, budget and goals.

## How it works

- **Website:** this repo, published with GitHub Pages at https://bshaw17.github.io/beesure-dashboard/
- **Data:** a private Google Sheet, "BeeSure Data". Only Google accounts the sheet is shared with can sign in and see anything. No client data is stored in this repo.
- **Agents:** BeeBee's BeeSure and Blossom agents in Claude read and write the same sheet, so their updates appear on the site within a minute.
- **Settings:** `config.js` holds the Google sign-in client ID, the sheet ID and the calendars. These are safe to be public.

## Files

- `index.html`: page layout and styles
- `app.js`: dashboard screens
- `data.js`: Google sign-in, Sheets and Calendar
- `config.js`: settings
