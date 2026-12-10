const { test, expect } = require("@playwright/test");
const { createServer } = require("node:http");
const { once } = require("node:events");
const path = require("node:path");
const sirv = require("sirv");

let server;
let origin;
test.beforeAll(async () => {
    server = createServer(sirv(path.resolve(__dirname, "../../.."), { dev: true }));
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    origin = "http://127.0.0.1:" + server.address().port;
});

test.afterAll(async () => {
    await new Promise(resolve => server.close(resolve));
});

test("reader submits notation and recovers after an invalid exponent", async ({ page }) => {
    await page.goto(origin + "/index.html");
    const input = page.getByLabel("Number notation");
    const output = page.locator("#reader-output");
    await input.fill("1e2.5");
    await input.press("Enter");
    await expect(output).toContainText("Error: Unsupported format");
    await input.fill("1e3000003");
    await input.press("Enter");
    await expect(output).toContainText("Readable: 1 Micrillion");
    await expect(output).toContainText("Abbreviation: 1 Mc");
    await input.fill("999.9999K");
    await page.getByRole("button", { name: "Convert" }).click();
    await expect(output).toHaveText([
        "Input: 999.9999K", "Exponent (base 10): 5",
        "Readable: 1 Million", "Abbreviation: 1 M",
    ].join("\n"));
});

test("game renders a saved balance with the formatter and persists a purchase", async ({ page }) => {
    await page.goto(origin + "/index.html");
    await page.evaluate(() => localStorage.setItem("infiniteCoinClickerSave", JSON.stringify({
        coins: { m: 1.25, e: 6 }, growthRate: { m: 0, e: 0 },
    })));
    await page.getByRole("link", { name: /simulator/i }).click();
    await expect(page.locator("#coin-display")).toHaveText("1.25 Million");
    const multiplier = page.locator("#multi-display");
    await expect(multiplier).toHaveText("x1");
    await page.locator("#buy-add-max-btn").click();
    await expect(multiplier).not.toHaveText("x1");
    const purchased = await multiplier.innerText();
    await page.getByRole("button", { name: "Save Game" }).click();
    await page.reload();
    await expect(multiplier).toHaveText(purchased);
    await page.getByRole("link", { name: /back to number reader/i }).click();
    await expect(page.getByLabel("Number notation")).toBeVisible();
});
