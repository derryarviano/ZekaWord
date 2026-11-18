# Preview feedback revision 2 - 5 November 2026

User explicitly requested seven preview fixes and upload to Play Console. Work briefly stopped when automatic approval review hit a usage limit; the rejected command did not execute. User resumed; the same approved path then worked.

1. Interest checks: root cause was welcome-interest .welcome-selected opacity:1 even without selected state. Unselected checks are now hidden; choices remain empty until selected. Existing explicitly saved profile preferences are not silently erased.
2. Repeated nickname: confirmProfile was re-rendering an editable nickname question after account creation. It now shows the previously supplied nickname with hidden submission field. Nickname is required in its earlier welcome step; incomplete legacy setup retains a fallback. Two render regression tests passed, including escaping.
3. Zero-coin carrot: carrot disabled whenever balance<2 or pet sleeping; selectCare also checks current wallet before a drag begins. Core feed already rejects insufficient funds without spending or increasing stamina. Browser verified0coin button disabled.
4. Boy/girl hamster: petStyle was metadata only; the 2D renderer has the same body/face. Removed misleading style-choice controls, retained existing stored values and outfits. No new gendered art invented.
5. Parent lock: actual40px image overflowed28px .ph wrapper. Header wrappers now40px; read-only browser geometry confirmed centerOffset[0,0], button56x56 and glyph40x40.
6. Little Reader now precedes Word Transformer, after Syllable Steps and Word Workshop, in group/catalog order.
7. Summary actions now Play again first (primary), Try another one second (secondary); Indonesian Main lagi / Coba yang lain. Updated all summary engines and added Syllable Steps replay through the discovery entry so a new practice starts normally.

163 JS tests passed;2 additional nickname render tests passed. Existing family backend94 tests plus legacy profile case had already passed; this patch is frontend-only. Browser verified ordering/center/zero-carrot. No physical Android keyboard verification claimed.

Deployed image woph-account:preview2-20261105, IDsha256:a2473f9f0887107eb3a3405d60cc39ed23ba798877f07bedd626fa830b64f86c. Six live changed source resources hash-match local. No database, secrets or hosting region changed. Recovery and consent retained.

Refreshed pinned-SSH server security report. Server clock was about18minutes ahead of local build clock; original server timestamp is retained as serverObservedAt, and observedAt records actual local receipt of the live audit. Gate freshness logic was not weakened; source/encryption evidence matches.

Built and signed com.zeka.woph versionCode5/versionName0.2.2-rc, target36, billing disabled, public HTTPS origin. Bundletool, ZIP CRC, APK/apksigner and AAB/jarsigner verified. artifacts/closed-testing/alpha5-validation-20261105.json. Native keyboard handling changes from connected QA are included; real-device acceptance remains pending. Existing distribution-readiness flags were not fabricated. User has explicitly prioritized and authorized this closed-test update.

Console observed Alpha4 already available to selected testers on5November. Created release2 for Alpha5 and uploaded AAB; EN/ID notes prepared. EN/ID listing revised to describe9free activities,3worlds,free feed/sleep and speaking path, premium brush/clothes. Final submission status is tracked separately in alpha5-console-20261105.json; do not infer approval just from upload.

## Submission completed
Alpha release2/versionCode5 and EN/ID listing changes submitted successfully. Console heading changes-under-review, automatic quick checks running before dispatch, estimated up to33minutes at observation. No claim of Google approval or physical keyboard acceptance. Alpha4 previously confirmed available to selected testers. Existing37tester list retained; production unchanged. See alpha5-console-20261105.json and screenshot.
