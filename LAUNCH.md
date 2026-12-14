# Vilar commercial rollout

## Website release

- The existing Vercel project serves the Next.js application. Keep the current domain and the separate app.vilar.ca login. Use a preview deployment for review. Leave NEXT_PUBLIC_SHOWCASE unset on Vercel.
- Check the server variables in .env.example in Preview and Production. Use an isolated test project and controlled addresses to exercise delivery. Never copy live tenant details into a test. This release does not change the database schema.
- Run npm ci, node tests/requests.mjs on Node 22.18+ or Node 24, then npm run build. The automated tests replace all external HTTP calls with in-memory fixtures. bash showcase.sh creates the separate static presentation and replaces form submission with an email draft.
- Marketing checks the 60-day pilot, one building, launch prices, minimums and renewal language on the landing page, pricing, terms, PDF and proposal. Confirm voice allowances, equipment and launch duration in each order. Verify self-hosting, privacy and legal claims with responsible owners before making commitments.
- Test the header, menu, app login, sample workspace and both mobile and desktop forms. For one controlled request verify exactly one matching pilot_requests row, the support email, and a requester receipt. Check the database ID type. UUID primary keys prevent retries from creating duplicates. Legacy numeric keys use database allocation and require manual duplicate reconciliation. Confirm the sender domain and review abuse limits on the Vercel form endpoint.
- Team and requester messages use separate Resend keys. Receipts are limited to one per email, category and UTC day. A record in Supabase or an accepted team email is enough to acknowledge a request. Reconcile both channels. A walkthrough time is a preference in Eastern time, never a confirmed reservation. Check the team calendar and send a separate invitation.
- After approval, promote the verified revision. Recheck the live form and /sitemap.xml. Revert to the previous deployment for missing leads, login regressions or unexpected public content. Retain all submissions.

## Commercial follow-up

Check Vercel logs for [vilar] interest and [vilar] request accepted. The first measures page opens and form starts. Count distinct accepted request IDs separately from confirmed meetings. Compare stored, sent and receipt flags against the database and email delivery history for the first 48 hours. Assign one owner per inquiry and record the next action.

Ask how a resident reports a repair, how on-call coverage works, and what information is entered twice. Demonstrate the same request in both portals. Agree on a site lead, an activation date, supported integrations and the end-of-pilot process.

## Pilot scorecard and case study

1. Before activation, agree on minimum sample size, data source and a target. Record the baseline for the previous 30 days. Exclude automated acknowledgements in both periods.
2. At activation, train staff and check permissions. At day 7, confirm one real request from intake to closure. At day 30, review adoption and assign corrective actions.
3. On day 55, provide a written quote covering recurring and one-time costs. Review actual support time and voice usage internally.
4. At day 60, compare the final 30 days with the baseline using the same definitions. If the baseline is zero or sample size is insufficient, record an inconclusive result. Document the decision and either sign a paid agreement or arrange data return or deletion under the applicable terms.
5. Write a case study only with written permission. Include the building profile, dates, sample size, process change, result and limitations. Get approval for the exact copy before publishing.

