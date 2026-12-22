# BeeSure

BeeSure is the private command center for Shaw Global Advisory (SGA). It covers the planner and master calendar, daily progress, the lead pipeline, services, budget, purpose and goals, team views, and a workspace for each client and partner.

## How it runs

- The live app is a **private Claude app**, so client data, meeting notes and budgets stay private. Data lives in the app's own database, and the calendar reads SGA's Google Calendars through BeeBee's Claude connection.
- This repo holds the source code (`index.html`) only. No client data, notes or budgets are stored here. Don't turn on GitHub Pages with real data, because a Pages site is public.
- BeeSure, the AI project manager, updates the data directly and pushes code changes here automatically.

## Sections

- **Home:** an abbreviated view of today's tasks, calendar, updates, client next steps, goals and the daily motivation.
- **Planner:** month calendar (Google Calendar plus tasks, rolling into each new year), tasks and the daily progress feed.
- **Clients & partners:** one workspace per company, with tabs for Overview, How SGA helps, Projects, Meeting notes, Feedback and CRM.
- **Leads:** the pipeline by stage.
- **Services:** SGA's offerings and who uses them.
- **Budget:** income, expenses, and a breakdown of expenses by category (editors only).
- **Purpose & goals**, **Team**, and **Look & feel** (four palettes).

## Change log

- 2026-12-21: v1 created. Automatic updates from BeeSure connected.
