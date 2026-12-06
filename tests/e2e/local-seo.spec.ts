import { test, expect } from "@playwright/test";
import { businessContact, siteUrl } from "../../src/lib/seo";
import { celebrationOptions, optionPath } from "../../src/lib/celebration-options";

const routes = ["/", "/contact", "/areas/hbr-layout", "/areas/indiranagar", "/bangalore/birthday-decoration", optionPath(celebrationOptions[0])];
for (const path of routes) {
  test(`local SEO and schema: ${path}`, async ({ page, request }) => {
    await page.goto(path);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", path === "/" ? siteUrl : siteUrl + path);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /\S.{40,}/);
    const schemas = await page.locator('script[type="application/ld+json"]').evaluateAll(nodes => nodes.flatMap(node => {
      const value = JSON.parse(node.textContent || "null");
      return Array.isArray(value) ? value : [value];
    }));
    const businesses = schemas.filter(value => value["@type"] === "LocalBusiness");
    expect(businesses).toHaveLength(1);
    expect(businesses[0]).toMatchObject({ "@id": siteUrl + "/#organization", telephone: businessContact.telephone, address: { postalCode: "560043", streetAddress: businessContact.streetAddress } });
    await expect(page.locator('footer address')).toContainText(businessContact.address);
    for (const entity of schemas.filter(value => value["@type"] === "Service")) {
      expect(entity.provider["@id"]).toBe(siteUrl + "/#organization");
    }
    for (const image of [businesses[0].logo, businesses[0].image]) {
      expect((await request.get(new URL(image).pathname)).ok()).toBe(true);
    }
    expect(await page.locator('h1').count()).toBe(1);
  });
}

test("sitemap contains only canonical public URLs and domain redirect preserves paths", async ({ request, page }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.ok()).toBe(true);
  const xml = await response.text();
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
  expect(urls.length).toBeGreaterThan(100);
  expect(new Set(urls).size).toBe(urls.length);
  for (const url of urls) {
    expect(url.startsWith(siteUrl + "/")).toBe(true);
    expect(url).not.toMatch(/\/admin|\/auth|\/account|\/orders|\?/);
  }
  const redirect = await request.get('/areas/hbr-layout?source=test', { headers: { host: "zapiboo.com" }, maxRedirects: 0 });
  expect(redirect.status()).toBe(308);
  expect(redirect.headers().location).toBe(siteUrl + '/areas/hbr-layout?source=test');
  await page.goto('/bangalore/birthday-decoration?area=indiranagar');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', siteUrl + '/bangalore/birthday-decoration');
});
