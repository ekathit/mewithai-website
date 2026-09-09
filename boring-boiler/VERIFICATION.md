# Local verification — 9 September 2026, follow-up policy v5

## Package-level CAPEX and installed-base review clocks

- Extended schema to v5 with package-level procurement status: `PROCUREMENT_OPEN`, `AWARDED`, `SUPPLIER_COMMITTED`, `COMMISSIONING_PENDING`, `COMMISSIONED`, `CLOSED_LOST` and `UNKNOWN`. Awarded/committed CAPEX packages must set `active_capex_follow_up: false`; other packages in the same project may remain open.
- Added installed-base review policy fields: `aftermarket_potential`, `review_interval_days`, `last_installed_base_review_at`, `next_installed_base_review_at`, `last_commercial_trigger`, `active_aftermarket_opportunity` and `last_review_outcome`.
- Implemented policy helpers for 60/90/180-day installed-base review intervals. HIGH aftermarket fit maps to ~60 days, MEDIUM to ~90 days, LOW/UNKNOWN to ~180 days. The normal active-project cadence remains 7 days.
- Implemented review-result semantics: `NO_CHANGE` stores review state without creating alerts; `NEW_EQUIPMENT_EVIDENCE` updates installed-base status without urgency; `NEW_COMMERCIAL_TRIGGER`/`REACTIVATE` can activate aftermarket monitoring without fabricating package facts.
- Migrated local operational data to schema v5. Existing assignment: 0 plants at 60 days, 0 at 90 days, 27 at 180 days because existing product-fit evidence remains UNKNOWN. No existing historical records, contacts or product-fit data were removed.
- Browser review on `http://127.0.0.1:5180`: Settings shows schema v5 and installed-base review stats 60/90/180 = 0/0/27; project drawer shows aftermarket potential UNKNOWN and Review approximately every 180 days; no mock data, no alert badge and no console errors.
- `npm run test:boiler`: 36/36 pass. `npm run build:boiler`, `npm test` (60/60), `npm run build`, syntax checks and `git diff --check -- boring-boiler package.json`: pass.
- No deployment, DNS, production environment variable, production database, LINE/email or external monitoring changes occurred.

# Local verification — 9 September 2026, installed-base product families

## Schema v4 / aftermarket intelligence

- Researched official/current supplier sources for Mack Power Transmission / Mackchain, Hebei Joyroll Conveyor Machinery Co., Ltd., Zhejiang Double Arrow Rubber Co., Ltd. / Double Arrow Australia, DRB Industrial Co., Ltd., QADRI Group / QADBROS ENGINEERING and Privilege Biksons Boilers Pvt. Ltd.
- Created `docs/EKATHIT-PRODUCT-CAPABILITY.md` as the product capability source of truth for Mackchain, Joyroll, Double Arrow Belt, DRB Belt, QADRI and Privilege Aftermarket, separating verified capability, likely application and unknown/needs-confirmation.
- Extended the Intelligence Specification to schema v4 with two lifecycles: Project / CAPEX and Installed Base / Aftermarket. A completed project can remain searchable as installed-base intelligence without creating fake urgency.
- Added independent product-family fit matrix for BOILER_NEW, ESP, PRIVILEGE_AFTERMARKET, MACKCHAIN, JOYROLL, DOUBLE_ARROW_BELT, DRB_BELT and QADRI. Fit remains UNKNOWN unless evidence supports equipment/application/trigger. Belt, roller/idler/pulley and chain are separate product families.
- Migrated local operational data to schema v4: 27 historical research projects, 27 source signals, 0 mock records and 0 alerts. Existing historical research and relationship/contact fields are preserved.
- Browser review on `http://127.0.0.1:5180`: Dashboard and Projects still show only 27 historical records; Alerts stays empty; UPOIC drawer shows “โอกาสสินค้าอื่น” with all product families and UNKNOWN evidence-gated defaults; contact section still works; no mock text or console errors.
- `npm run test:boiler`: 31/31 pass, including completed-project lifecycle, independent installed-base product fits, unsupported generic conveyor rejection, Privilege aftermarket separate from BOILER_NEW, and historical/mock isolation. `npm run build:boiler`, `npm test` (60/60), `npm run build`, syntax checks and `git diff --check -- boring-boiler package.json`: pass.
- No deployment, DNS, production environment variable, production database, LINE/email or external monitoring changes occurred.

