import { test, expect } from "@playwright/test";
import { celebrationOptions, optionPath } from "../../src/lib/celebration-options";
import { serviceAreas } from "../../src/lib/seo";

const launchSlugs = [
  "birthday-decoration",
  "balloon-decoration",
  "birthday-decoration-at-home",
  "anniversary-decoration",
  "baby-shower-decoration",
  "kids-birthday-party",
  "first-birthday-decoration",
  "room-decoration",
  "candlelight-dinner",
  "romantic-decoration",
  "proposal-decoration",
  "baby-welcome-decoration",
  "naming-ceremony-decoration",
  "housewarming-decoration",
  "theme-birthday-decoration",
  "engagement-decoration",
  "office-inauguration-decoration",
  "corporate-event-decoration",
  "surprise-planners",
  "event-decoration",
  "wedding-decoration",
];

test("commercial pages resolve with canonical URLs and contextual enquiries", async ({
  request,
}) => {
  for (const slug of launchSlugs) {
    const response = await request.get(`/bangalore/${slug}`);
    expect(response.status(), slug).toBe(200);
    const html = await response.text();
    expect(html).toContain(`https://www.zapiboo.com/bangalore/${slug}`);
    expect(html).toContain(`/contact?service=${slug}`);
    expect(html).not.toMatch(/Sell your vehicle|Browse listings|kilometres driven/);
  }
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const slug of launchSlugs) expect(sitemap).toContain(`/bangalore/${slug}`);
  expect(sitemap).not.toContain("/marketplace");
});

test("vehicle pages are retired and vehicle APIs are removed", async ({ request }) => {
  for (const route of [
    "/marketplace",
    "/marketplace/sell",
    "/marketplace/saved",
    "/sell-used-car-bangalore",
    "/sell-used-car/maruti-swift",
    "/chats",
    "/pickup",
  ]) {
    expect((await request.get(route)).status(), route).toBe(410);
  }
  for (const route of ["/api/marketplace", "/api/chats", "/api/admin/listings"])
    expect((await request.get(route)).status()).toBe(404);
  expect((await request.get("/bangalore/used-cars")).status()).toBe(404);
});

test("home preserves section structure and links to celebration services", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Celebrate yourmoments.");
  await expect(page.locator(".home-category-card")).toHaveCount(10);
  const categoryImages = await page
    .locator(".home-category-card img")
    .evaluateAll((images) =>
      images.map((image) => new URL((image as HTMLImageElement).src).searchParams.get("url")),
    );
  expect(new Set(categoryImages).size).toBe(10);
  const imageBodies = await Promise.all(
    categoryImages.map(async (url) => {
      const response = await request.get(url!);
      expect(response.status()).toBe(200);
      expect((await response.body()).length).toBeLessThanOrEqual(35 * 1024);
      return (await response.body()).toString("base64");
    }),
  );
  expect(new Set(imageBodies).size).toBe(10);
  await expect(page.locator(".home-step")).toHaveCount(3);
  await expect(page.locator(".home-faq-list details")).toHaveCount(4);
  expect(await page.locator('a[href*="marketplace"]').count()).toBe(0);
  for (const width of [390, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      `overflow at ${width}`,
    ).toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 900 });
  for (const card of await page.locator(".home-category-card").all()) {
    await card.scrollIntoViewIfNeeded();
  }
  await page
    .locator(".home-category-grid")
    .screenshot({ path: ".validation/celebration-cards-mobile.png" });
});

