# Boring Boiler — local V1

“We watch boring things until they become exciting.”

A private industrial project briefing for Ekathit. This iteration is **local only**. No deployment, DNS, production environment variables, production database writes, or monitoring integrations are included. The normal operational dataset contains real historical research records and future live monitoring data only; mock records are test fixtures only.

## Run locally

From the existing repository root:

```sh
npm install
cp boring-boiler/.env.example boring-boiler/.env.local
# Edit boring-boiler/.env.local and choose a password of at least 12 characters.
npm run dev:boiler
```

Do not overwrite an existing `.env.local` when restarting. The review workspace is already configured; simply run `npm run dev:boiler` if it is stopped.

Open **http://127.0.0.1:5180** and sign in with `BORING_BOILER_PASSWORD` from `boring-boiler/.env.local`. No store API server is needed. Stop with Ctrl+C.

| Variable | Purpose | Default |
| --- | --- | --- |
| `BORING_BOILER_PASSWORD` | Required, 12+ characters, server-only local password | No fallback |
| `BORING_BOILER_PORT` | Local HTTP port | `5180` |
| `BORING_BOILER_DATA_FILE` | Optional local JSON path for tests/review | `boring-boiler/.local/data.json` |

Only `boring-boiler/.env.local` is loaded. Root `.env`, OAuth settings and payment credentials are not loaded by this app. Vite automatic environment loading is disabled.

## Intelligence foundation

Read [Intelligence Specification](./INTELLIGENCE-SPECIFICATION.md), the [Privilege evidence register](./docs/PRIVILEGE-EVIDENCE.md) and [Ekathit Product Capability Reference](./docs/EKATHIT-PRODUCT-CAPABILITY.md) before future research. The v5 schema adds package-level CAPEX status and follow-up policy on top of two lifecycles: project/CAPEX and installed-base/aftermarket. It also adds independent product-family fit for BOILER_NEW, ESP, PRIVILEGE_AFTERMARKET, MACKCHAIN, JOYROLL, DOUBLE_ARROW_BELT, DRB_BELT and QADRI. No classifier, collector, scheduler or message sender is running.

## What is built

- Dashboard: real/historical attention cards when reviewed alerts exist, why now, fit, relationship, last contact, next action, mark contacted, project-wide seven-day snooze, stage counts, radar table and honest empty states when no real projects exist.
- Projects: search company/project/location/industry, combine with all seven stage filters, inspect persistent projects.
- Alerts: actionable, snoozed and dismissed views; snooze for 1/7/30 days; dismiss or reopen individual alerts.
- Project drawer: description, location, industry, fit rationale, editable stage and relationship, timeline, expandable source metadata and manual human activity.
- Activity types: Contacted, Called, Emailed, Visited, Meeting, Note. Supports historical dates; rejects future dates and empty notes.
- Settings: local access/storage information and explicit disconnected integration states.
- Desktop sidebar and mobile navigation; native modal drawer with keyboard focus containment, Escape-to-close and return focus.

Mock/demo records are no longer loaded into the normal application dataset. The 12 fictional scenarios remain only in automated test fixtures through `seed()` and are not used by `createStore()` when operational storage is created. Before historical research is imported, the UI may correctly show “ยังไม่มีโครงการจริงในระบบ”.

## Isolation and access

The existing application is React/Vite with an Express API and local JSON stores. Existing Google/store authentication is coupled to customer/admin records. This development tool instead uses a separate local session so testing cannot affect those records or initiate Google OAuth.

- Separate Vite root and Express process; bind only to `127.0.0.1`.
- Separate HttpOnly, SameSite=Strict cookie and server-side sessions expiring after eight hours. Logout invalidates the session; restart signs everyone out.
- Protected data reads and mutations, same-origin checks for writes, Host allowlist, login attempt throttling, no public signup.
- Vite filesystem allowlist excludes the surrounding repository except shared installed dependencies; deny rules block `.local`, `.env*`, backend files, tests and Git metadata, including `/@fs` paths.
- The sign-in HTML and client source are available locally before login. Business records and server mock data are not.
- No root route, navigation, sitemap, public assets, deployment settings or production integrations changed. The existing `npm run build` excludes this app entirely.
- `npm run build:boiler` produces a separate, ignored build for compile checking. It is not a deployment target and must not be served as a complete production application.
- Launcher refuses `NODE_ENV=production` and a Vercel runtime. This V1 has no production authentication/deployment implementation.

## Local persistence / schema v5

No SQL migration or shared database change. Existing v1/v2/v3/v4 data upgrades additively to v5 on authorized read, after a once-only schema backup; user history is preserved. New operational stores start empty and never auto-insert mock projects. Data is stored only in ignored `boring-boiler/.local/data.json`, created on first authorized data read. The file uses restricted permissions and atomic replacement. One process/one user is the intended scope; this is not a concurrent database. `npm run cleanup:boiler:mock` removes confirmed local mock/demo records after writing a timestamped backup.

