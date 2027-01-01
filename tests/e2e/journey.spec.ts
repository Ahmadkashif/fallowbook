import { expect, test } from "@playwright/test";
import { checkPage, lastMail, linkIn, newEmail, openMenu, password, signIn, signUp } from "./helpers";

// Each run has its own address, so the sign-up limit does not stop the tests.
test.beforeEach(async ({ context }, info) => {
  await context.setExtraHTTPHeaders({ "x-forwarded-for": `10.1.${info.workerIndex}.${info.parallelIndex + info.testId.charCodeAt(0) + info.testId.charCodeAt(5)}` });
});

test("sign up, work, invite, reset, export and delete", async ({ page, browser }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });

  const email = await signUp(page);
  await expect(page.getByRole("heading", { name: "Set up your book" })).toBeVisible();
  await page.getByLabel("Field name").fill("Home 80");
  await page.getByLabel("Acres", { exact: true }).fill("80");
  await page.getByRole("button", { name: "Add field" }).click();
  await expect(page.getByRole("link", { name: "Home 80" })).toBeVisible();

  // Invite a colleague, who joins from the link in the message.
  const guest = newEmail("guest");
  await openMenu(page);
  await page.getByRole("link", { name: "Workspace" }).click();
  await page.getByLabel("Email of the person to invite").fill(guest);
  await page.getByRole("button", { name: "Invite", exact: true }).click();
  await expect(page.getByText(guest)).toBeVisible();
  const other = await browser.newContext();
  const theirs = await other.newPage();
  await theirs.goto(linkIn(lastMail(guest)));
  await expect(theirs.getByRole("heading", { name: "Join Corner Shop" })).toBeVisible();
  await checkPage(theirs);
  await theirs.getByLabel("Your name").fill("Guest");
  await theirs.getByLabel("Password").fill(password);
  await theirs.getByRole("button", { name: "Create account and join" }).click();
  await expect(theirs.getByRole("link", { name: "Home 80" })).toBeVisible();
  await theirs.goto("/app/settings");
  await expect(theirs.getByRole("button", { name: "Delete workspace" })).toHaveCount(0); await expect(theirs.getByText("An owner can change it.")).toBeVisible();
  await other.close();

  // Forget the password, reset it from the message, and find the work still there.
  await openMenu(page);
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL("**/");
  await page.goto("/forgot");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send me a link" }).click();
  await expect(page.getByText("a link is on its way")).toBeVisible();
  await page.goto(linkIn(lastMail(email)));
  await page.getByLabel("New password").fill("a brand new password");
  await page.getByRole("button", { name: "Save new password" }).click();
  await page.waitForURL("**/sign-in?reset=1");
  await signIn(page, email, "a brand new password");
  await expect(page.getByRole("link", { name: "Home 80" })).toBeVisible();

  await page.goto("/app/history");
  await expect(page.getByText("added a field: Home 80")).toBeVisible();
  // The zone came from the browser when the workspace was made.
  await page.goto("/app/settings"); const zone = page.getByRole("combobox", { name: "Time zone" }); await expect(zone).toHaveValue(await page.evaluate(() => Intl.DateTimeFormat().resolvedOptions().timeZone));
  await zone.selectOption("America/Los_Angeles"); await page.getByRole("button", { name: "Save time zone" }).click(); await expect(page.getByText("Saved.")).toBeVisible(); await page.reload(); await expect(zone).toHaveValue("America/Los_Angeles");
  const zip = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download everything" }).click();
  expect((await zip).suggestedFilename()).toMatch(/\.zip$/);
  await page.getByRole("button", { name: "Delete workspace" }).click();
  await page.getByRole("button", { name: "Yes, delete workspace" }).click();
  await page.waitForURL("**/welcome");
  expect(errors).toEqual([]);
});

