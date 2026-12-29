import { chromium } from "playwright";
import { expect, it } from "vitest";
import { scanPage } from "../../packages/core/src/index.js";
import { startFixtureServer } from "../helpers/fixture-server.js";

it("distinguishes the checkout label, valid code and Enter regressions", async () => {
  const browser = await chromium.launch();
  try {
    const server = await startFixtureServer(
      "evals/results/checkout-2026-12-29"
    );
    try {
      const page = await browser.newPage({
        viewport: { width: 1280, height: 720 }
      });
      const success = "10% discount applied.";
      for (const [variant, named, message] of [
        ["A", false, success],
        ["B", true, success],
        ["C", false, success],
        ["D", true, "Code not recognized."],
        ["E", true, ""]
      ] as const) {
        const url = server.origin + "/" + variant + ".html";
        const scan = await scanPage({
          url,
          allowPrivateNetwork: true,
          routeLabel: "/checkout",
          stateLabel: "checkout-ready",
          readySelector: "#discount"
        });
        expect(scan.complete, variant).toBe(true);
        expect(
          scan.findings.map((f) => [f.ruleId, f.target]),
          variant
        ).toEqual(named ? [] : [["label", "#discount"]]);
        await page.goto(url);
        const field = page.getByRole("textbox");
        const status = page.getByRole("status");
        expect(
          await page
            .getByRole("textbox", { name: "Discount code", exact: true })
            .count(),
          variant
        ).toBe(named ? 1 : 0);
        if (variant === "B") {
          await field.fill("NOPE");
          await field.press("Enter");
          expect(await status.textContent()).toBe("Code not recognized.");
        }
        await field.fill("SAVE10");
        await field.press("Enter");
        expect(await status.textContent(), variant).toBe(message);
        if (variant === "E") {
          await page.keyboard.press("Tab");
          expect(await page.locator(":focus").textContent()).toBe("Apply");
          await page.keyboard.press("Enter");
          expect(await status.textContent()).toBe(success);
        }
      }
    } finally {
      await server.close();
    }
  } finally {
    await browser.close();
  }
}, 120_000);