| Entity | Key / links | Content |
| --- | --- | --- |
| Company | `id` | Name, industry, creation date |
| Project | `id`, `company_id` | Name, location, industry, description, UI stage, project lifecycle, installed-base lifecycle, product-family fit matrix, first detection, latest signal, fit and rationale, relationship, last contact, recommendation, why now, timestamps |
| Signal | `id`, `project_id`, `external_key` | Source title, URL, type, publication and detection dates, extracted summary, mock flag |
| HumanActivity | `id`, `project_id` | Type, note, occurred date, recorded date |
| Alert | `id`, `project_id`, optional `signal_id` | Trigger type, title, status, snooze deadline, creation/resolution date |

Stages: WATCHING, DEVELOPING, CONTACT_NOW, PROCUREMENT, WON, LOST, DORMANT. Completed projects can remain searchable as installed-base intelligence instead of becoming commercially dead. Awarded packages stop active CAPEX follow-up for that package while preserving supplier/EPC/commissioning details for future aftermarket watch.
Relationships: NONE, CONTACTED, VISITED, ACTIVE. Fit: LOW, MEDIUM, HIGH.

Contact activities update the latest contact date without moving it backwards, preserve stronger relationships, and dismiss alerts older than the actual activity date. Notes do neither. A visit sets VISITED unless already ACTIVE. Editing relationship alone does not invent a contact date.

The dashboard shows CONTACT_NOW projects with actionable alerts. Radar counts include every project at each stage, even if its alert is snoozed or dismissed. Contacting a project resolves its alert, not its project stage. New signals can bring it back. Dashboard snooze covers all currently actionable alerts for that project; Alerts-page snooze covers one alert.

Snoozed alerts are derived as actionable once their deadline passes; the UI refreshes eligibility each minute. Dismissed alerts remain dismissed until reopened. Moving to CONTACT_NOW or reviving a dormant project creates a stage-change alert. Seed alerts illustrate stage increase, relationship activity and revival. Time-based follow-up alerts and monitoring are deferred.

`attachSignal(data, projectId, signal)` is a pure future integration boundary in `server/model.js`. It requires an explicit existing project, deduplicates by project + external key, attaches the source without creating an alert. Alert creation from external evidence requires a future reviewed decision, so historical discovery dates cannot manufacture urgency. It validates explicit source provenance, preserves separate facts/inferences, and does not collect information, fuzzy-match companies, or call external services. A future adapter must authenticate ingestion, validate evidence and persist through the store. There is no public ingestion endpoint.

To start over in local development, stop the app and move `boring-boiler/.local/data.json` to a backup location. The next authorized data read creates an empty operational store; it does not recreate mock/demo projects. Do not use this process on production data. Browser verification records have been archived separately in `.local/browser-test-data.json`; review starts from real historical research only.

## Checks

```sh
npm run test:boiler
npm run build:boiler
npm test
npm run build
```

See [VERIFICATION.md](./VERIFICATION.md) for results and manual browser coverage. The repository uses JavaScript and has no configured lint or typecheck script. Vite compilation, Node syntax checks and focused behavioral tests were used.

## Files changed

Only the root `package.json` was edited, adding three Boring Boiler commands (no dependencies added). New files are isolated here:

- `.gitignore`, `.env.example`, `README.md`, `VERIFICATION.md`
- `index.html`, `vite.config.js`
- `src/main.jsx`, `src/App.jsx`, `src/styles.css`
- `server/dev.js`, `server/app.js`, `server/model.js`
- `tests/api.test.js`, `tests/model.test.js`, `tests/isolation.test.js`, `tests/intelligence.test.js`
- `shared/intelligence.js`, `server/intelligence-model.js`
- `INTELLIGENCE-SPECIFICATION.md`, `docs/PRIVILEGE-EVIDENCE.md`

Generated local files (`.env.local`, `.local/`, `dist/`) are ignored. Existing unrelated working changes were preserved.

## Known limits and next iteration

No known blocking issue from local checks. This is a mock UX foundation: no real evidence, automatic research, AI recommendations, scheduled follow-ups, LINE, email, contact discovery or CRM. Recommendations/why-now remain mostly reviewed/static scenario copy even when you manually edit a stage. Navigation state is in memory; a reload returns to Dashboard while persisted project data remains. Tabs do not live-update one another; reload to see edits from another tab.

Next: review the evidence-based intelligence specification, then authorize historical research when ready. The data model can retain researched assessments; an import/review adapter and real-data workspace labels still need to be wired before real records appear in the UI. Only in a separately authorized iteration: choose production hosting, owner-only authentication, HTTPS cookies, backups and an isolated database; then configure the requested subdomain. Nothing for that subdomain has been configured here.

## Production readiness

Boring Boiler is now prepared to run as a private Vercel application with Supabase Auth and Supabase/Postgres persistence. Keep the public `mewithai.store` website separate from the Boring Boiler deployment.

Production setup details are in `docs/PRODUCTION-DEPLOYMENT.md`.

Key points:

- Production login uses Supabase Auth email/password plus `BORING_BOILER_ALLOWED_EMAILS`.
- There is no public signup link in the app.
- Production data is stored in Supabase PostgreSQL table `boring_boiler_store`, not Vercel filesystem storage.
- Local development still uses `.local/data.json` and password-only login.
- `/api/export` provides a protected JSON export after login.
- `/api/cron/weekly-scan` is a protected, no-op cron hook until real collectors are implemented.