test("specialty enquiry keeps the selected celebration in the form", async ({ page }) => {
  await page.goto("/bangalore/balloon-decoration");
  await page.locator(".home-hero-actions .home-button:visible").click();
  await expect(page).toHaveURL(/\/bangalore\/balloon-decoration#enquiry$/);
  const form = page.getByRole("form", { name: "Celebration enquiry" });
  await expect(form).toBeVisible();
  await expect(form.locator("#enquiry-name")).toBeFocused();
  await expect(form.locator("#enquiry-service")).toHaveValue("balloon-decoration");
  await expect(form.locator('input[name="subject"]')).toHaveValue(/Balloon Decoration/);
  await expect(form.locator('textarea[name="message"]')).toHaveAttribute(
    "placeholder",
    /favourite theme/,
  );
});

test("service option cards keep the chosen option in the enquiry", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/bangalore/birthday-decoration");
  await expect(page.locator(".celebration-editorial-card")).toHaveCount(10);
  await page
    .locator(".celebration-editorial-card")
    .first()
    .screenshot({ path: ".validation/service-option-mobile.png" });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page
    .locator(".celebration-editorial-grid")
    .screenshot({ path: ".validation/service-options-desktop.png" });
  await page.locator(".service-option-link").first().click();
  await expect(page).toHaveURL(/\/bangalore\/birthday-decoration\/balloon-decorations$/);
  await expect(page.locator(".home-hero h1")).toContainText("Balloon decorations");
  await page.setViewportSize({ width: 390, height: 900 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.screenshot({ path: ".validation/celebration-detail-mobile.png" });
  await page.locator(".home-hero-actions .home-button").click();
  await expect(page.locator('input[name="subject"]')).toHaveValue("Balloon decorations enquiry");
  await expect(page).toHaveURL(/balloon-decorations#enquiry$/);
  await expect(page.locator("#enquiry-name")).toBeFocused();
});

test("every option has a canonical detail page in the sitemap", async ({ request }) => {
  test.setTimeout(90000);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const option of celebrationOptions) {
    const path = optionPath(option);
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(await response.text()).toContain(`https://www.zapiboo.com${path}`);
    expect(sitemap).toContain(path);
  }
  expect((await request.get("/bangalore/birthday-decoration/unknown-option")).status()).toBe(404);
});

test("location pages show working images and preserve the neighbourhood through booking enquiries", async ({
  page,
  request,
}) => {
  for (const area of serviceAreas) {
    const response = await request.get("/areas/" + area.slug);
    expect(response.status(), area.slug).toBe(200);
    expect(await response.text()).not.toContain("/bangalore/birthday-events.webp");
  }
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/areas/indiranagar");
  await expect(page.locator(".landing-art-card img")).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator(".landing-art-card img")
        .evaluate((img) => (img as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0);
  await expect(
    page.locator(".landing-hero").getByRole("link", { name: "Chat on WhatsApp" }),
  ).toHaveAttribute("href", /919886579923.*Indiranagar/);
  await expect(page.locator(".area-service-card")).toHaveCount(10);
  for (const card of await page.locator(".area-service-card").all())
    await card.scrollIntoViewIfNeeded();
  await page
    .locator(".area-celebrations")
    .screenshot({ path: ".validation/area-services-mobile.png" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.locator(".area-service-card").first().click();
  await expect(page).toHaveURL(/birthday-decoration\?area=indiranagar/);
  await page.locator(".celebration-editorial-link").first().click();
  await expect(page).toHaveURL(/balloon-decorations\?area=indiranagar/);
  await page.locator(".home-hero-actions .home-button").click();
  await expect(page).toHaveURL(/area=indiranagar/);
  await expect(page.locator("#enquiry-area")).toHaveValue("Indiranagar");
  await expect(page.locator("#enquiry-name")).toBeFocused();
});

test("one modern enquiry form is available on every kind of public page", async ({ page }) => {
  test.setTimeout(60000);
  for (const route of [
    "/",
    "/bangalore",
    "/bangalore/birthday-decoration",
    "/bangalore/birthday-decoration/balloon-decorations",
    "/areas",
    "/areas/indiranagar",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
  ]) {
    await page.goto(route);
    await expect(page.locator("#enquiry")).toHaveCount(1);
    await expect(page.getByRole("form", { name: "Celebration enquiry" })).toHaveCount(1);
    await expect(page.locator("#enquiry-name")).toHaveCount(1);
  }
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/");
  await page.locator(".home-hero-actions .home-button").click();
  await expect(page).toHaveURL(/\/#enquiry$/);
  await expect(page.locator("#enquiry-name")).toBeFocused();
  await expect(page.locator('[aria-label="Opening page"]')).toHaveCount(0);
  await expect
    .poll(() => page.locator("#enquiry-name").evaluate((el) => el.getBoundingClientRect().top))
    .toBeGreaterThanOrEqual(65);
  await expect
    .poll(() =>
      page
        .locator("#enquiry-name")
        .evaluate(
          (el) =>
            el.getBoundingClientRect().top >= 65 &&
            el.getBoundingClientRect().bottom < window.innerHeight,
        ),
    )
    .toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.locator("#enquiry").screenshot({ path: ".validation/enquiry-form-mobile.png" });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.locator("#enquiry").screenshot({ path: ".validation/enquiry-form-desktop.png" });
});

test("enquiry submission keeps details on failure and confirms success without a real external submission", async ({
  page,
}) => {
  const payloads: Record<string, string>[] = [];
  let fail = true;
  await page.route("**/api/enquiries", async (route) => {
    payloads.push(route.request().postDataJSON());
    await route.fulfill({
      status: fail ? 503 : 201,
      contentType: "application/json",
      body: JSON.stringify(fail ? { error: "Unavailable" } : { ok: true }),
    });
  });
  await page.goto("/bangalore/birthday-decoration/balloon-decorations?area=indiranagar");
  await page.locator(".home-hero-actions .home-button").click();
  await expect(page.locator("#enquiry-name")).toBeFocused();
  await page.locator("#enquiry-name").fill("Asha Sharma");
  await page.locator("#enquiry-phone").fill("123");
  await page.getByRole("button", { name: "Send my enquiry" }).click();
  await expect(page.locator(".enquiry-error")).toContainText("valid WhatsApp number");
  expect(payloads).toHaveLength(0);
  await page.locator("#enquiry-phone").fill("+91 90000 00000");
  await page.getByRole("button", { name: "Add more details" }).click();
  await page.locator("#enquiry-date").fill("2027-03-15");
  await page.locator("#enquiry-budget").selectOption("₹10,000 – ₹25,000");
  await page.locator("#enquiry-email").fill("invalid-email");
  await page.getByRole("button", { name: "Hide extra details" }).click();
  await page.getByRole("button", { name: "Send my enquiry" }).click();
  await expect(page.locator("#enquiry-email")).toBeFocused();
  expect(payloads).toHaveLength(0);
  await page.locator("#enquiry-email").fill("asha@example.com");
  await page.locator("#enquiry-message").fill("A jungle theme with green balloons.");
  await page.getByRole("button", { name: "Send my enquiry" }).click();
  await expect(page.locator(".enquiry-error")).toContainText("couldn’t send");
  await expect(page.locator("#enquiry-name")).toHaveValue("Asha Sharma");
  expect(payloads[0]).toMatchObject({
    serviceId: "birthday-decoration",
    optionName: "Balloon decorations",
    areaName: "Indiranagar",
    date: "2027-03-15",
    email: "asha@example.com",
    budget: "₹10,000 – ₹25,000",
  });
  fail = false;
  await page.getByRole("button", { name: "Send my enquiry" }).click();
  await expect(page.locator(".enquiry-success")).toContainText("ENQUIRY RECEIVED");
  expect(payloads[1].requestId).toBe(payloads[0].requestId);
  await page.getByRole("button", { name: "Plan another celebration" }).click();
  await expect(page.locator("#enquiry-name")).toBeFocused();
});

test("enquiry API rejects invalid input before storing any lead", async ({ request }) => {
  const data = {
    name: "Asha Sharma",
    phone: "+91 90000 00000",
    serviceId: "birthday-decoration",
    subject: "Birthday decoration enquiry",
  };
  expect((await request.post("/api/enquiries", { data: { ...data, phone: "123" } })).status()).toBe(
    400,
  );
  expect(
    (await request.post("/api/enquiries", { data: { ...data, email: "not-an-email" } })).status(),
  ).toBe(400);
  expect(
    (await request.post("/api/enquiries", { data: { ...data, serviceId: "unknown" } })).status(),
  ).toBe(400);
  expect(
    (await request.post("/api/enquiries", { data: { ...data, website: "bot honeypot" } })).status(),
  ).toBe(200);
});

test("mobile menu enquiry focuses the name field after closing the menu", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/areas/indiranagar");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "Plan your celebration" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(page.locator("#enquiry-name")).toBeFocused();
  await expect(page.locator("#enquiry-area")).toHaveValue("Indiranagar");
});
