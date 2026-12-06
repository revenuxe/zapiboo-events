import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

// Bound the source download as well as Next.js's responsive image variants.
const budget = 35 * 1024;
const root = process.cwd();
const backupRoot = path.join(root, ".validation", "original-images");
const files = async (directory) => {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const target = path.join(directory, entry.name);
      return entry.isDirectory() ? files(target) : [target];
    }),
  );
  return nested.flat();
};
const report = [];
for (const file of [...(await files("public")), ...(await files("src/assets"))].filter((file) =>
  file.endsWith(".webp"),
)) {
  const relative = path.relative(root, path.resolve(file));
  const backup = path.join(backupRoot, relative);
  await fs.mkdir(path.dirname(backup), { recursive: true });
  try {
    await fs.copyFile(file, backup, fs.constants.COPYFILE_EXCL);
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  }
  const source = await fs.readFile(backup);
  const metadata = await sharp(source).metadata();
  let output;
  for (const width of [640, 560, 480]) {
    for (const quality of [68, 60, 52, 44]) {
      output = await sharp(source)
        .resize({ width, withoutEnlargement: true })
        .webp({ quality, alphaQuality: 50, effort: 6 })
        .toBuffer();
      if (output.length <= budget) break;
    }
    if (output.length <= budget) break;
  }
  if (output.length > budget) throw Error(`Image exceeds budget: ${file}`);
  await fs.writeFile(file, output.length < source.length ? output : source);
  const result = await sharp(file).metadata();
  report.push({
    file: relative,
    before: source.length,
    after: (await fs.stat(file)).size,
    width: result.width,
    height: result.height,
    alpha: result.hasAlpha,
  });
  if (metadata.hasAlpha && !result.hasAlpha) throw Error(`Lost transparency: ${file}`);
}
await fs.mkdir(".validation", { recursive: true });
await fs.writeFile(".validation/image-optimization.json", JSON.stringify(report, null, 2));
console.log(
  JSON.stringify({
    images: report.length,
    before: report.reduce((n, r) => n + r.before, 0),
    after: report.reduce((n, r) => n + r.after, 0),
    largest: Math.max(...report.map((r) => r.after)),
  }),
);
