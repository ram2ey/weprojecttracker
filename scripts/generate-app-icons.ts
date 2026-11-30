// Generates the website and app icons from the brand mark in
// src/lib/brand-mark.ts. Run with: npx tsx scripts/generate-app-icons.ts
import { writeFileSync } from "node:fs";
import sharp from "sharp";
import { brandMarkSvg } from "../src/lib/brand-mark";

const brand = "public/brand/";

async function onWhite(filename: string, size: number, markSize: number) {
  const mark = await sharp(Buffer.from(brandMarkSvg({ size: markSize })))
    .png()
    .toBuffer();
  await sharp({
    create: { width: size, height: size, channels: 4, background: "#ffffff" },
  })
    .composite([{ input: mark, gravity: "centre" }])
    .flatten({ background: "#ffffff" })
    .png()
    .toFile(brand + filename);
}

// favicon.ico: PNG images in an ICO container, cropped closer to the arch so
// it stays legible at 16 px.
async function writeFavicon() {
  const sizes = [16, 32, 48];
  const svg = brandMarkSvg().replace(
    'viewBox="0 0 256 256"',
    'viewBox="32 30 192 192"',
  );
  const images = await Promise.all(
    sizes.map((size) =>
      sharp(Buffer.from(svg)).resize(size, size).png().toBuffer(),
    ),
  );
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach((png, i) => {
    const entry = 6 + 16 * i;
    header.writeUInt8(sizes[i], entry); // width
    header.writeUInt8(sizes[i], entry + 1); // height
    header.writeUInt16LE(1, entry + 4); // colour planes
    header.writeUInt16LE(32, entry + 6); // bits per pixel
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });
  writeFileSync("src/app/favicon.ico", Buffer.concat([header, ...images]));
}

async function main() {
  // Launcher and home-screen icons on white. The 256 grid already leaves a
  // 14% margin around the arch.
  await onWhite("icon-192.png", 192, 192);
  await onWhite("icon-512.png", 512, 512);
  await onWhite("apple-touch-icon.png", 180, 180);
  // Maskable: Android may crop to a circle of 80% diameter; at 400 px the
  // arch's corners stay inside it (about 188 px from the centre).
  await onWhite("icon-maskable-512.png", 512, 400);
  // Monochrome: white on transparent. Android draws notification icons from
  // the shape only, so the colours would otherwise show as a white square.
  // The 512 px version is the manifest's monochrome icon (used by the Android
  // app); the 96 px badge is the status-bar icon for website notifications.
  for (const [filename, size] of [
    ["icon-monochrome-512.png", 512],
    ["badge-96.png", 96],
  ] as const)
    await sharp(
      Buffer.from(brandMarkSvg({ size, arch: "#ffffff", keystone: "#ffffff" })),
    )
      .png()
      .toFile(brand + filename);
  await writeFavicon();
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
