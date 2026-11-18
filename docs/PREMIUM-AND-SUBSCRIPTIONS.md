# WOPH Family — approved commercial decisions, 9 November 2026

User-approved Indonesia prices are Rp10,000 per month, Rp30,000 per 6 months, and Rp49,000 per year. Annual saves Rp11,000
against two six-month periods. Entitlement belongs to the parent account, covering all child profiles.
Free engines: Uppercase, Lowercase, Tracing and Twin Connect, equally in English and Indonesian.
Premium: remaining engines, everyday themed worlds, My Pet and pet store. Reports, profile management,
account backup, privacy and deletion remain free. No paid coins: coins are earned from learning.

Connected-account source now guards engine entry points, world quests and direct pet opening.
Locked children see a neutral grown-up help message and can return to free games. Parent password
gate precedes the package information; no direct child checkout. Recommendation chooses a free game
for non-premium accounts. Offline materials-review and .dev APK remain unmetered development demos,
not production subscription proof. Bundled web assets are not DRM; production access validation and
content delivery must be reviewed before claiming tamper-proof gating.

Proposed Google Play configuration (not yet provisioned): subscription product woph_family; base plans
monthly (P1M), six-months (P6M) and annual (P1Y), recurring, local ID prices as approved. Other countries use configured
Google local pricing. The real Play price/currency/period/renewal/cancellation terms must appear before
checkout. The static cards display approved Indonesia prices. Configure the seven-day free trial as
an offer on the monthly base plan for eligible new subscribers. Account deletion and Google Play subscription management are separate flows.

Remaining billing work BEFORE enabling payment or claiming subscriptions functional:
- Create actual product/base plans in publisher Console and configure regional prices/taxes.
- Fetch ProductDetails and choose an explicit base-plan offer; current legacy adapter chooses its first
  eligible offer and is not sufficient for multiple plans. Add loading/error/pending/cancel states and actual
  localized prices. Never charge a guessed price or accept a client premium flag.
- Server response validation now restricts verification to woph_family and base plans monthly, six-months, and annual,
  with account binding and timezone-qualified expiry. Mocked policy tests pass; actual Play purchases
  and lifecycle tests are still required before enabling Billing.
- Service-account credentials and automated refresh, Play Developer API, purchase acknowledgement,
  entitlement refresh/RTDN for refunds, renewals, grace/hold/revoke; no stale lifetime premium.
- License testers, test purchases, restore on another device, duplicate token/account isolation,
  cancellation/refund/expiry and reinstall tests on a Play-installed signed build.
- Update Data safety, privacy providers/retention and account deletion guidance for financial data.

These integrations are NOT complete. Billing stays disabled; no fake paid access or actual charges.
Cloud backup is independent from subscription state and cannot grant premium. Source access reads
server premium and expiry, not snapshot or localStorage flags. Do not switch Billing on solely because
package prices have been entered in source.
