// Takes the pictures in docs/screenshots and the example page from a running server. usage: node tools/shots.mjs [address]
import { copyFileSync } from "node:fs";
import { chromium } from "@playwright/test";
const at = process.argv[2] ?? "http://127.0.0.1:5244", out = "docs/screenshots", browser = await chromium.launch({ channel: process.env.PW_CHANNEL });
for (const [size, viewport] of [["", { width: 1280, height: 800 }], ["-phone", { width: 360, height: 740 }]]) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: size ? 2 : 1 }); page.on("pageerror", (e) => console.log("ERROR", e.message));
  const shot = async (name, path, fullPage = true) => { if (path) await page.goto(at + path); await page.waitForTimeout(300); await page.screenshot({ path: `${out}/${name}${size}.png`, fullPage }); };
  await shot("home", "/", false);
  if (!size) for (const n of ["how-it-works", "method", "pricing"]) await shot(n, `/${n}`);
  await page.goto(at); await page.getByRole("button", { name: "Try it with sample data" }).click(); await page.waitForURL("**/app"); await shot("fields");
  await page.getByRole("link", { name: "Windmill quarter" }).click(); await page.getByRole("heading", { name: "Windmill quarter" }).waitFor(); await shot("field");
  if (!size) {
    const got = page.waitForEvent("download"); await page.getByRole("link", { name: "Page for the landlord or lender" }).click(); await (await got).saveAs("public/example-page.pdf"); copyFileSync("public/example-page.pdf", `${out}/page-for-landlord.pdf`);
    for (const n of ["harvests", "costs", "choices", "history"]) await shot(n, `/app/${n}`);
  }
}
await browser.close();
