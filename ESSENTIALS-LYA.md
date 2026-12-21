# Ask Lya for Essentials

Deploy the signed Essentials handler from vilar-os PR 112 and apply the Essentials Lya migration before enabling the website release. Use the existing service and signing configuration. No new model key belongs on the website.

## Account activation

The demo uses fictional units. In production, an authenticated landlord with an active unit can request Ask Lya from their workspace. The email link opens a draft. Verify the account owner and confirm the monthly add-on separately before enabling access. The app does not charge a card or send a message on selection.

Using the service role, insert or update essentials_lya_access for the verified owner_id and set enabled to true. Setting enabled to false suspends Ask Lya. Leave phone_line null and minutes zero for text only. Only the service role can change entitlements. The question endpoint shares the existing public Lya quota. Review capacity before increasing usage.

The browser computes results for the selected month and units. Repair and message views cover all dates. The server receives the question, never a portfolio snapshot. The model chooses a bounded task or produces a draft with placeholders. Review a draft in the normal message editor. The model cannot send or edit records.

## Optional inbound phone reception

Use a dedicated verified Twilio number. Set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN in production secrets only. Assign the E.164 phone_line and 50 or 100 minutes to the approved owner in one update. Phone approval is independent of the chat flag. Never redirect an existing building or emergency line for testing.

Configure both endpoints as POST on the dedicated number.

- Voice URL https://www.vilar.ca/api/essentials/reception
- Completed call status URL https://www.vilar.ca/api/essentials/reception?step=completed

The English speech or keypad menu collects callback requests for repairs, leasing and general matters. It does not dispatch help. Each answered call reserves one minute. Completed durations are rounded up by call, with a monthly reset in Toronto time. Test a voice choice, keypad choice, hang-up, repeated delivery, rejected signature and cross-account inbox isolation before advertising phone reception. No automatic overage charges. Remove the phone assignment and set minutes to zero to disable it.

## Verification

Run Node 24 with `node --test tests/essentials*.mjs`, `node tests/public-lya.mjs` and `npm run build`. The demo is at `/essentials?demo=1&view=lya`. Outside production, the quick examples fall back to labelled local sample calculations. Confirm a free-text request through the signed bridge in production and use dedicated test identities to verify owner activation and tenant isolation.