# Local verification — 9 September 2026, mock removal

## Operational dataset cleanup

- Identified confirmed mock/demo records by `Project.mock === true`, `Project.dataOrigin === "MOCK"`, mock-linked signals, mock-linked alerts and mock-linked human activities. No ambiguous project, signal or contact provenance was found.
- Ran `npm run cleanup:boiler:mock`, which wrote a timestamped local backup before deleting confirmed mock records.
- Removed from normal local data: 12 mock projects, 12 mock companies, 36 mock signals, 3 mock alerts, 8 mock activities/notes and 0 mock contacts.
- Remaining normal local data: 27 historical research projects, 27 historical source signals, 27 companies, 0 alerts, 0 activities and 0 My Contacts. No orphan company, mock source evidence, mock alert, mock project or auto-sent draft remains.
- Changed operational storage creation so `createStore()` starts from an empty schema v3 store when no data file exists. The 12 mock projects remain available only through `seed()` for automated tests.
- Browser review on `http://127.0.0.1:5180`: Dashboard and Projects show 27 historical research projects only, Alerts has no badge/open mock alerts, UPOIC drawer shows historical source evidence and no mock source text, Settings has no demo count. No console errors.
- Empty-dataset browser review on an isolated local data file: Dashboard and Projects show “ยังไม่มีโครงการจริงในระบบ” and “Boring Boiler จะเริ่มมีข้อมูลหลังจาก Historical Research หรือ Weekly Scan ครั้งแรก”; Alerts remains empty; no demo/mock wording appears.
- `npm run test:boiler`: 28/28 pass, including operational empty-store behavior and historical import from zero projects. `npm run build:boiler`, `npm test` (60/60), `npm run build`, JavaScript syntax checks and `git diff --check -- boring-boiler package.json`: pass.
- No deployment, DNS, production environment variable, production database, LINE/email or external monitoring changes occurred.

# Local verification — 9 September 2026

## Thai-first operating model / schema v3 iteration

- Updated the local-only app for Thai-first user-facing intelligence copy while preserving Boring Boiler branding, tagline, company names, project names, source titles, URLs and technical terms such as Boiler, ESP, EPC, TPH, Biomass, RDF, Cogeneration, Steam, Retrofit, Revamp and Procurement.
- Added weekly operating metadata only: `cadence_days: 7`, `last_successful_scan_at`, `next_scheduled_scan_at`, per-source `last_checked_at`, signal `first_detected_at` / `last_updated_at`, project `last_meaningful_change_at`, and prepared quarterly deep-review fields. No collector, scheduler, LINE/email integration or production monitoring is active.
- Added optional relationship intelligence: project responsible person with public/source provenance, private `myContacts[]` supplied by Ekathit/trusted data only, relationship route decisions, and unsent Thai outreach drafts when a project is interesting enough for contact. Missing responsible person and missing My Contact remain valid states.
- Re-imported the historical pilot locally: 27 historical research projects, 27 historical source signals, 39 total projects, 63 total signals, 3 existing mock alerts, 0 auto-sent drafts. All historical responsible-person/My Contact fields remain empty instead of being invented from public research.
- `npm run test:boiler`: 27/27 pass, including weekly cadence defaults, signal/project scan metadata, optional unknown/empty contacts, multiple My Contacts per company, the same My Contact across company projects, route branching, and outreach drafts that remain unsent and do not fabricate boiler procurement.
- `npm run build:boiler`, `npm test` (60/60), `npm run build`, JavaScript syntax checks and `git diff --check -- boring-boiler package.json`: pass.
- Browser review on `http://127.0.0.1:5180`: login with local password works; Dashboard, Projects, Alerts and Settings load; project search works; UPOIC drawer shows Thai contact section with “ผู้รับผิดชอบโครงการ”, “คนที่ผมรู้จัก”, “เส้นทางที่แนะนำ”, no draft when not contact-worthy, and preserved source title. Settings shows schema v3, 7-day cadence and no automation/sending. No console errors.
- Local server was restarted with `npm run dev:boiler`. No deployment, DNS, production database or production environment variable changes occurred.

# Local verification — 8 September 2026

## Intelligence specification / schema v2 iteration

