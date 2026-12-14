# Vilar Admin

The commercial workspace lives at /admin in the Next.js website. It has no marketing links and is independent of the resident and building manager portals. There is no public account registration. The static presentation at /admin/ uses fictional local data exclusively. Use Reset sample data to discard edits.

## Activation

1. Keep NEXT_PUBLIC_SHOWCASE unset on Vercel. Production requires server-only SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY for the same project as pilot_requests. SUPABASE_PUBLISHABLE_KEY is an optional server-side override for Auth requests. Never copy production keys to a public preview.
2. The migration 20261214105735_vilar_commercial_admin is already applied on Vilar-OS. For an independent test project, provision a compatible pilot_requests table before applying this migration. It creates no administrators.
3. For a new user, apply the invites migration and have the database owner insert the approved lowercase email in vilar_admin_invites. Use Request my invitation on /admin once. The email links to the production origin and requires a strong password. The shorter of Supabase Auth expiry and 24 hours applies. Check sent_at and claimed_at, then confirm membership. Failed or expired links require a manual review and a fresh invitation or verified account recovery. Never forward activation links. For an existing account, verify the intended confirmed account and its UUID in Supabase Auth. Grant only this UUID membership in public.vilar_admin_members through an authorized database administrator. Verify a single matching record. Never grant all Auth users access or rely on client metadata. Remove that membership to revoke dashboard access on the next request.
4. Test the authorized session over HTTPS, then sign out. A session uses a Secure, HttpOnly, SameSite=Strict cookie for at most one hour. The server checks the current user and the separate membership on every read and update. The current password form blocks password-only sessions for enrolled MFA accounts. Add the second-factor challenge before onboarding such an account.
5. Check that the production API returns 401 while signed out. In an isolated test project verify that an incoming form becomes a new lead, assign a follow-up, edit from two sessions to confirm stale edits are rejected, then reconcile the saved record with Supabase.

## Operating conventions

- A website lead represents one pilot_requests record. Its original contact information and request remain read-only. Email-only fallbacks from a failed database insert require manual entry. New manual leads are CRM-only and do not dispatch messages.
- Confirm a meeting with the prospect first. Set the Walkthrough stage and record the Toronto time. The dashboard does not send calendar invitations.
- The Pilot stage defaults to a day 55 follow-up and a day 60 review. Expired pilots remain visible until a human records the outcome. A paid contract must be recorded as Customer to count toward recurring revenue.
- Monthly amounts are in CAD before tax. A CRM quote starts with the published single-building minimum and rate. Adjust the amount for negotiated contracts, multiple buildings or custom pricing. Costs are manual monthly equivalents. Profit and margin are management estimates, not accounting statements.
- Analytics uses daily aggregate increments keyed to Toronto time. The browser counts each site visit and demo session at most once per tab per day when session storage is available and Do Not Track is off. Counts may include bots or repeated tabs. No visitor IDs are stored. Website visits and conversions have different denominators.
- The dashboard refreshes while visible every two minutes. Data reads page through 500 rows per query with a 100-page safety limit per source. Private exports contain contact data. Store them only in approved locations.

## Verification

Run node tests/admin.mjs and node tests/requests.mjs on Node 24. Both suites use in-memory HTTP fixtures. Run npm run build for the server deployment and bash showcase.sh for the static sample. The static build must not receive live data.


## Building approvals

Apply the vilar_pilot_grants migration and deploy the Vilar OS pilot workspace first. Save a lead and reopen it from Leads. Choose Set up pilot. Verify building details and a dedicated, confirmed manager email independently. Manager accounts are provisioned separately. No outreach or invoice is generated. Each manager can hold one pilot grant. The pilot is isolated from regular roles, company data, and demo content. Only work orders and the selected turnover, vendor and compliance tools are active. The workspace shows the newest 200 records per module. Standard customer onboarding to the full platform remains separate.

Approval creates an organization and building, binds the verified account, and starts a 60-day pilot in Toronto time. It requires the current lead revision. Customer keeps this grant active, Lost pauses it, and Pilot restores only the original time window. These stages change access immediately. A CRM-only pilot without a grant never authorizes a login. Use the static showcase for simulations.
