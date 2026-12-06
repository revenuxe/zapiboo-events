import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { createHash } from "node:crypto";

// Reads the local manifest produced by imagegen. Originals remain outside the public bundle.
const manifest = JSON.parse(
  await fs.readFile(process.argv[2] || ".validation/generated-service-images.json", "utf8"),
);
const report = [];
const cachePath = ".validation/service-artwork-cache.json";
const cache = JSON.parse(await fs.readFile(cachePath, "utf8").catch(() => "{}"));
for (const asset of manifest) {
  const group = asset.kind === "specialty" ? "specialties" : "options";
  const slug = asset.kind === "specialty" ? asset.slug.replace(/^service-/, "") : asset.slug;
  const directory = path.join("public/services/celebrations", group);
  await fs.mkdir(directory, { recursive: true });
  const original = await fs.readFile(asset.source);
  const sourceDigest = createHash("sha256").update(original).digest("hex");
  for (const [suffix, width, height, limit] of [
    ["", 640, 480, 32 * 1024],
    ...(asset.kind === "specialty" ? [] : [[".thumb", 192, 144, 7 * 1024]]),
  ]) {
    const file = path.join(directory, `${slug}${suffix}.webp`);
    let output;
    if (cache[file]?.sourceDigest === sourceDigest) {
      try {
        const existing = await fs.readFile(file);
        if (createHash("sha256").update(existing).digest("hex") === cache[file].sha256)
          output = existing;
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
      }
    }
    if (!output)
      for (const scale of [1, 0.875, 0.75]) {
        for (const quality of [76, 68, 60, 52, 44]) {
          output = await sharp(original)
            .trim({ threshold: 8 })
            .resize(Math.round(width * scale), Math.round(height * scale), {
              fit: "contain",
              background: { r: 0, g: 0, b: 0, alpha: 0 },
            })
            .webp({ quality, alphaQuality: 50, effort: 6 })
            .toBuffer();
          if (output.length <= limit) break;
        }
        if (output.length <= limit) break;
      }
    if (output.length > limit) throw Error(`${slug}${suffix} exceeds image budget`);
    cache[file] = { sourceDigest, sha256: createHash("sha256").update(output).digest("hex") };
    if (!(await sharp(output).metadata()).hasAlpha) throw Error(`Missing transparency: ${file}`);
    await fs.writeFile(file, output);
    // Keep the optimization script from ever restoring older generic art.
    const backup = path.join(".validation/original-images", file);
    await fs.mkdir(path.dirname(backup), { recursive: true });
    await fs.writeFile(backup, output);
    report.push({
      file,
      bytes: output.length,
      sha256: createHash("sha256").update(output).digest("hex"),
    });
  }
}
await fs.writeFile(cachePath, JSON.stringify(cache));
await fs.writeFile(".validation/service-image-report.json", JSON.stringify(report, null, 2));
await fs.writeFile(
  "docs/service-image-prompts.json",
  JSON.stringify(
    {
      tool: "built-in image_gen",
      assets: manifest.map(({ slug, name, kind, prompt }) => ({ slug, name, kind, prompt })),
    },
    null,
    2,
  ),
);
console.log(
  JSON.stringify({
    assets: manifest.length,
    files: report.length,
    totalBytes: report.reduce((n, item) => n + item.bytes, 0),
    largestBytes: Math.max(...report.map((item) => item.bytes)),
  }),
);
