// The Android app offered as a direct download from the website. The APK is
// the same build as the Google Play app and signed with the same app signing
// key (see docs/ANDROID_APP.md). scripts/publish-apk.ts checks a signed APK,
// copies it to public/downloads/ and writes android-apk.json; until then the
// file is empty and the download page and links stay hidden.
import published from "./android-apk.json";

export type AndroidApk = {
  file: string; // public path, e.g. /downloads/wassa-east-project-tracker-v1.apk
  versionName: string;
  versionCode: number;
  bytes: number;
  sha256: string; // of the APK file, lowercase hex
  signerSha256: string; // signing certificate, AA:BB:… as in assetlinks.json
  publishedAt: string; // ISO date
};

export const apkPagePath = "/download";

export function androidApk(): AndroidApk | null {
  return "file" in published ? (published as AndroidApk) : null;
}

export function apkSize(bytes: number) {
  return (bytes / 1024 / 1024).toFixed(1) + " MB";
}
