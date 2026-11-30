# Android app (Google Play)

The Play Store app is a **Trusted Web Activity (TWA)**: a small Android app that opens this website in Chrome with no address bar. There is no separate app code to keep in step. Website releases reach the app straight away; a new app build is needed only to change the icon, name, start address or Android settings.

Decisions behind the app's scope are in the Phase 0 notes and the user's choices of 10 and 17 November 2026: projects and news only; tabs News · Projects · Saved · More; push notifications in the first release; a Report button on comments; an offline page.

## How the website behaves inside the app

- **App mode.** The app opens `/news?app=android`. A small inline script in the public layout (`src/lib/app-mode.ts`) notices the marker, or Chrome's `android-app://<package>` referrer for links opened in the app, and sets `<html data-app="android">`. CSS then hides the website menu, footer, Install button and download banner and shows the bottom tab bar (`src/components/app-shell.tsx`). App mode is kept in `sessionStorage`, not a cookie: the app shares cookies with Chrome, so a cookie would turn the visitor's ordinary Chrome tabs into the app layout.
- **Hidden pages.** The homepage redirects to News inside the app. About and FAQ still open if someone follows a shared link, with the tab bar, but nothing in the app links to them. Contact hides its FAQ block. Mark website-only elements with `web-only` and app-only elements with `app-only`.
- **Welcome card** (`src/components/notifications/app-welcome.tsx`): shown once, on the app's first launch, with **Turn on notifications** (Android's Allow dialog) and **Not now**. Stored in `localStorage` as `wassa.app.welcomed`.
- **Native look:** the tab bar floats as a rounded pill above the bottom edge, with a tinted pill behind the active tab; app-mode CSS replaces the header's flag stripe with a plain border, uses smaller titles and spacing, removes the tap flash and text selection on controls. Use `web-only` / `app-only` spans for wording that differs (the Saved page).
- **More tab** (`/more`): updates, notification settings, call/WhatsApp/contact details, Privacy and Cookie settings. Not linked from the website.
- **News list** (`/news`): all stories, 12 per page. Linked only from the app; it is in the sitemap.
- **Offline page.** `public/notification-sw.js` is now registered for every visitor. It stores only `/offline.html` and the logo, and serves that page when a page load fails. It reloads automatically when the connection returns. Pages, projects, news and comments are never cached. The offline page has its own strict CSP in `next.config.ts`; the script hash there must match the file (a unit test checks it).
- **Comment reports.** Each comment has a Report button with an optional reason. Reports never hide a comment: Admins see "Reported comments" in Comments, then hide the comment or keep it ("dismiss reports"). One report per browser per comment; no IP address is stored. Google Play requires in-app reporting for apps with user posts.

## Notifications and Play policy

Checked 30 November 2026 against Android's notification-permission guidance and Google Play's policies.

- **Android 13+ permission:** notifications are opt-in. The app declares `POST_NOTIFICATIONS`, and Bubblewrap's `NotificationPermissionRequestActivity` shows Android's prompt when the website asks for permission. The website asks only after a tap on **Turn on notifications** (the invite explains what they are for first), never on launch.
- **Play policy:** there is no separate push policy. Notifications must serve the app's own features, be clearly from the app, carry no ads or promotion of other apps or services, and not imitate system alerts. Ours are titled "Wassa East project update" or "Wassa East news" and open the matching page. Keep them to project updates and news, not campaign messages or appeals.
- **Volume:** each device gets at most `NOTIFICATION_DAILY_LIMIT` (default 3) phone notifications for any 24 hours of updates; the rest are marked `skipped` but stay in Updates. Notification settings say so without naming the number. Untick "alert subscribers" for small corrections.
- **Icons:** the app uses its monochrome `ic_notification_icon`; website notifications in Chrome on Android use `/brand/badge-96.png` as the status-bar icon.
- **Data safety form:** declare **Device or other IDs** (the push subscription) as collected, for app functionality, not shared, and deletable by the user (Notification settings › Delete notification data). The privacy page's "Updates and optional notifications" section describes the same data.

## Website association (Digital Asset Links)

`/.well-known/assetlinks.json` is generated from two Coolify environment variables, and returns 404 until both are valid:

