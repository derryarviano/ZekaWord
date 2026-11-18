# Stable pet animation and APK preview — 3 November 2026

APK: artifacts/apk/WOPH-preview-MyPet-2026-11-03.apk
Package: com.zeka.woph.dev, versionCode 2, versionName 0.1.0-preview.20261103.
Size: 87,603,920 bytes. SHA-256: 1657F9DDBDE0E7E0E5CEB01AC2F9E40667517ED006D021C1B7826B802D4161A9.

Animation now uses one fixed base body/head. Blinking, sleeping and eating are small registered facial overlays; the full-character sprite sheet is no longer switched at runtime. Whole-character scaling/rotation was removed. Clothing and accessories keep the same anchor and canvas in all animation states. Greeting feedback changes brightness only. Reduced-motion settings disable repeated overlay animations.

scripts/prepare-pet-animation.cjs prepares the lossless WebP base and four expression overlays from the existing artwork, aligns eye/mouth patches and protects the original nose. It also asserts fixed silhouette occupancy and unchanged opaque pixels outside the expression regions (allowing at most one channel value for compositing rounding). All five states passed with zero silhouette, body-outside-expression and nose changes. See artifacts/pet-animation/registration-report.json and registered-animation.gif.

Browser verification confirmed exactly equal element positions/sizes for the body, head and worn shirt before/after sleep, all expression images loaded, no root transform, and no horizontal overflow at 390px. See browser-layout-check.json. This is browser verification; the new APK has not been installed/tested on a physical phone in this session.

The debug APK built successfully offline. APK Signature Scheme v2 verified; the signing certificate matches the earlier preview. All 28 JavaScript test files passed. scripts/verify-preview-package.ps1 verified 101 packaged files against their current source hashes, including all 36 wardrobe items and expression assets. Old 3D assets and the moving whole-character sheet are excluded. Build asset preparation now uses Sync to avoid stale leftover preview files.
