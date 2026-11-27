# WOPH first public release: acceptance decision

Package: `com.zeka.woph`. This records the owner's existing release instructions
and the project manager's acceptance scope. It does not declare unperformed
tests successful or replace Google review, legal review or store requirements.

## Evidence and scope

- Play-signed version 11 was installed over version 9 without erasing family
  data. Google Play supplied all three approved prices on the physical phone.
- The owner completed a Google license-test purchase using the always-approved
  test card. Google returned ACTIVE, ACKNOWLEDGED and testPurchase=true. WOPH
  displayed Premium active. Pressing Restore purchases subsequently displayed
  "Purchases restored. Premium is active for this family."
- Sixteen current subscription policy/synchronization tests pass, including
  refund/revocation, expiry, cancellation, renewal, unavailable Google responses,
  account binding, deleted-account handling and encrypted-receipt retention.
  Refund behavior is simulated provider-response coverage, not a physical refund.
- The owner has only one physical Android and explicitly directed release to
  proceed with that constraint. The earlier isolated clean-state Android test
  restored three synthetic answers without transferring a login session; the
  current phone additionally verified Google purchase restore. This is an
  accepted first-release alternative, not a two-device test.
- The owner heard representative English/Indonesian audio on Android and called
  it clear and comfortable; accepted current audio at about 80% and deferred
  further audio refinement to later work. First release requires matching
  distribution evidence for every shipped recording and that sample review.
  Full-catalog educator/listening review remains incomplete and is not relabelled
  as complete. Reported pronunciation refinement, including "meja", remains a
  follow-up quality task.
- Store identity assets and existing home/Twin Connect screenshots were visually
  reviewed; both bilingual descriptions were saved as production drafts with
  current free access and subscription disclosure. Higher-resolution/additional
  screenshots are a follow-up promotion improvement.

## Checks that remain mandatory

This acceptance profile does not waive parent authentication, consent, data
region, encrypted receipt handling, deletion/retention, current server security,
purchase verification, audio distribution rights, correct signing, package and
target API, absence of secrets, final signed-artifact checks, or Console blockers.
Billing must use production mode before public review, and the final production
bundle must be distinct from the QA build. Public submission has not yet occurred.

The original full-catalog/two-device/physical-refund flags stay false. The release
checker uses named first-release alternatives backed by source-bound evidence,
rather than claiming those original tests passed. The default strict profile is
unchanged for builds without this explicitly selected acceptance profile.

Evidence: `artifacts/production-prep-20261125/first-public-acceptance.json` and
`artifacts/billing-qa-v11-20261125/`. Payment-account review was reported complete
by the owner; current Console validation must still be observed.
