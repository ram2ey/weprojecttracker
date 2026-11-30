// The Wassa East Project Tracker mark: an arch whose keystone is still being
// set (built work, nearly done). Drawn on a 256 × 256 grid. The header logo
// (src/components/site-brand.tsx) and the app icons
// (scripts/generate-app-icons.ts) are both made from these paths.
//
// Arch: radii 46/92 around (128, 155), 46-unit piers, 5° joints either side
// of the keystone. Keystone: 13° wedge raised 12 units.
export const brandGreen = "#006b3f";
export const brandRed = "#ce1126";

export const archPath =
  "M36 201V155A92 92 0 0 1 105.74 65.73L116.87 110.37A46 46 0 0 0 82 155V201Z" +
  "M220 201V155A92 92 0 0 0 150.26 65.73L139.13 110.37A46 46 0 0 1 174 155V201Z";
export const keystonePath =
  "M117.59 51.59A92 92 0 0 1 138.41 51.59L133.21 97.3A46 46 0 0 0 122.79 97.3Z";

// Standalone SVG of the mark. With one colour (e.g. white), the arch and
// keystone are drawn in it, for monochrome uses such as Android
// notification icons.
export function brandMarkSvg({
  size = 256,
  arch = brandGreen,
  keystone = brandRed,
} = {}) {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="${size}" height="${size}">` +
    `<path fill="${arch}" d="${archPath}"/><path fill="${keystone}" d="${keystonePath}"/></svg>`
  );
}