test("a grower brings in costs and harvests, compares, chooses, prints, and sees it come out", async ({ page }) => {
  await signUp(page, "Dana", "Whitlock Farm");
  await page.goto("/app/costs");
  await page.getByLabel("Seed, dollars an acre").fill("10");
  await page.getByRole("button", { name: "Remove Interest" }).click();
  await expect(page.getByText("Total $133.00 an acre")).toBeVisible();
  await page.getByLabel("Wheat price, $ a bushel").fill("6");
  await page.getByRole("button", { name: "Save costs" }).click();
  await expect(page.getByText("Saved. New falls start from these")).toBeVisible();

  await page.goto("/app/harvests");
  await page.getByLabel("Paste rows").fill("field,acres,year,after,bushels,water\nNorth,120,2020,wheat,10,3\nNorth,120,2021,wheat,20,3\nNorth,120,2022,wheat,30,3\nNorth,120,2023,wheat,40,3\nNorth,120,2024,wheat,lots,3");
  await page.getByRole("button", { name: "Read the rows" }).click();
  await expect(page.getByText("1 needs a correction")).toBeVisible();
  await expect(page.getByText('"lots" is not a wheat yield')).toBeVisible();
  await expect(page.getByRole("button", { name: "Add 5 harvests" })).toBeDisabled();
  await checkPage(page);
  await page.locator(".rows li").first().getByLabel("bushels").fill("50");
  await page.getByRole("button", { name: "Add 5 harvests" }).click();
  await expect(page.getByText("Added 5 harvests and 1 new field.")).toBeVisible();

  await page.goto("/app"); await page.getByRole("link", { name: "North" }).click();
  await expect(page.getByLabel("Poor yield, wheat after wheat")).toHaveValue("18");
  await expect(page.getByText("From this field's harvests: wheat after wheat")).toBeVisible();
  // 18 bushels at $5.80 less $13 to cut and $133 to plant is a loss of $41.60.
  await expect(page.getByRole("cell", { name: "$41.60" })).toBeVisible();
  const before = await page.locator(".pay").first().innerText();
  await page.getByLabel("Soil water, inches").fill("9");
  expect(await page.locator(".pay").first().innerText()).toBe(before);
  // The poor year is as wide as the middle one.
  const wide = await page.locator(".ground-year").evaluateAll((x) => x.map((e) => Math.round(e.getBoundingClientRect().width))); expect(wide[0]).toBe(wide[1]);
  for (const kind of ["Middle", "Good", "Poor"]) { await page.getByLabel(kind, { exact: true }).check(); await expect(page.getByText(`In a ${kind.toLowerCase()} year, `).first()).toBeVisible(); }
  await page.getByRole("button", { name: "Use the starting yields" }).click();
  await expect(page.getByLabel("Poor yield, wheat after wheat")).toHaveValue("8");
  await page.getByRole("button", { name: "Use this field's own yields" }).click();
  await expect(page.getByLabel("Poor yield, wheat after wheat")).toHaveValue("18");
  await page.getByLabel("Middle yield, wheat after wheat").fill("5");
  await expect(page.getByText("A poor year should not be above")).toBeVisible();
  await expect(page.getByRole("button", { name: "Save this fall" })).toBeDisabled();
  await page.getByLabel("Middle yield, wheat after wheat").fill("");
  await expect(page.getByText("Every number needs to be filled in")).toBeVisible();
  await page.getByLabel("Middle yield, wheat after wheat").fill("30");

  await page.goto(`${page.url().split("?")[0]}?fall=2024`);
  for (const pick of ["Not decided", "Rest it", "Plant again"]) {
    await page.getByLabel(pick, { exact: true }).check();
    if (pick !== "Not decided") await page.getByLabel("Who made it").fill("Dana Whitlock");
    await page.getByRole("button", { name: "Save this fall" }).click();
    await expect(page.getByText("Saved, with the numbers as they are now.")).toBeVisible();
  }
  await checkPage(page);
  const got = page.waitForEvent("download");
  await page.getByRole("link", { name: "Page for the landlord or lender" }).click();
  expect((await got).suggestedFilename()).toBe("North, fall 2024.pdf");
  await page.getByText("Add a harvest", { exact: true }).click();
  await page.getByLabel("Harvest year").fill("2025");
  await page.getByLabel("Bushels an acre", { exact: true }).fill("33");
  await page.getByRole("button", { name: "Add harvest" }).click();
  await expect(page.getByText("2025 is in the book.")).toBeVisible();
  await page.goto("/app/choices");
  await expect(page.getByText("Made 33 bushels in 2025")).toBeVisible();
});

