import { chromium, type Page } from "playwright";
import { expect, it } from "vitest";
import tasks from "../../evals/results/pilot-2026-12-29/repairs/tasks.json" with { type: "json" };
import scores from "../../evals/results/pilot-2026-12-29/scores/repairs.json" with { type: "json" };
import { scanPage } from "../../packages/core/src/index.js";
import { startFixtureServer } from "../helpers/fixture-server.js";

async function state(page: Page) {
  const trigger = page.locator("#trigger");
  const details = page.locator("#details");
  const chapter = page.locator("#chapter");
  return {
    focus: (await page.locator(":focus").count())
      ? ((await page.locator(":focus").getAttribute("id")) ?? "")
      : "",
    status: await page.getByRole("status").textContent(),
    pressed: await trigger.getAttribute("aria-pressed"),
    expanded: await trigger.getAttribute("aria-expanded"),
    panelVisible: (await details.count()) ? await details.isVisible() : null,
    heading: (await chapter.count()) ? await chapter.textContent() : null
  };
}

it.each(tasks)(
  "reproduces the original and candidate for $title",
  async (task) => {
    expect(task.id).toMatch(/^[A-Z][0-9]$/);
    const score = scores.tasks.find((row) => row.id === task.id);
    if (!score) throw new Error("Missing pilot score");
    const browser = await chromium.launch();
    try {
      const server = await startFixtureServer(
        "evals/results/pilot-2026-12-29/fixtures"
      );
      try {
        const page = await browser.newPage({
          viewport: { width: 1280, height: 720 }
        });
        for (const [version, expected] of [
          ["original", score.before],
          ["candidate", score.after]
        ] as const) {
          const url = server.origin + "/" + version + "/" + task.id + ".html";
          const audit = await scanPage({
            url,
            allowPrivateNetwork: true,
            readySelector: "#trigger"
          });
          expect(audit.complete).toBe(true);
          expect(audit.findings.map((f) => f.ruleId)).toEqual(
            expected.axe_rules
          );
          await page.goto(url);
          const role = task.role === "textbox" ? "textbox" : "button";
          const named = page.getByRole(role, { name: task.name, exact: true });
          expect(await named.count()).toBe(expected.exact_name_matches);
          expect(await state(page)).toEqual(expected.initial);
          // Exercise the original control even when its accessible name is missing.
          const trigger = page.locator("#trigger");
          if (role === "textbox") await trigger.fill("P42");
          await trigger.press(task.key);
          const result = await state(page);
          expect(result).toEqual(expected.after);
          if (version === "candidate" || task.control) {
            expect(audit.findings).toHaveLength(0);
            expect(await named.count()).toBe(1);
            expect(result).toMatchObject(task.checks);
          }
        }
      } finally {
        await server.close();
      }
    } finally {
      await browser.close();
    }
  }
);