- Reviewed all 25 supplied presentation slides and all 19 ESP proposal pages, including visual inspection of image-only reference tables and scope matrices. Reviewed the official website and linked catalogue. No historical prospect research or project imports.
- `npm run test:boiler`: 23/23 pass, including additive migration, byte-preserving backup, future-schema rejection, standalone partner ESP, separate confidence/fit/strength, evidence linking, original units/conflicts, unknown publication dates, prevention of mock/real mixing, and no automatic alerts for historical/NOISE intake.
- `npm run build:boiler`, `npm test` (60/60), `npm run build` and new JavaScript syntax checks: pass. Public output contains no Boring Boiler intelligence or proposal content.
- Actual dev-server regression test denies access to the private evidence/specification Markdown in addition to data, secrets and backend source.
- Browser: existing password works after restart; original two attention cards and 12 projects remain; Projects search, drawer, Alerts (3) and Settings (schema v2) load. No browser exceptions or console errors.
- Verified every pre-existing project/signal field and all human activity/alert records against a local checkpoint. The schema-v1 backup matches the original file bytes. No reset or replacement of user history.
- Local server remains on http://127.0.0.1:5180. Password, production configuration and source attachments were not changed.
- Dashboard appearance and manual actions remain unchanged. Future research assessment fields are stored but not yet exposed in a research UI; classifier/import/matching/alert-decision adapters remain deferred.

## Original V1 shell verification (prior iteration)

## Automated

- `npm run test:boiler`: 12/12 pass.
  - Unauthorized data access and mutations, bad credentials, HttpOnly/Strict cookie, session expiry, logout, foreign Origin/Host rejection, login throttling.
  - Activity validation, contact updates, historical-contact ordering, notes, dismiss/reopen/snooze, stage-change alerts, project-wide snooze across multiple alerts.
  - Twelve linked mock projects across six sectors, source labeling, collector deduplication, snooze expiry and on-disk persistence.
  - Actual local Vite server: UI loads; direct and `/@fs` access to data, credentials, backend source and surrounding store files returns 403.
- `npm run build:boiler`: pass; isolated client build.
- `npm test`: 60/60 existing repository tests pass.
- `npm run build`: existing public application builds successfully.
- Public build scanned for Boring Boiler branding, mock company data and session identifier: no matches.
- Node syntax checks for new server/config/test JavaScript: pass.
- No lint/typecheck scripts are configured in this JavaScript repository.

## Browser (agent-browser / Chromium)

- Private sign-in screen loads; wrong password shows an error; configured local password opens workspace.
- Initial dashboard displays two attention projects, why now, recommended actions, relationship and last contact; 12 radar projects.
- Mark contacted changes relationship/contact date, resolves the alert and reduces attention count.
- Dashboard seven-day snooze removes the attention card. Alerts lists it under Snoozed; reopening returns it to actionable.
- Alert dismissal and one-day snooze update tab counts. Empty actionable state works.
- Projects search for TPIPP returns one project; combined WATCHING filter returns the correct empty state; clearing filter restores it.
- Drawer opens from project table and attention card; stage and relationship are editable. Moving TPIPP to CONTACT_NOW creates an alert.
- Source details expand with source type, publication/detection dates and clearly labeled placeholder link.
- Note saves without creating a contact; a Visited record persists and updates relationship. Reload retained stage, relationship and activity history.
- Native modal closes via Escape; background is inert while open; focus returns to trigger.
- Settings displays workspace and disabled integrations.
- Sign-out returns to sign-in; data fetch after logout returns 401.
- Desktop and 390px mobile views inspected, including full-width project drawer.
- Fresh browser session after fixes: no application exceptions or console errors. Vite debug and React DevTools informational logs only.

## Issues fixed during verification

- Corrected Host-header test transport: Node fetch ignored its Host override; a raw HTTP request now exercises the intended rejection.
- Moved mutation feedback inside the modal so confirmations/errors are visible.
- Separated the React entry point from the app component to avoid duplicate roots during hot reload.
- Denied private filesystem paths in Vite; regression-tested the actual HTTP behavior, not just API authentication.
- Project-wide snooze now covers multiple actionable alerts.
- Closed HTTP connections before Vite shutdown to prevent hanging test-server cleanup.

Only locally created mock records were modified during checks. Browser test data is archived in ignored `.local/browser-test-data.json`; the current data is restored to the initial scenario for review. No production deployment, database, environment variable or DNS changes occurred.