test("the sample farm opens without an account and fills every screen", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/");
  await page.getByRole("button", { name: "Try it with sample data" }).click();
  await page.waitForURL("**/app");
  await expect(page.getByText("This is sample data")).toBeVisible();
  await expect(page.getByText("acres not decided")).toBeVisible(); await checkPage(page);
  await page.getByRole("link", { name: "Windmill quarter" }).click();
  await expect(page.getByRole("heading", { name: "Windmill quarter" })).toBeVisible(); await checkPage(page);
  for (const path of ["harvests", "costs", "choices", "history", "settings"]) { await page.goto(`/app/${path}`); await checkPage(page); }
  await page.goto("/app/history"); await expect(page.getByText("chose: Windmill quarter").first()).toBeVisible();
});

test("the comparison on the home page moves with every dial", async ({ page }) => {
  await page.goto("/");
  const says = page.locator(".hero-says");
  for (const [dial, to] of [["Wheat price", "9"], ["Middle yield, wheat after wheat", "40"], ["A year of rest costs", "100"]] as const) {
    const before = await says.innerText(); await page.getByLabel(dial).fill(to); await expect(says).not.toHaveText(before);
  }
  for (const end of ["Home", "End"]) for (const dial of ["Wheat price", "Middle yield, wheat after wheat", "A year of rest costs"]) {
    await page.getByLabel(dial).press(end);
    // Nothing in the picture may leave it, whatever the numbers.
    const out = await page.locator(".hero-pic").evaluate((p) => { const r = p.getBoundingClientRect(); return [...p.querySelectorAll(".bar-money, .bar i")].filter((e) => { const b = e.getBoundingClientRect(); return b.top < r.top || b.bottom > r.bottom; }).length; });
    expect(out, `${dial} at ${end}`).toBe(0);
  }
});

test("on a phone the links are behind one Menu button", async ({ page }, info) => {
  await page.goto("/");
  const button = page.getByRole("button", { name: "Menu", exact: true }), link = page.getByRole("banner").getByRole("link", { name: "Pricing" });
  if (info.project.name !== "phone") { await expect(button).toBeHidden(); await expect(link).toBeVisible(); return; }
  await expect(link).toBeHidden();
  expect((await page.locator("header").boundingBox())!.height).toBeLessThan(80);
  await button.click(); await checkPage(page);
  await page.keyboard.press("Escape"); await expect(link).toBeHidden(); await expect(button).toBeFocused();
  await button.click(); await link.click();
  await page.waitForURL("**/pricing"); await page.goto("/contact");
  await page.getByLabel("Your name").fill("Sam");
  await page.getByLabel("Email").fill("sam@example.com");
  await page.getByLabel("Message").fill("Hello there");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Your message is saved")).toBeVisible();
});

test("wrong password says so", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill("nobody@example.com");
  await page.getByLabel("Password").fill("not the password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Invalid email or password" })).toBeVisible();
});

test("every page is accessible and fits the screen", async ({ page }) => {
  test.setTimeout(180_000); // about twenty pages, each checked by axe
  for (const path of ["/", "/how-it-works", "/method", "/pricing", "/help", "/privacy", "/terms", "/contact", "/sign-up", "/sign-in", "/forgot", "/reset", "/no-such-page"]) { await page.goto(path); await checkPage(page); }
  await signUp(page);
  for (const path of ["/app", "/app/harvests", "/app/costs", "/app/choices", "/app/history", "/app/settings", "/app/account"]) { await page.goto(path); await checkPage(page); }
});
