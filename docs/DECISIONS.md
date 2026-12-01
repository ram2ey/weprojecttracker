# Decisions and open work

The product decisions behind this project, and the work that is still open. They are recorded here so they move with the code, whichever machine is used. Newest first within each section.

When a decision changes, update its entry and give the new date. Don't delete the old reasoning without replacing it.

## Current status (30 Nov 2026)

- The website is live at https://wassaeastprojecttracker.com and deploys automatically when changes are merged into `main` ([AUTOMATIC_DEPLOYMENT.md](AUTOMATIC_DEPLOYMENT.md)).
- Step 1 of the Google Play app (the website side) is live: PR #28, plus PR #29 for the release tag fix.
- Step 2, the Android build with Bubblewrap, is ready to start: the package name, app name and account type are decided. See [Open work](#open-work).
- Release reliability fixes are done (PRs #31 and #32).
- The app is run independently by the developer under a consent letter from the Office of the MP (30 Nov 2026, below).

## Decisions

### Projects: edit after publishing, share button, status colours (1 Dec 2026)

- **Editing a published project:** the project editor shows **Edit project** on a published project. It opens a new draft copied from the published version; the public page keeps the published version until that draft is sent for review and approved (the existing revision flow, unchanged on the server). A locked revision now says why it is locked and how to change it, and links to the open draft if there is one.
- **Share icon** on project cards and project pages. Clicking it drops down a menu of where to share: WhatsApp, Facebook, X and Copy link, plus "More options…" for the phone's own share sheet where the browser supports it (phones and the Android app). Shared links are the public `/projects/<slug>` page. Component: `src/components/content/share-button.tsx`.
- **Status colours:** **Ongoing is amber**, Completed green, Planned neutral, and Delayed, Suspended and Cancelled red (`statusTone` in `src/lib/projects.ts`). Previously Ongoing was neutral and Delayed amber. Status badges get a coloured dot, and project cards a coloured stripe along the top.
- _Why:_ requested by the developer: published projects looked uneditable, people wanted to pass projects on through WhatsApp, and ongoing and completed work should be told apart at a glance.

### Staff uploads: 200 files per hour (1 Dec 2026)

- **Each staff account can upload up to 200 files per hour** (was 30). Set in `src/app/api/staff/content/[id]/media/route.ts`; the count lives in `app_rate_limit` under `uploads:<staff id>` and resets an hour after the first upload in the window.
- The other upload limits are unchanged: 10 MB and 40 megapixels per image, JPEG/PNG/WebP only, 100 files per record.
- _Why:_ with a single Admin doing all the photo uploads, 30 an hour was blocking normal batches. The limit stays so a stolen session can't flood the server.

### Motion: functional animation, page transitions in the app (30 Nov 2026)

- **Reverses part of the 5 Nov "no decorative motion" rule** for motion that explains something: touch feedback, where a page came from, what is loading. Nothing purely decorative. Definitions are in the Motion section at the end of `src/app/globals.css`.
- **App only (view transitions):** tabs crossfade; links into a project, story or setting slide in from the right, return links slide back; a news photo grows into its story page; the tab bar's pill glides to the active tab. Links tag their direction with `transitionTypes` (`tab`, `nav-forward`, `nav-back`); `src/components/page-transition.tsx` maps them to CSS. The header and tab bar have their own transition layers so the page never slides over them. The website keeps instant page changes. Android's back button is instant: Next does not run browser back as a transition.
- **Website and app:** a slight dip when buttons, cards, list rows and tabs are pressed; photos fade in once loaded (`fade-image.tsx`); shimmering placeholders while Saved and Updates load; the heart and the bell's count pop; removed Saved projects fade out; list and grid crossfade; the cookie banner, notification invite and dialogs slide in and out; filter, photo and FAQ panels open smoothly.
- Text is only moved, never faded, so contrast stays full (the accessibility checks run during tests). Everything stops for people who prefer reduced motion.
- _Why:_ testing on a phone, the app felt raw: taps gave no feedback (after the tap flash was removed) and pages snapped.

### Android app: welcome card and a native look (30 Nov 2026)

- **First launch shows a full-screen welcome card** in the app (never on the website): what the app is for, then **Turn on notifications**, which brings up Android's Allow dialog, or **Not now**. It appears once per phone; the smaller notification invite waits until it has been answered. If notifications are already on, or blocked, the card offers only **Get started**.
  - _Why:_ testing on a phone, the Android permission dialog never appeared unless the user found the bell. Asking in context with an explanation is Android's and Google's recommended pattern, rather than showing the system dialog unexplained at launch.
- **App mode drops website styling:** a floating, rounded tab bar (like native Android apps), a plain app bar instead of the flag stripe, smaller page titles and spacing, no tap flash, no text selection on controls, and app wording ("Saved", "on this phone" instead of "Favourites", "in this browser"). The website is unchanged.

### Notifications: daily limit per phone (30 Nov 2026)

- **Each phone gets at most three notifications for any 24 hours of updates** (`NOTIFICATION_DAILY_LIMIT`, default 3). Further updates are not pushed but still appear in Updates and the bell's count.
- This adds to "Notifications: everything by default" (12 Nov, below), which is unchanged: everyone still subscribes to everything with one tap.
- _Why:_ approving many projects at once, such as entering the launch projects, would otherwise send every subscriber one notification per project. Android's guidance and Play's spam policies discourage that, and people who are flooded turn notifications off or uninstall.
- The policy research behind this is in [ANDROID_APP.md](ANDROID_APP.md#notifications-and-play-policy).

### One signing key for Play and the website APK (30 Nov 2026)

- **The Android app is also offered as an APK at `/download`.** It is the same build as the Play app.
- **One app signing key** signs both: the developer creates it, signs the website APK with it, and uploads it to Play as the app signing key (Play App Signing with your own key, via PEPK) instead of letting Google generate one. The choice is fixed at the first Play release.
- _Why:_ identical signatures, so people can switch between the website APK and Play without uninstalling, and the website association needs one fingerprint. With a Google-generated Play key, the two copies could not update each other.
- **Risk:** losing the key means no more website APK updates (Play keeps its own copy for Play updates). Back it up to two places.
- How-to and the publish script: [ANDROID_APP.md](ANDROID_APP.md).

### New logo and app icon: the keystone arch (30 Nov 2026)

- **The national Coat of Arms is no longer used** in the logo, app icons or favicon. It was the crest in the old logo and icons. The consent letter does not cover it, and on an app that says it is not official, a national emblem as the icon would suggest the opposite to Google's reviewers.
- **The new mark:** an arch whose keystone is still being set. It stands for built work that is nearly done, with no national or government symbol. The arch is green #006B3F and the keystone red #CE1126. The shapes are in `src/lib/brand-mark.ts`, the single source for both the header logo and the icons.
- **Header logo:** the mark beside the wordmark **WASSA EAST / PROJECT TRACKER**, set as live text in Creato Display, so it is sharp at any size and its accessible name is "Wassa East Project Tracker". The "Staff workspace" label remains for staff pages. `public/brand/wassa-east-logo.png` is removed.
- **Icons:** `npx tsx scripts/generate-app-icons.ts` writes the 192/512, maskable, monochrome (white on transparent, for Android notifications) and Apple touch icons and `src/app/favicon.ico`. The Android project was regenerated from them.
- _Why:_ chosen from three concepts (progress pin, rising W, keystone arch) as the most distinctive, legible at 16 px, and suited to infrastructure projects.

### Independent developer, consent letter, package and name (30 Nov 2026)

The Office of the Member of Parliament for Wassa East Constituency has given a written consent letter ("Letter of consent for the publication of a constituency project tracking application"). It replaces the earlier plan in [PHASE_0_DECISIONS.md](PHASE_0_DECISIONS.md) for an office-owned publisher and Play account.

- **Who runs it:** the website and app are independently developed, owned, operated and maintained by **Ramsey Kwabena Asmah**. They do not represent the Government of Ghana or the Office of the MP. The Office permits use of the constituency's name, the MP's name and approved photographs (where usage rights are held), and approved project information, photographs and updates.
- **App name: "Wassa East Project Tracker"**, with **"Wassa East"** under the icon. This replaces "Wassa East Projects" in the install details, page titles and link previews.
- **Package name: `com.wassaeast.tracker`.** This replaces `com.wassaeast.projects` (24 Nov, below) before any build was made, because the letter names it. It is permanent once the first build is uploaded.
- **Play developer account:** personal, account name **ram2ey**, registered with the developer account email given in the letter.
- **On the website:** the footer, the app's More tab and About carry a notice that the app is independent and not official, with the Office's permission for its content. The privacy page names the developer as responsible for the service and gives the developer email for privacy requests (the email named in the letter, approved by the developer for public use). Contact details for project enquiries are still the office's.
- **The letter is the evidence for Google:** upload it with the government-app declaration, and answer that this is **not** an official government app. Before submitting, the letter needs the Office's letterhead and contact details (it refers to them), a date and the MP's signature, ideally with the office stamp.
- **Still open:** the letter says the developer "manages the publication of project updates". Office staff still have Admin accounts that can publish. Either the developer publishes, or the letter should be reworded (for example "together with authorised office staff"). The About page wording ("checked and approved before they are published") is true either way.
- _Why:_ the store listing, the privacy policy, the app and the letter given to Google must all describe the same developer.

### Google Play app: package name and account (24 Nov 2026)

- ~~**Package name: `com.wassaeast.projects`.**~~ Replaced on 30 Nov 2026 by `com.wassaeast.tracker` (above), before any build. It is permanent once the first build is uploaded. It is also the value for `ANDROID_PACKAGE_NAME` in Coolify.
- **Play developer account: personal.** Google's rules for personal accounts created after 13 Nov 2023:
  - the app must run a **closed test with at least 12 testers opted in continuously for 14 days** before production access can be requested. Internal and open tests don't count, and production access is still a separate review ([Google's testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465));
  - the developer name shown on the listing is the account holder's.
- *Note:* Google expects apps that are official government apps to be published from an organisation account with proof of authorisation. On a personal account, the listing and the app must not present it as an official government app, and should say who runs it and where its information comes from ([government information policy](https://support.google.com/googleplay/android-developer/answer/9514050)).

### Google Play app: step 1 details (17 Nov 2026)

- **Offline screen:** yes. A "You're offline" page appears only when a page fails to load. No project, news or comment content is stored on the phone.
- **Report button on comments:** it only flags a comment for review and never hides it. Each browser can report a comment once, with an optional reason (spam, abuse, private information, other). Admins see **Reported comments** and choose Hide comment or Keep comment (dismiss reports). Dismissals are recorded in the audit log.
  - *Why:* Google Play requires in-app reporting for apps that show user posts.
- **`/news` page:** open to everyone and in the sitemap, so shared links and search work. Only the app's tab bar links to it, and the website menu is unchanged.
- **Pages hidden in the app:** the homepage sends app users straight to News. About and FAQ still open from a shared link, but the app doesn't link to them.
- **App header:** a slim bar with the logo and the Updates bell. No menu button and no Install button. Notification settings are under More.

### Google Play app: scope and navigation (10 Nov 2026)

- The app covers **projects and news only**. The website itself is unchanged.
- It uses a bottom tab bar, **News · Projects · Saved · More**, and opens on News. More holds Updates, Contact and Privacy. Privacy must stay reachable for Google Play.
- Not shown in the app:
  - the homepage hero and "Meet Wassa East";
  - the About page;
  - the MP profile and constituency executives;
  - FAQ;
  - footer social links;
  - the "Browse by community" grid (the project filters still include community);
  - the Install App button and the download banner.
- **App mode is never stored in a cookie.** The app shares cookies with Chrome on the phone, so a cookie would switch the visitor's normal Chrome tabs to the app layout too. App mode is kept for the current tab only (`sessionStorage`). It switches on when the app opens `/news?app=android` or when Chrome reports that the visit came from the app. Details are in [ANDROID_APP.md](ANDROID_APP.md).
- *Why:* a focused app rather than a copy of the full website.

### Single Admin role (12 Nov 2026)

- Every staff account is **Admin** with every permission. There is no separate editor, approver or operator.
- An Admin may **publish their own work** without a second reviewer. Migration 0012 converted the old roles, and the stored value is still `super_admin`.
- Don't bring back role pickers, second-reviewer checks or "approver" wording. New permission checks go through `canSubmit`, `canApprove` and `canManageStaff` in `src/lib/security/policy.ts`.
- *Why:* a small office team, and the two-person review was slowing publishing.

### Notifications: everything by default (12 Nov 2026)

- The Updates feed and bell are open to every visitor, with no sign-up.
- One tap on "Turn on notifications", followed by the browser's own permission prompt, subscribes the phone to all project updates and news. There are no per-project, category or community Follow buttons. Settings can turn off news or individual categories.
- First-time visitors see a small invite banner instead of a browser prompt. Dismissing it hides it for 30 days.
- When an Admin approves a change, the "alert subscribers" box is ticked by default. Untick it for small corrections, because every approval can notify everyone.
- Don't bring back Follow buttons or a separate news sign-up unless the office asks for them.
- *Why:* every extra step reduces how many people sign up. Browsers still require one tap to grant permission.

### Push notifications in the first app release (10 Nov 2026)

- Push notifications ship with the first Google Play release, not a later update. This reverses the 5 Nov decision that removed push.
- The website notification system (12 Nov, above) is what the app uses.

## Open work

### Android app, step 2: build and submit

Package `com.wassaeast.tracker` on a personal Play account named ram2ey (decided 30 Nov 2026, above). The build is set up on the developer's laptop (30 Nov 2026): the Android project is in `android/` and an unsigned test build succeeds. How it was set up is in [ANDROID_APP.md](ANDROID_APP.md).

**Before starting (the account holder):**

- **Play Console account ready:** the fee is paid and identity and phone verification are complete. Identity checks can take days.
- **App name:** **"Wassa East Project Tracker"**, with **"Wassa East"** under the icon, as in the website's install details and the consent letter. Use the same name for the Play listing title.
- **Consent letter ready for Google:** on the Office's letterhead, dated and signed (see 30 Nov 2026, above).
- **Two backup places for the signing key**, for example the password manager plus a USB stick.
- **Start recruiting testers:** at least 12, ideally 15 or more, with Android phones and the Gmail addresses they use for Play.

**Build tools needed:**

| Tool | Approx. disk space |
|---|---|
| Java 17 (JDK) | ~320 MB |
| Android command-line tools | ~200 MB |
| Android build tools and the API 36 platform | ~300 MB |
| Gradle and its cache | ~0.7–1.2 GB |
| Bubblewrap (npm) | ~50 MB |

Total: about 1.5–2.5 GB. Android Studio and an emulator are not needed; test on a real phone from the internal testing link. Check what is already installed first (`java -version`, `ANDROID_HOME`, `~/.bubblewrap/config.json`). Bubblewrap can point at an existing JDK and SDK.

**The person holding the signing key creates it in the terminal**, typing passwords generated in the password manager. Passwords never go into chat, the repo or Coolify.

**Steps:**

1. ~~**Set up the build machine:** JDK 17 and the Android SDK.~~ Done 30 Nov 2026 on the developer's laptop, with the Android project generated in `android/`.
2. **Create the app signing key and build** the signed app with Bubblewrap ([ANDROID_APP.md](ANDROID_APP.md)). Back the key up the same day (below).
3. **Publish the website APK** with `scripts/publish-apk.ts` and the key's fingerprint, through a PR.
4. **Set `ANDROID_PACKAGE_NAME=com.wassaeast.tracker` and `ANDROID_CERT_FINGERPRINTS`** in Coolify, using the key's fingerprint, and restart. Check that `/.well-known/assetlinks.json` now returns the statement and that the app opens without a browser address bar. Until both are set, the file returns 404.
5. **Create the app in Play Console** with that package name. At the first release, upload your own app signing key (PEPK) instead of using a Google-generated one, then upload the bundle to the internal test track. Check that App integrity shows the same SHA-256 as the website APK.
6. **Recruit at least 12 testers** with Android phones and Google accounts, and start the closed test. Keep at least 12 opted in for 14 days in a row.
7. **Meanwhile:**
   - complete the store listing (with who runs the app and where its information comes from), screenshots, content rating, target audience, Data safety form and government-app declaration, answering "not an official government app" and attaching the consent letter ([GOOGLE_PLAY_SUBMISSION_PLAN.md](GOOGLE_PLAY_SUBMISSION_PLAN.md));
   - fix what testers report.
8. **Apply for production access** after the 14 days, then submit the production release.

**The app signing key (keystore) must be backed up to at least two places on the day it is created and must never be committed.** Losing it can block app updates.

### Release reliability (done 24 Nov 2026)

Each of these blocked a release in mid-November until someone used "Re-run failed jobs". Re-running is safe since PR #29.

1. ~~Keep the PostgreSQL signing key in the repo.~~ Done 24 Nov 2026. `docker/postgresql-ACCC4CF8.asc` is the key from postgresql.org, checked against the Ubuntu keyserver copy and the published fingerprint `B97B 0AFC AA1A 47F0 44F2 44A0 7FCC 7D46 ACCC 4CF8`. It has no expiry date. The `tools` image copies it in instead of downloading it, and no longer installs curl or gnupg. Packages still come from apt.postgresql.org. If PostgreSQL ever replaces the key, apt will refuse the repository and the build will fail clearly; then download the new key, check its fingerprint against https://wiki.postgresql.org/wiki/Apt and replace the file.
2. ~~Fix the intermittent browser tests.~~ Done 23 Nov 2026 (PR #31):
   - the test server keeps idle connections open, ending the dropped connection (ECONNRESET) errors;
   - the notification settings test waits for the save before reloading;
   - the retirement worker test waits for the page's offline worker to register first.
