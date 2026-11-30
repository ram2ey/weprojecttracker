import { notFound } from "next/navigation";
import { Download } from "lucide-react";
import { androidApk, apkSize } from "@/lib/android-apk";
import { pageMetadata } from "@/lib/site";
import { storeListing } from "@/lib/store-listing";

export const metadata = pageMetadata(
  "Download the Android app",
  "Download Wassa East Project Tracker for Android phones directly from this website.",
  "/download",
);

export default function DownloadPage() {
  const apk = androidApk();
  // No published APK yet: the page and every link to it stay hidden.
  if (!apk) notFound();
  const google = storeListing("google", process.env.GOOGLE_PLAY_URL);
  return (
    <div className="container section narrow download-page">
      <h1>Download the Android app</h1>
      <p>
        Wassa East Project Tracker for Android phones and tablets running
        Android 7.0 or newer.{" "}
        {google && "It is the same app as on Google Play. "}It needs an internet
        connection.
      </p>
      <div className="action-row">
        <a className="button button-primary" href={apk.file} download>
          <Download aria-hidden="true" size={20} />
          Download APK ({apkSize(apk.bytes)})
        </a>
      </div>
      {google && (
        <p>
          You can also{" "}
          <a className="inline-link" href={google}>
            get it on Google Play
          </a>
          , which keeps it up to date for you.
        </p>
      )}

      <section className="detail-section">
        <h2>How to install</h2>
        <ol className="download-steps">
          <li>Tap Download APK on your Android phone.</li>
          <li>
            Open the downloaded file from your browser’s downloads or the
            notification.
          </li>
          <li>
            If Android asks, allow your browser to install unknown apps, then go
            back.
          </li>
          <li>
            Tap Install, then open <strong>Wassa East</strong> from your apps.
          </li>
        </ol>
        <p className="subtle-note">
          On iPhone, open this website in Safari and use Install App instead.
        </p>
      </section>

      <section className="detail-section">
        <h2>Updates</h2>
        <p>
          Projects and news update inside the app by themselves. A new download
          is needed only when the app itself changes; this page always has the
          latest version, and installing it over the old one keeps the app on
          your phone.
        </p>
      </section>
    </div>
  );
}
