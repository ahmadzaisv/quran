# The phone app

The Android and iPhone app around the web app on the `gh-pages` branch, made with Capacitor. The web files are not copied here; `www.mjs` takes them from that branch when the app is built.

- `store-texts/` the texts, the answers for the store forms and the pictures
- `.github/workflows/apps.yml` builds both apps on every push: an Android APK to try on a phone, an unsigned AAB for Google Play, and a check that the iPhone app compiles

Nothing secret is kept here. Signing keys stay with the owner.
