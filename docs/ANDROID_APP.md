# Android app (Google Play)

The Play Store app is a **Trusted Web Activity (TWA)**: a small Android app that opens this website in Chrome with no address bar. There is no separate app code to keep in step. Website releases reach the app straight away; a new app build is needed only to change the icon, name, start address or Android settings.

Decisions behind the app's scope are in the Phase 0 notes and the user's choices of 10 and 17 November 2026: projects and news only; tabs News · Projects · Saved · More; push notifications in the first release; a Report button on comments; an offline page.

## How the website behaves inside the app

- **App mode.** The app opens `/news?app=android`. A small inline script in the public layout (`src/lib/app-mode.ts`) notices the marker, or Chrome's `android-app://<package>` referrer for links opened in the app, and sets `<html data-app="android">`. CSS then hides the website menu, footer, Install button and download banner and shows the bottom tab bar (`src/components/app-shell.tsx`). App mode is kept in `sessionStorage`, not a cookie: the app shares cookies with Chrome, so a cookie would turn the visitor's ordinary Chrome tabs into the app layout.
- **Hidden pages.** The homepage redirects to News inside the app. About and FAQ still open if someone follows a shared link, with the tab bar, but nothing in the app links to them. Contact hides its FAQ block. Mark website-only elements with `web-only` and app-only elements with `app-only`.
- **More tab** (`/more`): updates, notification settings, call/WhatsApp/contact details, Privacy and Cookie settings. Not linked from the website.
- **News list** (`/news`): all stories, 12 per page. Linked only from the app; it is in the sitemap.
- **Offline page.** `public/notification-sw.js` is now registered for every visitor. It stores only `/offline.html` and the logo, and serves that page when a page load fails. It reloads automatically when the connection returns. Pages, projects, news and comments are never cached. The offline page has its own strict CSP in `next.config.ts`; the script hash there must match the file (a unit test checks it).
- **Comment reports.** Each comment has a Report button with an optional reason. Reports never hide a comment: Admins see "Reported comments" in Comments, then hide the comment or keep it ("dismiss reports"). One report per browser per comment; no IP address is stored. Google Play requires in-app reporting for apps with user posts.

## Website association (Digital Asset Links)

`/.well-known/assetlinks.json` is generated from two Coolify environment variables, and returns 404 until both are valid:

| Variable                    | Value                                                                                                                                                                                     |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ANDROID_PACKAGE_NAME`      | The app's package name: `com.wassaeast.tracker` (permanent once published; see DECISIONS.md)                                                                                              |
| `ANDROID_CERT_FINGERPRINTS` | SHA-256 signing fingerprints, comma separated: the **Play App Signing** key from Play Console › Test and release › App integrity, plus the upload key while testing locally signed builds |

Changing them needs a restart, not a rebuild. Check the result with Google's [Statement List tester](https://developers.google.com/digital-asset-links/tools/generator). If the association fails, the app still opens but shows a browser bar.

## Building the app (step 2)

Use [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) with the live manifest (`https://wassaeastprojecttracker.com/manifest.webmanifest`). Settings that differ from Bubblewrap's defaults:

- Start URL: `/news?app=android`
- Package name: `com.wassaeast.tracker`, the same as `ANDROID_PACKAGE_NAME`
- App name: `Wassa East Project Tracker`; launcher name: `Wassa East` (both come from the manifest)
- `enableNotifications: true`, so web push is shown as the app's notifications (Android 13+ asks permission on the first "Turn on notifications" tap)
- A white-on-transparent monochrome icon for the status bar: `monochromeIconUrl` points at `/brand/icon-monochrome-512.png`, also listed in the web manifest with `purpose: "monochrome"`. Without it, Bubblewrap would make the notification icon from the main icon, which shows as a white square.
- Target the current Play target SDK (API 36 when checked in November 2026)
- `minSdkVersion: 24` (Android 7.0). Bubblewrap's default of 21 fails the build, because its browser helper library needs 24.
- Signing key: `./android.keystore` (inside `android/`, ignored by Git), alias `upload`

The project lives in `android/`. Its settings are in `android/twa-manifest.json`; everything else there is generated from that file. After changing it, regenerate with `bubblewrap update --skipVersionUpgrade` (or plain `bubblewrap update` to raise the version for a new upload), run from `android/`. Bubblewrap downloads the icons from the live site, so deploy icon changes first. `.gitattributes` keeps `twa-manifest.json` in LF line endings, because `manifest-checksum.txt` is a SHA-1 of its exact bytes and Bubblewrap asks to regenerate when they differ.

Keep the generated Android project in the repository, but **never** commit the keystore or its passwords. `.gitignore` already excludes `*.jks`, `*.keystore`, `keystore.properties` and the build output. Store the key and passwords in the password manager.

### Build machine setup (done 30 Nov 2026, Windows)

- Java 17 (Temurin) and the Android SDK from Android Studio (`%LOCALAPPDATA%\Android\Sdk`, with platform 36 and build tools 36.1.0, the version Bubblewrap 1.28 uses) were already installed.
- `npm install -g @bubblewrap/cli` (1.28.0).
- `~/.bubblewrap/config.json` points `jdkPath` and `androidSdkPath` at those, using forward slashes.
- Bubblewrap only accepts an SDK folder that has `tools` or `bin` at its top level; Android Studio's SDK keeps them in `cmdline-tools\latest\bin`. A directory junction `Sdk\bin` → `Sdk\cmdline-tools\latest\bin` satisfies the check. Bubblewrap only runs the SDK manager when build tools 36.1.0 are missing.
- If `bubblewrap build` says `'gradlew.bat' is not recognized`, the shell has `NoDefaultCurrentDirectoryInExePath` set; clear it for that command.

### Upload key and signed build

From `android/`, the key holder runs in their own terminal (keytool asks for the password; generate it in the password manager):

```text
keytool -genkeypair -v -keystore android.keystore -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

Back up `android.keystore` and its password to two places the same day. Then `bubblewrap build` asks for the keystore and key passwords (the same password for this key type) and writes `app-release-bundle.aab`, the file to upload to Play, and `app-release-signed.apk` for sideloading. `keytool -list -v -keystore android.keystore -alias upload` shows the upload key's SHA-256 fingerprint.

Test on a phone installed from Play's internal testing track, not only a locally signed APK, because the Play App Signing fingerprint differs from the upload key.
