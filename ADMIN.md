# Vilar Admin

The commercial workspace lives at /admin in the Next.js website. It has no marketing links and is independent of the resident and building manager portals. There is no public account registration. The static presentation at /admin/ uses fictional local data exclusively. Use Reset sample data to discard edits.

## Activation

1. Keep NEXT_PUBLIC_SHOWCASE unset on Vercel. Production requires server-only SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY for the same project as pilot_requests. SUPABASE_PUBLISHABLE_KEY is an optional server-side override for Auth requests. Never copy production keys to a public preview.
2. The migration 20261214105735_vilar_commercial_admin is already applied on Vilar-OS. For an independent test project, provision a compatible pilot_requests table before applying this migration. It creates no administrators.
3. For a new user, apply the invites migration and have the database owner insert the approved lowercase email in vilar_admin_invites. Use Request my invitation on /admin once. The email links to the production origin and requires a strong password. The shorter of Supabase Auth expiry and 24 hours applies. Check sent_at and claimed_at, then confirm membership. Failed or expired links require a manual review and a fresh invitation or verified account recovery. Never forward activation links. For an existing account, verify the intended confirmed account and its UUID in Supabase Auth. Grant only this UUID membership in public.vilar_admin_members through an authorized database administrator. Verify a single matching record. Never grant all Auth users access or rely on client metadata. Remove that membership to revoke dashboard access on the next request.
4. Test the authorized session over HTTPS, then sign out. A session uses a Secure, HttpOnly, SameSite=Strict cookie for at most one hour. The server checks the current user and the separate membership on every read and update. Enrolled accounts must also provide their authenticator code. Use Two-step verification to enrol a TOTP authenticator in the signed-in Vilar OS account. Recovery starts at /admin/recover, uses the registered mailbox and still requires an enrolled second factor.
5. Check that the production API returns 401 while signed out. In an isolated test project verify that an incoming form becomes a new lead, assign a follow-up, edit from two sessions to confirm stale edits are rejected, then reconcile the saved record with Supabase.

## Operating conventions

- A website lead represents one pilot_requests record. Its original contact information and request remain read-only. Email-only fallbacks from a failed database insert require manual entry. New manual leads are CRM-only and do not dispatch messages.
- Confirm a meeting with the prospect first. Set the Walkthrough stage and record the Toronto time. The dashboard does not send calendar invitations.
- The Pilot stage defaults to a day 15 review and a day 30 decision. Expired pilots remain visible until a human records the outcome. A paid contract must be recorded as Customer to count toward recurring revenue.
- Monthly amounts are in CAD before tax. A CRM quote starts with the published single-building minimum and rate. Adjust the amount for negotiated contracts, multiple buildings or custom pricing. Costs are manual monthly equivalents. Profit and margin are management estimates, not accounting statements.
- Analytics uses daily aggregate increments keyed to Toronto time. The browser counts each site visit and demo session at most once per tab per day when session storage is available and Do Not Track is off. Counts may include bots or repeated tabs. No visitor IDs are stored. Website visits and conversions have different denominators.
- The dashboard refreshes while visible every two minutes. Data reads page through 500 rows per query with a 100-page safety limit per source. Private exports contain contact data. Store them only in approved locations.

## People and modules

Use People & access for a building provisioned with a unit list. Import CSV rows with Unit,Name,Email (up to 500 people per batch) or add an employee with selected modules. Review a profile and explicitly confirm its invitation. Revocation removes access on the next server request. Managers, employees and residents require distinct accounts. The pilot supports one building per email. A primary manager is assigned during onboarding, separately from the imported directory.

Residents see their own requests and bookings. Employees receive work orders and individually selected tools. The Modules screen changes the building entitlement immediately without changing pricing or executing a charge. Disabled modules are removed from staff permissions. Re-enable each employee’s permissions as needed. The four original modules are joined by team inbox, amenity requests, inspections, parking assignments, call logging and routing, visitor records, a manual CAD ledger and order insights. These tools do not include connected AI, automatic translation, floor plan scanning, actual intercom control, payment processing or ERP synchronization. Never use the manual call log as an emergency dispatch service.

## Verification

Run node tests/admin.mjs, node tests/invite.mjs, node tests/onboarding.mjs, node tests/access.mjs and node tests/requests.mjs on Node 24. Both suites use in-memory HTTP fixtures. Run npm run build for the server deployment and bash showcase.sh for the static sample. The static build must not receive live data.


## Building approvals

Apply the migrations in chronological order. Save a lead and reopen it in Leads. Choose Set up pilot. Verify the manager address independently. One manager can hold one pilot grant. An existing manager must have a confirmed account without roles or assignments. Staff cannot be pilot managers.

1. Configure the building, manager and modules. Work orders are always included.
2. Upload a UTF-8 CSV with a Unit column, paste a list or generate consecutive numbers. Only identifiers are accepted. Preserve leading zeros, one per row, with no resident details. Current limit is 5,000 per building. Review the exact count against the lead before approval.
3. Confirm to create the organization, building, module permissions and unit directory together. The 30 days start at approval in Toronto time. No invoice is created. Opening the preview simulates this flow locally.
4. Delivery uses the existing server-only Resend settings. A new manager sets a password via the private 48-hour link and signs in to app.vilar.ca. A confirmed, eligible manager receives sign-in instructions. No password reset is performed. Reopen the lead for delivery status. Resend after one minute to rotate a pending link. A failed delivery does not duplicate the building. Email acceptance by the provider does not attest to inbox placement.
5. Work orders accept a registered unit or common area. Turnovers require a listed unit. The newest 200 records are visible per module. Normal full-platform onboarding beyond the pilot workspace is separate.

Approval creates an organization and building, binds the verified account, and starts a 30-day pilot in Toronto time. It requires the current lead revision. Customer keeps this grant active, Lost pauses it, and Pilot restores only the original time window. These stages change access immediately. A CRM-only pilot without a grant never authorizes a login. Use the static showcase for simulations.

## Pilot duration

Apply 20261217170000_pilot_30_days.sql before enabling new 30-day pilots. Both server onboarding paths store the midpoint review 15 days after activation. Existing buildings retain their approved dates. CRM-only records have no tenant access. Their stored duration is independent of the access grant.
