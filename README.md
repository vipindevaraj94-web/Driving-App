# Vorfahrt driving trainer (Android)

A browser game for learning German road rules (StVO) by driving: junctions, signs, a long drive with Autobahn, parking manoeuvres and a mock driving test. This repo wraps the game in a small Android app using [Capacitor](https://capacitorjs.com/).

- `www/` is the game itself (one HTML file plus bundled three.js, effects, sky lighting and fonts). It runs fully offline.
- `.github/workflows/android.yml` builds the APK on every push to `main`.
- `resources/` holds the app icon.

## Get the APK

1. Open the repo's **Releases** page and the **Vorfahrt (latest build)** release (or the **Actions** tab, latest run, **Artifacts**).
2. On your Android phone, download `Vorfahrt.apk` and open it.
3. Allow "install unknown apps" for your browser or file manager when Android asks, then install.

To rebuild by hand: **Actions → Build Android APK → Run workflow**.

## Build locally (optional)

Needs Node 24, JDK 21 and the Android SDK.

```
npm install
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
```

## Credits

See `www/CREDITS.txt`. Game art and code are original; third-party parts are three.js (MIT), Poly Haven sky lighting (CC0), Barlow fonts (OFL) and Capacitor (MIT).
