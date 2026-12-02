# MeWithAI.store

Public website and hosted inquiry gateway. Build with npm ci and npm run build.
The gateway requires private MEWITHAI_GATEWAY_SECRET and MEWITHAI_INTAKE_URL deployment settings. Do not add their values to source.
Inquiry records are stored in the isolated MeWithAI Supabase project; no database server key is used by the website.
Payments, OAuth and live AI services are not enabled by this deployment.
