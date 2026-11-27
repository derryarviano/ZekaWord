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
The visual review suite still has an unresolved timeout; do not treat its screenshots
or this source snapshot as proof that the migration is complete.

## Getting Started

This project is a starting point for a Flutter application.

A few resources to get you started if this is your first Flutter project:

- [Learn Flutter](https://docs.flutter.dev/get-started/learn-flutter)
- [Write your first Flutter app](https://docs.flutter.dev/get-started/codelab)
- [Flutter learning resources](https://docs.flutter.dev/reference/learning-resources)

For help getting started with Flutter development, view the
[online documentation](https://docs.flutter.dev/), which offers tutorials,
samples, guidance on mobile development, and a full API reference.
