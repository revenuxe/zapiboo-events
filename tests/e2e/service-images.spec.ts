import { test, expect } from "@playwright/test";
import fs from "node:fs/promises";
import { createHash } from "node:crypto";
import sharp from "sharp";
import {
  celebrationOptions,
  optionImage,
  optionThumbnail,
  optionPath,
} from "../../src/lib/celebration-options";
import { celebrationPages } from "../../src/lib/celebration-pages";

test("every subservice has a distinct transparent WebP and lightweight thumbnail", async () => {
  test.setTimeout(60000);
  const hashes = new Set<string>();
  for (const option of celebrationOptions) {
    for (const [src, budget, width] of [
      [optionImage(option.name), 32 * 1024, 640],
      [optionThumbnail(option.name), 7 * 1024, 192],
    ] as const) {
      const buffer = await fs.readFile("public" + src);
      const metadata = await sharp(buffer).metadata();
      expect(metadata.format, src).toBe("webp");
      expect(metadata.hasAlpha, src).toBe(true);
      expect(metadata.width, src).toBeLessThanOrEqual(width);
      expect(metadata.width, src).toBeGreaterThanOrEqual(width * 0.75);
      expect(buffer.length, src).toBeLessThanOrEqual(budget);
      const hash = createHash("sha256").update(buffer).digest("hex");
      expect(hashes.has(hash), `${src} repeats another image`).toBe(false);
      hashes.add(hash);
    }
  }
  const specialtyImages = celebrationPages.filter((page) =>
    page.image_url.includes("/specialties/"),
  );
  expect(specialtyImages).toHaveLength(13);
  for (const specialty of specialtyImages) {
    const buffer = await fs.readFile("public" + specialty.image_url);
    const metadata = await sharp(buffer).metadata();
    expect(metadata.format).toBe("webp");
    expect(metadata.hasAlpha).toBe(true);
    expect(buffer.length).toBeLessThanOrEqual(32 * 1024);
    expect(metadata.width).toBeGreaterThanOrEqual(480);
    expect(metadata.width).toBeLessThanOrEqual(640);
    const hash = createHash("sha256").update(buffer).digest("hex");
    expect(hashes.has(hash), specialty.image_url + " repeats another image").toBe(false);
    hashes.add(hash);
  }
});

test("cards and detail pages use matching subservice-specific artwork", async ({ page }) => {
  await page.goto("/bangalore/birthday-decoration");
  const sources = await page
    .locator(".celebration-editorial-thumbnail img")
    .evaluateAll((images) => images.map((image) => image.getAttribute("src")));
  expect(new Set(sources).size).toBe(sources.length);
  for (const name of ["Balloon decorations", "Birthday decoration at home", "Room decorations"]) {
    const option = celebrationOptions.find((option) => option.name === name)!;
    await page.goto(optionPath(option));
    const image = page.locator(".home-hero img").first();
    await expect(image).toHaveAttribute(
      "src",
      new RegExp(encodeURIComponent(optionImage(name)).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
    );
    await expect(image).toHaveJSProperty("complete", true);
    expect(await image.evaluate((node) => (node as HTMLImageElement).naturalWidth)).toBeGreaterThan(
      0,
    );
  }
});

test("mobile cards and heroes deliver small WebP responses", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await page.goto("/bangalore/birthday-decoration/balloon-decorations");
  const hero = page.locator(".home-hero img").first();
  const card = page.locator(".home-display-books img").first();
  for (const [image, budget] of [
    [hero, 32 * 1024],
    [card, 7 * 1024],
  ] as const) {
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveJSProperty("complete", true);
    const src = await image.evaluate((node) => (node as HTMLImageElement).currentSrc);
    const response = await context.request.get(src, { headers: { Accept: "image/webp" } });
    expect(response.ok()).toBe(true);
    expect(response.headers()["content-type"]).toContain("image/webp");
    expect((await response.body()).length).toBeLessThanOrEqual(budget);
  }
  await context.close();
});
