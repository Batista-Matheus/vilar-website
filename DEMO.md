# Verified Vilar OS demo

The commercial site serves /demo and /fr/demo. The dashboard is /admin#demos and uses existing staff membership. The Vilar OS application runs the sample building at demo.vilar.ca. Existing app.vilar.ca accounts and pilot entitlements stay separate.

## Rollout

1. Run tests/demo.sql after the demo migration inside a rollback transaction on a disposable Postgres database with the existing commercial tables, functions and roles. Run node --experimental-strip-types tests/demo.mjs and tests/admin.mjs on Node 24, and tests/sales-demo.mjs in vilar-os. The HTTP fixtures mock all external requests.
2. Apply supabase/migrations/20261217145000_demo_access.sql to the commercial Supabase project. The schema requires pilot_requests, vilar_admin_records, vilar_admin_pilots and vilar_admin_count. Staff-only calls must keep their Supabase service credential on the server. This migration sends no mail.
3. Confirm the production website has SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, PILOT_NOTIFY_FROM and a reply mailbox in PILOT_NOTIFY_TO. Add a high-entropy CRON_SECRET for the daily Vercel job, including retention cleanup when follow-ups are off. Keep this key stable for signed opt-outs. Store no secrets in Git.
4. After approval, release the website before the Vilar OS gate. Verify the /api/demo endpoint, then release the corresponding OS branch. Use the canonical https://www.vilar.ca and https://demo.vilar.ca hosts. Verify link delivery and the session exchange with a controlled test mailbox before inviting prospects.
5. Enable commercial follow-ups only with approval, using a valid VILAR_MAILING_ADDRESS and VILAR_DEMO_FOLLOWUP=1 in the production website. Redeploy the website after changes. Existing registrations without a recorded consent remain excluded. To suspend sends remove the switch, redeploy, and leave the cron secret in place.

## Operational checks

- The initial email link is valid for 30 minutes. A visitor confirms on a POST. Seven days run from that confirmation. A new verified request after expiry can renew access. Dashboard entries merge repeat verifications by normalized email.
- Activity is optional. A session begins on an opted-in active visit after 30 minutes of inactivity. Time is approximate. Hiding the tab or remaining idle stops the heartbeat. The analytics view uses tools, roles and pricing events, never the messages. High interest requires a price visit plus either a return session or three active minutes.
- The job runs daily at 15:15 UTC. It claims at most 15 candidates per run and skips stale records 48 hours past expiry, non-demo inquiries and leads that have progressed. Review failed or stale provider states before scaling. A provider acceptance is not proof of inbox delivery.
- Turning off the follow-up switch suppresses the checkbox and outgoing follow-ups. Access emails remain separate. Signed opt-out links must stay reachable.
- Review deployments use browser-local sample records only. A simulated verification shows an example lead in the same browser tab, while historical activity in the dashboard comes from the sample fixtures. Neither this preview nor an anonymous visitor has read access to real contacts.
