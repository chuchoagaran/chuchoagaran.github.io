const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../../templates/js/scripts.js"), "utf8");

// Load the production browser script without running its DOM bootstrap.
const context = vm.createContext({ document: { addEventListener() {} } });
vm.runInContext(source, context);
function convert(input) {
    context.input = input;
    return vm.runInContext("formatter.convertInput(input)", context, { timeout: 1500 });
}

for (const [input, exponent, readable, abbreviation] of [
    [" 12 k ", 4, "12 Thousand", "12 K"],
    ["-.5E3", 2, "-500 (under a thousand)", "-500"],
    ["1e-3", -3, "0.001 (under a thousand)", "0.001"],
    ["0e3003", 0, "0 (under a thousand)", "0"],
    ["999.9999K", 5, "1 Million", "1 M"],
    ["1.0625e6", 6, "1.063 Million", "1.063 M"],
    ["-1.0625e6", 6, "-1.062 Million", "-1.062 M"],
    ["1e-9007199254740991", -9007199254740991, "0 (under a thousand)", "0"],
    ["1e51", 51, "1 Sexdecillion", "1 SxDe"],
    ["1e60", 60, "1 Novemdecillion", "1 NoDe"],
    ["1e69", 69, "1 Duovigintillion", "1 DVt"],
    ["1e72", 72, "1 Tresvigintillion", "1 TVt"],
    ["1e135", 135, "1 Quattuorquadragintillion", "1 Qdqg"],
    ["1e249", 249, "1 Duooctogintillion", "1 DOg"],
    ["1e267", 267, "1 Octooctogintillion", "1 OcOg"],
    ["1e282", 282, "1 Trenonagintillion", "1 TNg"],
    ["1e285", 285, "1 Quattuornonagintillion", "1 QdNg"],
    ["1e303", 303, "1 Centillion", "1 Ce"],
    ["1e312", 312, "1 Trescentillion", "1 TCe"],
    ["1e3003", 3003, "1 Millillion", "1 Mi"],
    ["1e3000012", 3000012, "1 Microtrillion", "1 McT"],
    ["1Qd", 15, "1 Quadrillion", "1 Qd"],
    ["1De", 33, "1 Decillion", "1 De"],
    ["1" + "0".repeat(308) + "e-306", 2, "100 (under a thousand)", "100"],
    ["0." + "0".repeat(399) + "1e406", 6, "1 Million", "1 M"],
]) {
    test("reader displays " + readable, () => {
        const result = convert(input);
        assert.equal(result.exponent, exponent);
        assert.equal(result.fullText, readable);
        assert.equal(result.abbreviation, abbreviation);
    });
}

test("reader checks the exponent of a multi-million-digit suffix input", () => {
    const result = convert("1" + "0".repeat(2999985) + "Qa");
    assert.equal(result.exponent, 3000000);
    assert.equal(result.abbreviation, "1 NoNgNiMiNoNgNi");
});

test("a huge finite coefficient formats like its scientific equivalent", () => {
    const large = convert("1" + "0".repeat(308) + "e2");
    const expected = convert("1e310");
    assert.equal(large.ok, true);
    assert.equal(large.fullText, expected.fullText);
    assert.equal(large.abbreviation, expected.abbreviation);
});

for (const [input, message] of [
    ["10e9007199254740991", "Exponent must be a safe integer."],
    ["1e9007199254740992", "Exponent must be a safe integer."],
    ["1e2.5", "Unsupported format. Examples: 1e1920, 388Qn, 1Qa"],
    ["  ", "Please enter a value."],
]) {
    test("reader rejects " + JSON.stringify(input), () => {
        assert.equal(convert(input).error, message);
    });
}

test("maximum safe exponent preserves all six base-1000 chunks", () => {
    const result = convert("1e9007199254740991");
    assert.equal(result.exponent, Number.MAX_SAFE_INTEGER);
    assert.equal(result.abbreviation, "10 TFmDPiNoNgTrNaUQgSiMcOgQiMiNoVtTr");
});

// Load BigNum, calculateBulkCost, and estimateMaxPurchases from game.js for direct math checks.
const gameSource = fs.readFileSync(path.join(__dirname, "../../templates/js/game.js"), "utf8");
const gameMathSource = gameSource.slice(0, gameSource.indexOf("// UI Elements"));
const gameContext = vm.createContext({ formatter: context.formatter });
vm.runInContext(gameMathSource, gameContext);

for (const [label, coins, baseCost, ratio, expected] of [
    ["just below 3 upgrades (1.25x)", 19.062499999, 5, 1.25, 2],
    ["exact 3 upgrades (1.25x)", 19.0625, 5, 1.25, 3],
    ["just above 3 upgrades (1.25x)", 19.062500001, 5, 1.25, 3],
    ["just below 4 upgrades (1.25x)", 28.828124999, 5, 1.25, 3],
    ["exact 4 upgrades (1.25x)", 28.828125, 5, 1.25, 4],
    ["just above 4 upgrades (1.25x)", 28.828125001, 5, 1.25, 4],
    ["just below 3 better-add upgrades (1.15x)", 5208.749999, 1500, 1.15, 2],
    ["exact 3 better-add upgrades (1.15x)", 5208.75, 1500, 1.15, 3],
    ["just above 3 better-add upgrades (1.15x)", 5208.750001, 1500, 1.15, 3],
]) {
    test("buy-max estimator handles " + label, () => {
        const count = vm.runInContext(
            `estimateMaxPurchases(BigNum.fromNumber(${coins}), BigNum.fromNumber(${baseCost}), ${ratio})`,
            gameContext
        );
        assert.equal(count, expected);
    });
}

test("every -illion root uses the idle-game spelling and stays unique (#6, #7, #8)", () => {
    // Catches every old Conway–Wechsler liaison spelling and none of the idle-game ones
    const conwayLiaison = /ses(?!centi)|septem|noven|sedeci|se(?:nonag|ducent|nongent)|septenon|tres(?!vigint|cent|exagint|eptuagint|eptingent|escent)/i;
    const roots = vm.runInContext("Array.from({ length: 990 }, (_, i) => formatter.getTier1Root(i + 10))", context);
    assert.equal(new Set(roots).size, 990);
    const names = vm.runInContext(`[
        ...Array.from({ length: 1000 }, (_, i) => formatter.getFullNameFromExponent(3 * (i + 1))),
        ...Array.from({ length: 5000 }, (_, i) => formatter.getFullNameFromExponent(3 * (1001 + ((i * 7919 * 104729) % 300000000))))
    ]`, context);
    for (const name of names) assert.doesNotMatch(name, conwayLiaison);
});
