import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { androidApk } from "../src/lib/android-apk";

const downloads = "public/downloads";

test("the published APK matches its recorded details, or none is published", () => {
  const apk = androidApk();
  const files = existsSync(downloads)
    ? readdirSync(downloads).filter((name) => name.endsWith(".apk"))
    : [];
  if (!apk) {
    // No page or link offers a download, so no APK file may be served either.
    assert.deepEqual(files, []);
    return;
  }
  assert.match(apk.file, /^\/downloads\/wassa-east-project-tracker-v\d+\.apk$/);
  assert.equal(
    apk.file,
    `/downloads/wassa-east-project-tracker-v${apk.versionCode}.apk`,
  );
  assert.deepEqual(files, [apk.file.slice("/downloads/".length)]);
  const data = readFileSync("public" + apk.file);
  assert.equal(data.length, apk.bytes);
  assert.equal(createHash("sha256").update(data).digest("hex"), apk.sha256);
  assert.match(apk.signerSha256, /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/);
  assert.match(apk.publishedAt, /^\d{4}-\d{2}-\d{2}$/);
});