| Variable                    | Value                                                                                                                                                                                   |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ANDROID_PACKAGE_NAME`      | The app's package name: `com.wassaeast.tracker` (permanent once published; see DECISIONS.md)                                                                                            |
| `ANDROID_CERT_FINGERPRINTS` | SHA-256 signing fingerprints, comma separated: the **app signing key**, which signs both the Play app and the website APK (see below); while testing, optionally also the test-only key |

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
- Signing key: `./android.keystore` (inside `android/`, ignored by Git), alias `wassa-east`
- The navigation bar is white with the tab bar's border colour as its divider, and the status bar stays green in dark mode, because the site has no dark mode.

The project lives in `android/`. Its settings are in `android/twa-manifest.json`; everything else there is generated from that file. After changing it, regenerate with `bubblewrap update --skipVersionUpgrade` (or plain `bubblewrap update` to raise the version for a new upload), run from `android/`. Bubblewrap downloads the icons from the live site, so deploy icon changes first. `.gitattributes` keeps `twa-manifest.json` in LF line endings, because `manifest-checksum.txt` is a SHA-1 of its exact bytes and Bubblewrap asks to regenerate when they differ.

Keep the generated Android project in the repository, but **never** commit the keystore or its passwords. `.gitignore` already excludes `*.jks`, `*.keystore`, `keystore.properties` and the build output. Store the key and passwords in the password manager.

### Build machine setup (done 30 Nov 2026, Windows)

- Java 17 (Temurin) and the Android SDK from Android Studio (`%LOCALAPPDATA%\Android\Sdk`, with platform 36 and build tools 36.1.0, the version Bubblewrap 1.28 uses) were already installed.
- `npm install -g @bubblewrap/cli` (1.28.0).
- `~/.bubblewrap/config.json` points `jdkPath` and `androidSdkPath` at those, using forward slashes.
- Bubblewrap only accepts an SDK folder that has `tools` or `bin` at its top level; Android Studio's SDK keeps them in `cmdline-tools\latest\bin`. A directory junction `Sdk\bin` → `Sdk\cmdline-tools\latest\bin` satisfies the check. Bubblewrap only runs the SDK manager when build tools 36.1.0 are missing.
- If `bubblewrap build` says `'gradlew.bat' is not recognized`, the shell has `NoDefaultCurrentDirectoryInExePath` set; clear it for that command.
- Bubblewrap runs `apksigner` through the shell without quoting the Java path, so a JDK under `C:\Program Files` fails at signing (`'C:\Program' is not recognized`). `jdkPath` therefore points at a junction without spaces, `C:\Users\asnah\.bubblewrap\jdk` → the Temurin JDK. The same shell call means the keystore password should contain only letters and digits.
- In PowerShell, run `bubblewrap.cmd` instead of `bubblewrap` if script execution is disabled.

### One signing key for Play and the website

The same **app signing key** signs the Play app and the APK offered on the website (decided 30 Nov 2026). Both copies therefore have the same signature: people can move between them without uninstalling, and `ANDROID_CERT_FINGERPRINTS` needs only that one fingerprint.

From `android/`, the key holder runs in their own terminal (keytool asks for the password; generate it in the password manager):

```text
keytool -genkeypair -v -keystore android.keystore -alias wassa-east -keyalg RSA -keysize 2048 -validity 10000
```

Back up `android.keystore` and its password to two places the same day: it is the only way to publish new website APKs. Then `bubblewrap build` asks for the keystore and key passwords (the same password for this key type) and writes `app-release-bundle.aab`, the file to upload to Play, and `app-release-signed.apk`, the website download. `keytool -list -v -keystore android.keystore -alias wassa-east` shows the key's SHA-256 fingerprint.

**In Play Console**, when creating the first release, choose to use your own app signing key instead of a Google-generated one, and upload this key with Google's PEPK tool as Play Console describes ([Play App Signing](https://support.google.com/googleplay/android-developer/answer/9842756)). This choice cannot be changed after the first release. Afterwards, Test and release › App integrity must show the same SHA-256 as the website APK.

### Website download

`/download` offers the APK, linked from the homepage app banner and the Install App dialog. Until an APK is published, the page returns 404 and nothing links to it. To publish or update it:

```text
npx tsx scripts/publish-apk.ts android/app-release-signed.apk --fingerprint <the key's SHA-256>
```

The script reads the package, version and signer with the Android SDK; refuses another package, a different key from the published one, the test-only key and an older version; then copies the file to `public/downloads/wassa-east-project-tracker-v<versionCode>.apk` and records its size and SHA-256 in `src/lib/android-apk.json`. `--fingerprint` is needed only the first time. Commit both, open a PR and merge. The APK is served with the Android file type and cached for a year, because each version has its own file name. A unit test checks the recorded details against the file.

Projects and news reach the app by themselves. Publish a new APK only when the app changes (icon, name, colours, settings): raise the version with `bubblewrap update`, build, upload the bundle to Play and publish the APK.

Android developer verification applies to apps installed from outside Play: enforced in Brazil, Indonesia, Singapore and Thailand from 30 Sept 2026, with a worldwide rollout planned for 2027. Make sure `com.wassaeast.tracker` is registered to the verified developer account.

Test on a phone installed from Play's internal testing track as well as from the website APK.
