import { test, expect } from "@playwright/test";
test.skip(
  process.env.EVENT_LIVE_TEST !== "1",
  "Opt-in verification against the connected Supabase project.",
);
test.use({ actionTimeout: 15000, navigationTimeout: 30000 });

test("website enquiries arrive in the event-only administrator workspace", async ({
  page,
  browser,
  request,
}) => {
  test.setTimeout(180000);
  const email = process.env.EVENT_QA_EMAIL!;
  const submissions: Record<string, unknown>[] = [];
  const receipts: { id: string; reference: string }[] = [];
  for (const [path, service, area] of [
    ["/", "birthday-decoration", "Whitefield"],
    ["/areas/indiranagar", "anniversary-decoration", "Indiranagar"],
    ["/bangalore/baby-shower-decoration?area=whitefield", "baby-shower-decoration", "Whitefield"],
    [
      "/bangalore/birthday-decoration/balloon-decorations?area=indiranagar",
      "birthday-decoration",
      "Indiranagar",
    ],
  ]) {
    await page.goto(path);
    await page.locator(".home-hero-actions .home-button:visible").click();
    await expect(page.locator("#enquiry-name")).toBeFocused();
    await page.locator("#enquiry-name").fill("Event QA Customer");
    await page.locator("#enquiry-phone").fill("+91 90000 00001");
    if ((await page.locator("#enquiry-service").inputValue()) !== service)
      await page.locator("#enquiry-service").selectOption(service);
    await page.locator("#enquiry-area").fill(area);
    if (await page.getByRole("button", { name: "Add more details" }).isVisible())
      await page.getByRole("button", { name: "Add more details" }).click();
    await page.locator("#enquiry-email").fill(email);
    await page.locator("#enquiry-date").fill("2027-03-15");
    await page.locator("#enquiry-budget").selectOption("₹10,000 – ₹25,000");
    await page.locator("#enquiry-message").fill("QA verification. Jungle theme, green balloons.");
    const pending = page.waitForResponse(
      (response) =>
        response.url().includes("/api/enquiries") && response.request().method() === "POST",
    );
    await page.getByRole("button", { name: "Send my enquiry" }).click();
    const response = await pending;
    expect(response.status(), path).toBe(201);
    submissions.push(response.request().postDataJSON());
    const receipt = await response.json();
    receipts.push(receipt);
    expect(receipt.reference).toMatch(/^ZAP-[A-F0-9]{12}$/);
    await expect(page.locator(".enquiry-success")).toContainText(receipt.reference);
  }
  const repeated = await request.post("/api/enquiries", { data: submissions[3] });
  expect(repeated.status()).toBe(201);
  expect((await repeated.json()).reference).toBe(receipts[3].reference);
  expect((await request.get("/api/admin/enquiries")).status()).toBe(401);
  expect((await request.delete("/api/admin/enquiries/" + receipts[0].id, {
    data: { version: 1 },
  })).status()).toBe(401);
  expect(
    (
      await request.patch("/api/admin/enquiries/" + receipts[3].id, {
        data: { version: 1, status: "confirmed" },
      })
    ).status(),
  ).toBe(401);
  const normalContext = await browser.newContext();
  const normal = await normalContext.newPage();
  // Public customer sign-in has been retired. Non-admin accounts must also
  // be rejected by the remaining administrator sign-in screen.
  await normal.goto("/admin/login");
  await normal.locator("#email").fill(process.env.EVENT_CUSTOMER_EMAIL!);
  await normal.locator("#password").fill(process.env.EVENT_CUSTOMER_PASSWORD!);
  await normal
    .locator("form")
    .filter({ has: normal.locator("#email") })
    .getByRole("button", { name: "Sign in", exact: true })
    .click();
  await expect(normal.getByText("This account doesn't have admin access.")).toBeVisible();
  expect((await normal.request.get("/api/admin/enquiries")).status()).toBe(401);
  await normalContext.close();
  const adminContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const admin = await adminContext.newPage();
  const pageErrors: string[] = [];
  admin.on("pageerror", (error) => pageErrors.push(error.message));
  await admin.goto("/admin/login");
  await admin.locator("#email").fill(process.env.EVENT_ADMIN_EMAIL!);
  await admin.locator("#password").fill(process.env.EVENT_ADMIN_PASSWORD!);
  await admin.getByRole("button", { name: "Sign in", exact: true }).click();
  await admin.waitForURL("**/admin/dashboard");
  await expect(admin.locator(".event-admin h1")).toContainText("Every celebration");
  await expect(admin.getByText("Past requests", { exact: true })).toHaveCount(0);
  await expect(admin.locator("body")).not.toContainText("vehicle");
  await admin.getByRole("textbox", { name: "Search event enquiries" }).fill(email);
  await expect(admin.locator(".event-enquiry-row")).toHaveCount(4);
  await admin
    .locator(".event-admin")
    .screenshot({ path: ".validation/event-admin-desktop.png", timeout: 15000 });
  const target = receipts[3];
  await admin.getByRole("button", { name: "View enquiry " + target.reference }).click();
  const dialog = admin.getByRole("dialog");
  await expect(dialog).toContainText("Indiranagar");
  await expect(dialog).toContainText("₹10,000 – ₹25,000");
  await expect(dialog).toContainText("QA verification.");
  const detail = await admin.request.get("/api/admin/enquiries/" + target.id);
  const before = await detail.json();
  expect(before.enquiry.source_path).toBe("/bangalore/birthday-decoration/balloon-decorations");
  await dialog.getByLabel("Status", { exact: true }).selectOption("confirmed");
  await dialog
    .getByLabel("Internal notes")
    .fill("QA verified: venue access and setup time discussed.");
  await dialog.getByLabel("Quoted amount (₹)").fill("12500");
  await dialog.getByLabel("Follow-up date & time (IST)").fill("2027-03-01T10:30");
  await dialog.getByRole("button", { name: "Save changes" }).click();
  await expect(dialog.locator(".event-detail-summary .event-status")).toHaveText("Confirmed");
  await expect(dialog.locator(".event-activity")).toContainText("New → Confirmed");
  const after = await (await admin.request.get("/api/admin/enquiries/" + target.id)).json();
  expect(after.enquiry.internal_notes).toContain("QA verified");
  expect(after.enquiry.quoted_amount).toBe(12500);
  expect(after.enquiry.follow_up_at).toBe("2027-03-01T05:00:00+00:00");
  const stale = await admin.request.patch("/api/admin/enquiries/" + target.id, {
    data: { version: before.enquiry.version, status: "cancelled" },
  });
  expect(stale.status()).toBe(409);
  await dialog.getByRole("button", { name: "Archive enquiry", exact: true }).click();
  await dialog.getByRole("button", { name: "Yes, archive" }).click();
  await expect(dialog).not.toBeVisible();
  await expect(admin.locator(".event-enquiry-row")).toHaveCount(3);
  await admin.getByRole("button", { name: "Show archived", exact: true }).click();
  await expect(admin.locator(".event-enquiry-row")).toHaveCount(1);
  await admin.getByRole("button", { name: "View enquiry " + target.reference }).click();
  await admin.getByRole("dialog").getByRole("button", { name: "Restore enquiry" }).click();
  await expect(admin.getByRole("dialog")).not.toBeVisible();
  await admin
    .getByRole("navigation", { name: "Event administration" })
    .getByRole("button", { name: "Event calendar" })
    .click();
  await admin.getByRole("textbox", { name: "Search event enquiries" }).fill(email);
  await expect(admin.locator(".event-calendar-list")).toContainText("Birthday Decorations");
  await admin
    .getByRole("navigation", { name: "Event administration" })
    .getByRole("button", { name: "Customers", exact: true })
    .click();
  await admin.getByRole("textbox", { name: "Search event enquiries" }).fill(email);
  await expect(admin.locator(".event-customer-grid article")).toHaveCount(1);
  await expect(admin.locator(".event-customer-stats")).toContainText("4 enquiries");
  await admin
    .getByRole("navigation", { name: "Event administration" })
    .getByRole("button", { name: "Service library" })
    .click();
  await expect(admin.locator(".event-service-grid article")).toHaveCount(10);
  await admin
    .getByRole("navigation", { name: "Event administration" })
    .getByRole("button", { name: "Enquiry inbox" })
    .click();
  await admin.getByRole("textbox", { name: "Search event enquiries" }).fill(email);
  await expect(admin.locator(".event-enquiry-row")).toHaveCount(4);
  await admin.setViewportSize({ width: 390, height: 900 });
  expect(
    await admin.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
  ).toBe(true);
  await admin
    .locator(".event-admin")
    .screenshot({ path: ".validation/event-admin-mobile.png", timeout: 15000 });
  await admin.getByRole("button", { name: "View enquiry " + target.reference }).click();
  await expect(admin.getByRole("dialog")).toBeVisible();
  await admin
    .getByRole("dialog")
    .screenshot({ path: ".validation/event-enquiry-detail-mobile.png", timeout: 15000 });
  await admin.keyboard.press("Escape");
  const deleting = receipts[0];
  const endpoint = "/api/admin/enquiries/" + deleting.id;
  const original = await (await admin.request.get(endpoint)).json();
  expect((await admin.request.delete(endpoint, { data: {} })).status()).toBe(400);
  expect((await admin.request.delete(endpoint, {
    data: { version: original.enquiry.version + 1 },
  })).status()).toBe(409);
  expect((await admin.request.get(endpoint)).status()).toBe(200);
  await admin.getByRole("button", { name: "View enquiry " + deleting.reference }).click();
  const deletingDialog = admin.getByRole("dialog");
  await deletingDialog.getByRole("button", { name: "Delete enquiry", exact: true }).click();
  await expect(deletingDialog.getByRole("group", { name: "Delete enquiry confirmation" })).toContainText("cannot be undone");
  await deletingDialog.getByRole("button", { name: "Cancel delete" }).click();
  expect((await admin.request.get(endpoint)).status()).toBe(200);
  await deletingDialog.getByRole("button", { name: "Delete enquiry", exact: true }).click();
  // A failed delete keeps the record and confirmation available for a retry.
  await admin.route("**" + endpoint, async (route) => {
    if (route.request().method() === "DELETE")
      await route.fulfill({ status: 503, json: { error: "Could not delete this enquiry. Please retry." } });
    else await route.continue();
  });
  await deletingDialog.getByRole("button", { name: "Yes, permanently delete" }).click();
  await expect(deletingDialog.getByRole("alert")).toContainText("Could not delete");
  expect((await admin.request.get(endpoint)).status()).toBe(200);
  await admin.unroute("**" + endpoint);
  await deletingDialog.screenshot({ path: ".validation/event-delete-confirmation-mobile.png" });
  const deletion = admin.waitForResponse((response) => response.url().endsWith(endpoint) && response.request().method() === "DELETE");
  await deletingDialog.getByRole("button", { name: "Yes, permanently delete" }).click();
  expect((await deletion).status()).toBe(200);
  await expect(deletingDialog).not.toBeVisible();
  await expect(admin.locator(".event-enquiry-row")).toHaveCount(3);
  expect((await admin.request.get(endpoint)).status()).toBe(404);
  expect((await admin.request.delete(endpoint, {
    data: { version: original.enquiry.version },
  })).status()).toBe(409);
  expect(pageErrors).toEqual([]);
  await adminContext.close();
});
