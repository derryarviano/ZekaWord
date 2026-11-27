# Parent password retry repair

Owner reported an error after entering an incorrect parent password. Existing
server authentication correctly rejects it with403; it was not weakened. This
change improves recovery rather than claiming a reproduced server crash.

- Explicit retry guidance in English/Indonesian for incorrect password, rate
  limiting, expired session and connection/server failures; raw server messages
  are no longer displayed by this dialog.
- Input editing clears the old error and invalid state. Incorrect-password
  response focuses/selects the field for correction without re-rendering it.
- Checking label and aria-busy; submit and close are restored in finally.
- Abort after15seconds; duplicate submission ignored; submit propagation stopped.
- Synthetic browser acceptance passed both languages for403,429,401,offline,
  correction and successful retry. No real passwords were used. Timeout code
  exists but timed-out-request acceptance was not exercised in that test.
- JavaScript syntax and Impeccable mechanical checks passed.

Deployed healthy immutable image `woph-account:parent-password-fix-20261125` via
separate override retaining the previous compose layers, family volume and
owner-only Google QA mode. Rollback on failed health was available. Live app.js
SHA256 `195a09a171701f624542f1d532a7be30b2f63c2695cbc932b37990c2c007c3e6`
matches local. Served index uses cache version20261125-password-retry. No APK
rebuild required to retrieve this hosted UI on next full application load.

Owner reports they entered parents area. The next ADB capture failed because
the phone disconnected; the pre-existing screenshot is stale and is not
evidence of the current screen or the deployed fix on physical Android. Native
purchase/restore acceptance remains pending. Do not erase data or submit an
actual paid checkout as a test transaction.
