import { test, expect } from "@playwright/test";
import { familyServices } from "../../src/lib/family-service-catalog";

test("header fits desktop widths without wrapped navigation links", async ({ page }) => {
  await page.goto("/");
  for (const width of [320, 390, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      `page overflow at ${width}`,
    ).toBe(true);
    expect(
      await page.locator(".celebration-header").evaluate((el) => el.getBoundingClientRect().height),
    ).toBeLessThan(90);
    if (width >= 1280) {
      await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
      for (const link of await page.locator(".celebration-header-nav > a").all()) {
        expect(
          await link.evaluate((el) => {
            const range = document.createRange();
            range.selectNodeContents(el);
            return range.getClientRects().length;
          }),
        ).toBe(1);
      }
    } else await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator(".celebration-header").screenshot({ path: ".validation/header-desktop.png" });
  await page.getByRole("button", { name: "More celebrations" }).click();
  await expect(page.getByRole("menu")).toBeVisible();
  await expect(page.getByRole("menuitem", { name: /Wedding Celebrations/ })).toBeVisible();
  await page
    .locator(".celebration-header-dropdown")
    .screenshot({ path: ".validation/header-more-menu.png" });
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "More celebrations" })).toBeFocused();
  await page.goto("/bangalore/birthday-decoration/balloon-decorations");
  await expect(
    page
      .getByRole("navigation", { name: "Main navigation" })
      .getByRole("link", { name: "Birthdays" }),
  ).toHaveAttribute("aria-current", "page");
});

test("mobile menu includes every category and its enquiry action focuses the form", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/areas/indiranagar");
  await page.locator(".celebration-header").screenshot({ path: ".validation/header-mobile.png" });
  await page.getByRole("button", { name: "Open menu" }).click();
  const dialog = page.getByRole("dialog");
  for (const service of familyServices)
    await expect(dialog.locator(`a[href="/bangalore/${service.id}"]`)).toBeAttached();
  await dialog.getByRole("link", { name: "Plan your celebration", exact: true }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page.locator("#enquiry-name")).toBeFocused();
  await expect(page.locator("#enquiry-area")).toHaveValue("Indiranagar");
});
