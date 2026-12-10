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
    const style = page.getByLabel("Number names");
    await expect(style).toHaveValue("traditional");
    for (const [notation, traditional, conway] of [
        ["1e60", "Novemdecillion", "Novendecillion"],
        ["1e51", "Sexdecillion", "Sedecillion"],
        ["1e3000003", "Millinillinillion", "Millinillinillion"],
    ]) {
        await input.fill(notation);
        await input.press("Enter");
        await expect(output).toContainText("Readable: 1 " + traditional);
        await style.selectOption("conway");
        await expect(output).toContainText("Readable: 1 " + conway);
        await style.selectOption("traditional");
        await expect(output).toContainText("Readable: 1 " + traditional);
    }
    await style.selectOption("conway");
    await input.fill("1e3000003");
    await input.press("Enter");
    await expect(output).toContainText("Readable: 1 Millinillinillion");
    await expect(output).toContainText("Abbreviation: 1 Mc");
    await input.fill("1e3000012");
    await input.press("Enter");
    await expect(output).toContainText("Readable: 1 Millinillitrillion");
    await expect(output).toContainText("Abbreviation: 1 McT");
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

test("250 giggle bursts preserve balance and rate across the safe exponent boundary", async ({ page }) => {
    await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
    await page.clock.pauseAt(new Date("2026-01-01T00:00:02Z"));
    await page.goto(origin + "/index.html");
    await page.evaluate(() => {
        const start = { m: 1, e: Number.MAX_SAFE_INTEGER };
        localStorage.setItem("infiniteCoinClickerSave", JSON.stringify({ coins: start, growthRate: start }));
    });
    await page.goto(origin + "/game.html");
    const saved = await page.evaluate(() => {
        const button = document.querySelector("#coin-button");
        for (let i = 0; i < 250; i++) button.click();
        document.querySelector("#save-btn").click();
        return JSON.parse(localStorage.getItem("infiniteCoinClickerSave"));
    });
    // Decimal reference recurrence gives 5631.270793983328 starting units.
    expect(saved.coins.e).toBe("9007199254740994");
    expect(saved.coins.m).toBeCloseTo(5.631270793983328, 12);
    expect(saved.growthRate.e).toBe("9007199254740993");
    expect(saved.growthRate.m).toBeCloseTo(1.33487594073251, 12);
    await page.reload();
    await expect(page.locator("#coin-display")).toHaveText(saved.coins.m + "e" + saved.coins.e);
    // A fresh burst after reload must use the restored exact exponents.
    await page.locator("#coin-button").dispatchEvent("click");
    await expect(page.locator("#coin-display")).not.toHaveText(saved.coins.m + "e" + saved.coins.e);
});

test("buy max purchases exact upgrade counts at geometric-series price boundaries", async ({ page }) => {
    await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
    await page.clock.pauseAt(new Date("2026-01-01T00:00:02Z"));
    await page.goto(origin + "/index.html");
    for (const [coins, expectedCanBuy, expectedMultiplier] of [
        [{ m: 1.906249999, e: 1 }, "(Can buy: 2)", "x3"],
        [{ m: 1.90625, e: 1 }, "(Can buy: 3)", "x4"],
        [{ m: 2.8828125, e: 1 }, "(Can buy: 4)", "x5"],
    ]) {
        await page.evaluate((c) => {
            localStorage.setItem("infiniteCoinClickerSave", JSON.stringify({
                coins: c,
                growthRate: { m: 0, e: 0 },
            }));
        }, coins);
        await page.goto(origin + "/game.html");
        await expect(page.locator("#add-can-buy")).toHaveText(expectedCanBuy);
        await page.locator("#buy-add-max-btn").click();
        await expect(page.locator("#multi-display")).toHaveText(expectedMultiplier);
    }
});
