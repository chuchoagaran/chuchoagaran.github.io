class InfiniteNumberFormatter {
    constructor(namingStyle = "traditional") {
        this.namingStyle = namingStyle;
        // Base numbers (Index 1 = 10^3, Index 2 = 10^6)
        this.basics = [
            "", "Thousand", "Million", "Billion", "Trillion", "Quadrillion",
            "Quintillion", "Sextillion", "Septillion", "Octillion", "Nonillion"
        ];

        this.shortSuffixes = ["K", "M", "B"];
        this.firstOnes = ["", "U", "D", "T", "Qd", "Qn", "Sx", "Sp", "Oc", "No"];
        this.secondOnes = ["", "De", "Vt", "Tg", "qg", "Qg", "sg", "Sg", "Og", "Ng"];
        this.thirdOnes = ["", "Ce", "Du", "Tr", "Qa", "Qi", "Se", "Si", "Ot", "Ni"];

        this.units = ["", "Un", "Duo", "Tre", "Quattuor", "Quin", "Sex", "Septen", "Octo", "Novem"];
        this.tens = ["", "Deci", "Viginti", "Triginta", "Quadraginta", "Quinquaginta", "Sexaginta", "Septuaginta", "Octoginta", "Nonaginta"];
        this.hundreds = ["", "Centi", "Ducenti", "Trecenti", "Quadringenti", "Quingenti", "Sescenti", "Septingenti", "Octingenti", "Nongenti"];

        // Conway–Wechsler standard stems for chunks 0..9
        this.conwayShortStems = [
            "nilli", "milli", "billi", "trilli", "quadrilli",
            "quintilli", "sextilli", "septilli", "octilli", "nonilli"
        ];

        // Conway–Wechsler Latin roots and liaison flags for chunks 10..999
        // (Wikipedia / Miakinen standard with "quin" for 5)
        this.conwayUnits = ["", "un", "duo", "tre", "quattuor", "quin", "se", "septe", "octo", "nove"];
        this.conwayTens = ["", "deci", "viginti", "triginta", "quadraginta", "quinquaginta", "sexaginta", "septuaginta", "octoginta", "nonaginta"];
        this.conwayTensFlags = ["", "N", "MS", "NS", "NS", "NS", "N", "N", "MX", ""];
        this.conwayHundreds = ["", "centi", "ducenti", "trecenti", "quadringenti", "quingenti", "sescenti", "septingenti", "octingenti", "nongenti"];
        this.conwayHundredsFlags = ["", "NX", "N", "NS", "NS", "NS", "N", "N", "MX", ""];

        // Tier 2+: prefixes from ETERNITYNUM.LUA MultOnes table
        this.tier2 = [
            "", "Mi", "Mc", "Na", "Pi", "Fm", "At", "Zp", "Yc", "Xo", "Ve", "Me",
            "Due", "Tre", "Te", "Pt", "He", "Hp", "Oct", "En", "Ic", "Mei",
            "Dui", "Tri", "Teti", "Pti", "Hei", "Hp", "Oci", "Eni", "Tra", "TeC",
            "MTc", "DTc", "TrTc", "TeTc", "PeTc", "HTc", "HpT", "OcT", "EnT", "TetC",
            "MTetc", "DTetc", "TrTetc", "TeTetc", "PeTetc", "HTetc", "HpTetc", "OcTetc", "EnTetc", "PcT",
            "MPcT", "DPcT", "TPCt", "TePCt", "PePCt", "HePCt", "HpPct", "OcPct", "EnPct", "HCt",
            "MHcT", "DHcT", "THCt", "TeHCt", "PeHCt", "HeHCt", "HpHct", "OcHct", "EnHct", "HpCt",
            "MHpcT", "DHpcT", "THpCt", "TeHpCt", "PeHpCt", "HeHpCt", "HpHpct", "OcHpct", "EnHpct",
            "OCt", "MOcT", "DOcT", "TOCt", "TeOCt", "PeOCt", "HeOCt", "HpOct", "OcOct", "EnOct", "Ent", "MEnT",
            "DEnT", "TEnt", "TeEnt", "PeEnt", "HeEnt", "HpEnt", "OcEnt", "EnEnt", "Hect", "MeHect"
        ];

        this.milliOnes = ["", "un", "du", "tri", "quadri", "quin", "sex", "septi", "octi", "noni"];
        this.tierPrefixes = ["", "milli", "micro", "nano", "pico", "femto"];
        this.maxSupportedExponent = Number.MAX_SAFE_INTEGER;
    }

    validateExponentValue(exponentValue) {
        if (!Number.isSafeInteger(exponentValue)) {
            return { ok: false, error: "Exponent must be a safe integer." };
        }

        return { ok: true, exponent: exponentValue };
    }

    getSuffixInfo(suffixInput) {
        const suffixTable = {
            k: { group: 1, label: "K" },
            m: { group: 2, label: "M" },
            b: { group: 3, label: "B" },
            t: { group: 4, label: "T" },
            qa: { group: 5, label: "Qa" },
            qd: { group: 5, label: "Qd" },
            qt: { group: 6, label: "Qt" },
            qn: { group: 6, label: "Qn" },
            sx: { group: 7, label: "Sx" },
            sp: { group: 8, label: "Sp" },
            oc: { group: 9, label: "Oc" },
            no: { group: 10, label: "No" },
            dc: { group: 11, label: "Dc" },
            de: { group: 11, label: "De" }
        };

        return suffixTable[suffixInput] || null;
    }

    parseCoefficient(raw, baseExponent, suffix) {
        const unsigned = raw.replace(/^[+-]/, "");
        const [integer, fraction = ""] = unsigned.split(".");
        const digits = integer + fraction;
        const first = digits.search(/[1-9]/);
        // Locate the decimal point before converting digits to Number. A coefficient
        // can overflow or underflow on its own even when the scaled value is small.
        const exponent = first < 0 ? 0 : baseExponent + (integer.length - first - 1);
        const validation = this.validateExponentValue(exponent);
        if (!validation.ok) return validation;

        const sign = raw.startsWith("-") ? "-" : "";
        const coefficient = first < 0 ? "0" : sign + digits[first] + "." + digits.slice(first + 1);
        let end = fraction.length;
        while (end > 0 && fraction[end - 1] === "0") end--;
        const fractionLabel = fraction.slice(0, end);
        const integerLabel = integer.replace(/^0+/, "") || "0";
        const label = (first < 0 ? "" : sign) + integerLabel + (fractionLabel ? "." + fractionLabel : "");
        return { ok: true, coefficient, exponent, normalized: label + (suffix || "e" + baseExponent) };
    }

    getSuffixIndexFromExponent(exponent) {
        if (exponent < 3) {
            return -1;
        }

        return Math.floor(exponent / 3) - 1;
    }

    getGroupInfoFromExponent(exponent) {
        const suffixIndex = this.getSuffixIndexFromExponent(exponent);

        const chunks = [];
        for (let n = suffixIndex; Number.isSafeInteger(n) && n > 0; n = Math.floor(n / 1000)) {
            chunks.push(n % 1000);
        }
        return { suffixIndex, chunks, isUnderThousand: exponent < 3 };
    }

    getDisplayState(coefficient, magnitude) {
        const shift = magnitude < 3 ? magnitude : magnitude % 3;
        const scaled = Number(coefficient + "e" + shift);
        let displayMantissa = Math.round(scaled * 1000) / 1000;
        let groupExponent = magnitude;
        if (Math.abs(displayMantissa) === 1000) {
            const nextGroup = (Math.floor(magnitude / 3) + 1) * 3;
            if (nextGroup <= this.maxSupportedExponent) {
                groupExponent = nextGroup;
                displayMantissa = Math.sign(displayMantissa);
            }
        }
        return { displayMantissa, groupInfo: this.getGroupInfoFromExponent(groupExponent) };
    }

    getNormalizedFormatterState(mantissa, exponent) {
        if (mantissa === 0) return this.getDisplayState("0", 0);
        const [coefficient, order] = mantissa.toExponential().split("e");
        return this.getDisplayState(coefficient, exponent + Number(order));
    }

    getConwayLiaison(unitDigit, nextFlags) {
        if (!nextFlags) return "";
        if (unitDigit === 3) {
            return (nextFlags.includes("S") || nextFlags.includes("X")) ? "s" : "";
        }
        if (unitDigit === 6) {
            if (nextFlags.includes("S")) return "s";
            if (nextFlags.includes("X")) return "x";
            return "";
        }
        if (unitDigit === 7 || unitDigit === 9) {
            if (nextFlags.includes("M")) return "m";
            if (nextFlags.includes("N")) return "n";
            return "";
        }
        return "";
    }

    // Builds the lowercase Conway–Wechsler stem ending in "illi" for a 0..999 chunk.
    getConwayChunkStem(chunk) {
        if (chunk < 10) return this.conwayShortStems[chunk];

        const u = chunk % 10;
        const t = Math.floor(chunk / 10) % 10;
        const h = Math.floor(chunk / 100) % 10;

        const nextFlags = t > 0 ? this.conwayTensFlags[t] : this.conwayHundredsFlags[h];
        const liaison = u > 0 ? this.getConwayLiaison(u, nextFlags) : "";
        let stem = this.conwayUnits[u] + liaison + this.conwayTens[t] + this.conwayHundreds[h];

        // Drop the trailing vowel of the tens/hundreds root before appending "illi".
        if (/[ai]$/.test(stem)) {
            stem = stem.slice(0, -1);
        }

        return stem + "illi";
    }

    getTier1Name(index) {
        if (index === 17) return "Sexdecillion";
        if (index === 20) return "Novemdecillion";
        if (index === 104) return "Centretillion";
        if (index <= 10) return this.basics[index] || "Decillion";

        let n = index - 1;
        let u = n % 10;
        let t = Math.floor(n / 10) % 10;
        let h = Math.floor(n / 100) % 10;

        // Slap them together: Units + Tens + Hundreds
        let name = this.units[u] + this.tens[t] + this.hundreds[h];

        // Clean up double vowels for proper spelling
        name = name.replace(/ii/g, "i").replace(/aa/g, "a").replace(/oo/g, "o").replace(/ao/g, "o");

        // Strip trailing vowel before adding "llion"
        if (name.match(/[aeiou]$/i)) {
            name = name.slice(0, -1);
        }

        return name + "illion";
    }

    getTierMultiplier(chunk) {
        if (chunk === 102) return "duocenti"; // 200 already uses ducenti.
        if (chunk === 1) return "";
        const ones = this.milliOnes[chunk % 10];
        const tens = this.tens[Math.floor(chunk / 10) % 10].toLowerCase();
        const hundreds = this.hundreds[Math.floor(chunk / 100)].toLowerCase();
        return (ones + tens + hundreds).replace(/ii/g, "i").replace(/aa/g, "a");
    }

    getFullNameFromGroupInfo({ suffixIndex, chunks, isUnderThousand }) {
        if (isUnderThousand) return "Under a Thousand";
        if (this.namingStyle === "conway" && suffixIndex > 0) {
            const stem = chunks.slice().reverse().map(chunk => this.getConwayChunkStem(chunk)).join("");
            return stem.charAt(0).toUpperCase() + stem.slice(1) + "on";
        }
        if (suffixIndex < 1000) return this.getTier1Name(suffixIndex + 1);

        let name = "";
        for (let tier = chunks.length - 1; tier > 0; tier--) {
            if (chunks[tier]) {
                name += this.getTierMultiplier(chunks[tier]) + this.tierPrefixes[tier];
            }
        }
        if (chunks[0]) {
            name += this.getTier1Name(chunks[0] + 1).toLowerCase();
        } else {
            // Terminal milli -> millillion, micro -> micrillion, nano -> nanillion.
            name = name.slice(0, -1) + "illion";
        }
        return name.charAt(0).toUpperCase() + name.slice(1);
    }

    getFullNameFromExponent(exponent) {
        return this.getFullNameFromGroupInfo(this.getGroupInfoFromExponent(exponent));
    }

    buildReadableText(mantissa, exponent) {
        if (!Number.isSafeInteger(exponent)) return `${mantissa}e${exponent}`;
        return this.readableText(this.getNormalizedFormatterState(mantissa, exponent));
    }

    readableText(formatterState) {
        if (formatterState.groupInfo.isUnderThousand) {
            return `${formatterState.displayMantissa} (under a thousand)`;
        }

        const name = this.getFullNameFromGroupInfo(formatterState.groupInfo);
        return `${formatterState.displayMantissa} ${name}`;
    }

    getSmallSuffixChunk(index) {
        const hundreds = Math.floor(index / 100);
        const tens = Math.floor((index % 100) / 10);
        const ones = index % 10;

        return `${this.firstOnes[ones]}${this.secondOnes[tens]}${this.thirdOnes[hundreds]}`;
    }

    getAbbreviationFromGroupInfo({ suffixIndex, chunks, isUnderThousand }) {
        if (isUnderThousand) return "";
        if (suffixIndex < 3) return this.shortSuffixes[suffixIndex];
        if (suffixIndex < 1000) return this.getSmallSuffixChunk(suffixIndex);

        let suffix = "";
        for (let tier = chunks.length - 1; tier > 0; tier--) {
            const chunk = chunks[tier];
            if (chunk === 0) continue;
            if (chunk > 1) suffix += this.getSmallSuffixChunk(chunk);
            suffix += this.tier2[tier];
        }
        return suffix + this.getSmallSuffixChunk(chunks[0]);
    }

    getLuaStyleAbbreviationSuffix(exponent) {
        return this.getAbbreviationFromGroupInfo(this.getGroupInfoFromExponent(exponent));
    }

    getAbbreviationFromExponent(exponent) {
        return this.getLuaStyleAbbreviationSuffix(exponent);
    }

    buildAbbreviationText(mantissa, exponent) {
        if (!Number.isSafeInteger(exponent)) return `${mantissa}e${exponent}`;
        return this.abbreviationText(this.getNormalizedFormatterState(mantissa, exponent));
    }

    abbreviationText(formatterState) {
        const suffix = this.getAbbreviationFromGroupInfo(formatterState.groupInfo);

        if (!suffix) {
            return `${formatterState.displayMantissa}`;
        }

        return `${formatterState.displayMantissa} ${suffix}`;
    }

    parseNotationInput(rawInput) {
        const input = rawInput.trim();

        if (!input) {
            return { ok: false, error: "Please enter a value." };
        }

        const scientificMatch = input.match(/^([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*[eE]\s*([+-]?\d+)$/);
        if (scientificMatch) {
            const base = this.validateExponentValue(Number(scientificMatch[2]));
            if (!base.ok) return base;
            return this.parseCoefficient(scientificMatch[1], base.exponent);
        }

        const suffixMatch = input.match(/^([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*([a-zA-Z]{1,3})$/);
        if (suffixMatch) {
            const rawMantissa = suffixMatch[1];
            const suffixInput = suffixMatch[2].toLowerCase();

            const suffixInfo = this.getSuffixInfo(suffixInput);
            if (!suffixInfo) {
                return {
                    ok: false,
                    error: "Unsupported suffix. Try K, M, B, T, Qa/Qd, Qt/Qn, Sx, Sp, Oc, No, Dc/De."
                };
            }

            return this.parseCoefficient(rawMantissa, 3 * suffixInfo.group, suffixInfo.label);
        }

        return {
            ok: false,
            error: "Unsupported format. Examples: 1e1920, 388Qn, 1Qa"
        };
    }

    convertInput(rawInput) {
        const parsed = this.parseNotationInput(rawInput);

        if (!parsed.ok) {
            return parsed;
        }

        const state = this.getDisplayState(parsed.coefficient, parsed.exponent);
        return {
            ok: true,
            normalized: parsed.normalized,
            exponent: parsed.exponent,
            fullText: this.readableText(state),
            abbreviation: this.abbreviationText(state)
        };
    }

    // Helper for testing
    test(exponent) {
        let name = this.getFullNameFromExponent(exponent);
        console.log(`10^${exponent} = ONE ${name}`);
    }
}

const formatter = new InfiniteNumberFormatter();

function setupMiniReader() {
    const form = document.getElementById("reader-form");
    const input = document.getElementById("notation-input");
    const output = document.getElementById("reader-output");

    if (!form || !input || !output) {
        return;
    }

    const renderResult = (result) => {
        if (!result.ok) {
            output.textContent = `Error: ${result.error}`;
            return;
        }

        output.textContent = [
            `Input: ${result.normalized}`,
            `Exponent (base 10): ${result.exponent}`,
            `Readable: ${result.fullText}`,
            `Abbreviation: ${result.abbreviation}`
        ].join("\n");
    };

    const style = document.getElementById("naming-style");
    const conway = new InfiniteNumberFormatter("conway");
    function convert() {
        const reader = style.value === "conway" ? conway : formatter;
        renderResult(reader.convertInput(input.value));
    }
    style.addEventListener("change", () => {
        if (input.value.trim()) convert();
    });
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        convert();
    });
}

document.addEventListener("DOMContentLoaded", setupMiniReader);