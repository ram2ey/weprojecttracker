// Publishes a signed Android APK as the website download.
//
//   npx tsx scripts/publish-apk.ts <signed.apk> [--fingerprint AA:BB:…]
//
// Checks the APK with the Android SDK (package name, version, signature),
// refuses the test-only key, a different signing key than the published one,
// and a lower version; then copies it to public/downloads/ and records its
// details in src/lib/android-apk.json for the /download page. The first
// publish needs --fingerprint: the app signing key's SHA-256 fingerprint.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import type { AndroidApk } from "../src/lib/android-apk";

const packageName = "com.wassaeast.tracker";
const downloads = "public/downloads";
const metadataFile = "src/lib/android-apk.json";

function fail(message: string): never {
  console.error("Not published: " + message);
  process.exit(1);
}

function formatFingerprint(hex: string) {
  return hex
    .replace(/[^0-9a-f]/gi, "")
    .toUpperCase()
    .match(/../g)!
    .join(":");
}

function buildTools() {
  const sdk =
    process.env.ANDROID_HOME ||
    process.env.ANDROID_SDK_ROOT ||
    (process.env.LOCALAPPDATA
      ? join(process.env.LOCALAPPDATA, "Android", "Sdk")
      : join(homedir(), "Android", "Sdk"));
  const root = join(sdk, "build-tools");
  if (!existsSync(root)) fail("Android SDK build tools not found in " + root);
  const newest = readdirSync(root)
    .filter((name) => /^\d+(\.\d+)*$/.test(name))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .pop();
  if (!newest) fail("no build tools version in " + root);
  return join(root, newest);
}

function main() {
  const args = process.argv.slice(2);
  const apkPath = args.find((arg) => !arg.startsWith("--"));
  const flag = args.indexOf("--fingerprint");
  const given = flag >= 0 ? args[flag + 1] : undefined;
  if (!apkPath || !existsSync(apkPath)) fail("give the path of a signed APK.");

  const previous = JSON.parse(readFileSync(metadataFile, "utf8")) as
    AndroidApk | Record<string, never>;
  const expected = given
    ? formatFingerprint(given)
    : "signerSha256" in previous
      ? previous.signerSha256
      : fail(
          "first publish: add --fingerprint with the app signing key's SHA-256.",
        );
  if ("signerSha256" in previous && previous.signerSha256 !== expected)
    fail(
      "the fingerprint differs from the published APK's signing key. " +
        "Android cannot update an app to a different key.",
    );

  const tools = buildTools();
  const aapt2 = join(
    tools,
    process.platform === "win32" ? "aapt2.exe" : "aapt2",
  );
  const badging = execFileSync(aapt2, ["dump", "badging", apkPath], {
    encoding: "utf8",
  });
  const pkg = badging.match(
    /^package: name='([^']+)' versionCode='(\d+)' versionName='([^']*)'/m,
  );
  if (!pkg) fail("could not read the package details.");
  if (pkg[1] !== packageName)
    fail(`package is ${pkg[1]}, expected ${packageName}.`);
  const versionCode = Number(pkg[2]);
  const versionName = pkg[3];

  // apksigner.jar directly (not the .bat wrapper), so no shell is involved.
  const java = process.env.JAVA_HOME
    ? join(process.env.JAVA_HOME, "bin", "java")
    : "java";
  const certs = execFileSync(
    java,
    [
      "-jar",
      join(tools, "lib", "apksigner.jar"),
      "verify",
      "--print-certs",
      apkPath,
    ],
    { encoding: "utf8" },
  );
  const signers = [
    ...certs.matchAll(
      /^Signer #\d+ certificate SHA-256 digest: ([0-9a-f]+)$/gm,
    ),
  ].map((match) => formatFingerprint(match[1]));
  if (signers.length !== 1)
    fail(`expected one signer, found ${signers.length}.`);
  if (/TEST ONLY/i.test(certs))
    fail("this APK is signed with the test-only key.");
  if (signers[0] !== expected)
    fail(`signed by ${signers[0]}, expected ${expected}.`);

  const data = readFileSync(apkPath);
  const sha256 = createHash("sha256").update(data).digest("hex");
  if ("versionCode" in previous) {
    if (versionCode < previous.versionCode)
      fail(
        `version ${versionCode} is older than the published ${previous.versionCode}.`,
      );
    if (versionCode === previous.versionCode && sha256 !== previous.sha256)
      fail(
        `version ${versionCode} is already published with different contents. ` +
          "Raise the version (bubblewrap update) and rebuild.",
      );
  }

  mkdirSync(downloads, { recursive: true });
  for (const name of readdirSync(downloads))
    if (name.endsWith(".apk")) rmSync(join(downloads, name));
  const name = `wassa-east-project-tracker-v${versionCode}.apk`;
  copyFileSync(apkPath, join(downloads, name));

  const metadata: AndroidApk = {
    file: "/downloads/" + name,
    versionName,
    versionCode,
    bytes: data.length,
    sha256,
    signerSha256: expected,
    publishedAt: new Date().toISOString().slice(0, 10),
  };
  writeFileSync(metadataFile, JSON.stringify(metadata, null, 2) + "\n");
  console.log(
    `Published ${metadata.file} (version ${versionName}, code ${versionCode}).`,
  );
}

main();
