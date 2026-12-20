// Start a local Next server, then run this smoke test with playwright-core and Chromium.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const origin = "http://127.0.0.1:3801";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--disable-dev-shm-usage", "--no-proxy-server"],
});
try {
  for (const fr of [false, true]) {
    for (const width of [1360, 390]) {
      const page = await browser.newPage({
        viewport: { width, height: 860 },
        reducedMotion: width === 390 ? "reduce" : "no-preference",
      });
      const errors = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.setDefaultTimeout(10000);
      await page.route("**/*", async (route) => {
        const url = new URL(route.request().url());
        if (
          url.origin !== origin ||
          url.pathname.startsWith("/api/") ||
          route.request().method() !== "GET"
        )
          return route.abort();
        if (url.pathname.endsWith("residence.webp"))
          await new Promise((r) => setTimeout(r, 650));
        return route.continue();
      });
      await page.goto(origin + (fr ? "/fr" : "/"), {
        waitUntil: "domcontentloaded",
      });
      const frame = page.frameLocator("iframe.building");
      const title = frame.locator(".intro h1");
      await title.waitFor();
      const pilot = frame.locator("[data-request=pilot]");
      await pilot.click({ trial: true });
      await frame.locator("html:not(.tracing)").waitFor();
      assert.equal(
        await title.evaluate((h) =>
          [...h.children].map((t) => t.textContent).join(" "),
        ),
        await page.locator("h1").first().textContent(),
      );
      assert.ok(
        await frame
          .locator(".intro p")
          .innerText()
          .then((t) => t.includes("Lya Pro")),
      );
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      if (process.env.SHOTS)
        await page.screenshot({
          path: process.env.SHOTS + "/home-" + fr + "-" + width + ".png",
        });
      await frame.locator("#play-tour").click();
      await page
        .getByRole("button", {
          name: fr ? "Retour à l’accueil" : "Back to home",
        })
        .click();
      await pilot.click({ trial: true });
      await page.goto(origin + (fr ? "/fr" : "/") + "#decisions");
      const card = page.locator("#decisions .ly-request");
      const cost = card.locator(".ly-cost");
      const click = (name) => card.getByRole("button", { name }).click();
      const reset = fr ? "Réessayer" : "Try again";
      assert.match(await cost.innerText(), /280.*150/s);
      await click(fr ? "Autre devis" : "Get another quote");
      await cost.filter({ hasText: /85/ }).waitFor();
      assert.match(await cost.innerText(), /85.*150/s);
      assert.doesNotMatch(await card.innerText(), /280/);
      assert.match(
        await card.locator("h3").innerText(),
        fr ? /Nouveau devis/ : /New dishwasher/,
      );
      if (process.env.SHOTS)
        await card.screenshot({
          path: process.env.SHOTS + "/quote-" + fr + "-" + width + ".png",
        });
      await click(reset);
      assert.match(await cost.innerText(), /280.*150/s);
      await click(fr ? "Autoriser 280 $" : "Approve $280");
      assert.match(await cost.innerText(), /280.*150/s);
      assert.doesNotMatch(await card.innerText(), /85/);
      await click(reset);
      assert.deepEqual(errors, []);
      console.log(
        fr ? "FR" : "EN",
        width,
        "PASS hero, return, quotes, limit, approval, reset",
      );
      await page.close();
    }
  }
} finally {
  await browser.close();
}
