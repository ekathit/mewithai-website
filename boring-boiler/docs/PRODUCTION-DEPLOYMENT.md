# Boring Boiler production deployment

Boring Boiler is deployed as a private internal Vercel application, separate from the public `mewithai.store` site. The intended production URL is `https://boring-boiler.mewithai.store`.

## Architecture

- Frontend: Vite + React, Thai-first private interface.
- API: Express app served through Vercel Serverless Functions at `/api/*`.
- Authentication: Supabase Auth email/password, with a server-side email allow-list.
- Production storage: Supabase PostgreSQL table `public.boring_boiler_store`, storing the existing Boring Boiler operational JSON document in `payload jsonb` under `app_key = boring-boiler-production`.
- Local development storage remains `boring-boiler/.local/data.json` and is never used by Vercel.

This keeps the existing intelligence schema intact while moving production persistence away from local JSON and Vercel's ephemeral filesystem.

## Required production environment variables

Set these in the Boring Boiler Vercel project, scoped to Production:

```txt
BORING_BOILER_AUTH_MODE=supabase
BORING_BOILER_SUPABASE_URL=https://your-project.supabase.co
BORING_BOILER_SUPABASE_ANON_KEY=your-supabase-anon-key
BORING_BOILER_SUPABASE_SERVICE_ROLE_KEY=your-server-only-service-role-key
BORING_BOILER_ALLOWED_EMAILS=ekathit@example.com
BORING_BOILER_STORE_KEY=boring-boiler-production
BORING_BOILER_ALLOWED_HOSTS=boring-boiler.mewithai.store
BORING_BOILER_CRON_SECRET=long-random-secret
```

Never expose the service-role key in browser code. Only Vercel API functions should receive it.

## Supabase setup

1. Create or select the Supabase project dedicated to private internal tools.
2. Run `boring-boiler/db/supabase-schema.sql` in Supabase SQL editor.
3. In Supabase Auth, create Ekathit's account manually. Do not add a signup link to Boring Boiler.
4. Where available, disable public self-registration in Supabase Auth settings. The application also enforces `BORING_BOILER_ALLOWED_EMAILS`, so an unapproved Auth account still receives no app access.
5. Add the production URL to Supabase Auth redirect/origin settings if required by the Supabase project.

## Data migration

Before migration, verify the local operational dataset contains no mock records:

```bash
npm run test:boiler
npm run cleanup:boiler:mock
```

Then migrate from local JSON to Supabase:

```bash
cd boring-boiler
npm run migrate:supabase
```

The migration script:

- upgrades the local JSON to the current schema if needed
- creates a backup in `boring-boiler/.local/backups/`
- records entity counts before and after
- refuses to migrate if mock/demo operational data is present
- refuses to overwrite a non-empty Supabase store unless `--force` is explicitly provided

Use `--force` only after exporting and reviewing the existing Supabase data.

## Backup and export

After login, `/api/export` downloads the current operational JSON export. Supabase project-level database backups should also be enabled according to the selected Supabase plan.

For local exports:

```bash
cd boring-boiler
npm run export:local
```

## Scheduled monitoring

`boring-boiler/vercel.json` defines a weekly Vercel Cron target at `/api/cron/weekly-scan`. The endpoint requires:

```txt
Authorization: Bearer $BORING_BOILER_CRON_SECRET
```

The current endpoint is intentionally safe and does not run collectors or AI calls yet. It exists so the production deployment has a protected scheduling hook ready for the future monitoring implementation without triggering cost on page load or login.

## Custom domain

Configure `boring-boiler.mewithai.store` on the Boring Boiler Vercel project. If DNS is not managed by Vercel, add the DNS record Vercel requests for that custom domain. Keep the public `mewithai.store` project unchanged.

## Local development

Local development keeps using `boring-boiler/.env.local` and `.local/data.json`:

```bash
npm run dev:boiler
```

The local login remains password-only. Production uses Supabase email/password plus the allow-list.

## Authorize or revoke users

To authorize a user:

1. Create the user's Supabase Auth account manually.
2. Add the email to `BORING_BOILER_ALLOWED_EMAILS` in Vercel.
3. Redeploy or trigger a Vercel environment refresh if needed.

To revoke a user:

1. Remove the email from `BORING_BOILER_ALLOWED_EMAILS`.
2. Disable or delete the Supabase Auth user.
3. Rotate credentials if account compromise is suspected.
