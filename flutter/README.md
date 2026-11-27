# woph

Native Flutter migration of WOPH. **Work in progress, not production-ready.**

The existing web/Java production app and backend remain unchanged. The Android
preview package is `com.zeka.woph.flutterpreview` and cannot replace the published app.
See [MIGRATION.md](MIGRATION.md) for the remaining release gates.

From the repository root, export the approved content and assets:

```sh
node scripts/export-flutter-content.cjs
cd flutter
flutter pub get
flutter run --dart-define=WOPH_PREVIEW=true
```

Core, engine-opening, backup and keyboard-focus checks have been exercised.
On 27 November 2026, 78 automated checks passed, including 14 phone/tablet
render captures and eight narrow-screen/text-scaling checks in English and Indonesian.
The former visual-test timeout was resolved by mocking native channels in the test harness.
These renders are Flutter widget-test images, not physical Android device evidence.
Purchasing, production-data upgrades and final Android audio still require device validation.

## Getting Started

This project is a starting point for a Flutter application.

A few resources to get you started if this is your first Flutter project:

- [Learn Flutter](https://docs.flutter.dev/get-started/learn-flutter)
- [Write your first Flutter app](https://docs.flutter.dev/get-started/codelab)
- [Flutter learning resources](https://docs.flutter.dev/reference/learning-resources)

For help getting started with Flutter development, view the
[online documentation](https://docs.flutter.dev/), which offers tutorials,
samples, guidance on mobile development, and a full API reference.
