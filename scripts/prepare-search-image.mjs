import sharp from "sharp";

// Search previews do not inherit the website's CSS background.
// Bake white into a separate crawlable image while retaining the source artwork.
await sharp("public/services/celebrations/birthday-decoration.webp")
  .flatten({ background: "#ffffff" })
  .webp({ quality: 90 })
  .toFile("public/services/celebrations/birthday-decoration-white.webp");

const output = sharp("public/services/celebrations/birthday-decoration-white.webp");
const metadata = await output.metadata();
const { data } = await output.raw().toBuffer({ resolveWithObject: true });
if (metadata.hasAlpha || data.subarray(0, 3).some((channel) => channel < 250)) {
  throw new Error("Search image must have an opaque white background");
}
console.log(`Search image verified: ${metadata.width}x${metadata.height}, opaque white background`);
