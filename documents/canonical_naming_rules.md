# Canonical Naming Rules for Infinite Number Formatter

The reader and game share a short-scale formatter. For a normalized decimal exponent of at least 3, the name index is `floor(exponent / 3) - 1`. The reader accepts integer exponents up to `9,007,199,254,740,991`, JavaScript’s largest safe integer. It checks both the input exponent and the exponent after scaling the coefficient.

Full readable names use ONE uniform **Roblox / incremental-game (Bowers–Munafo + dictionary Latin Tier 1)** system so every full name matches its **EternityNum** abbreviation (`Mi` → `Millillion`, `Mc` → `Micrillion`, `Na` → `Nanillion`, `Pi` → `Picillion`, `Fm` → `Femtillion`). Abbreviations follow `scripts/references/ETERNITYNUM.LUA` (`FirstOnes`, `SecondOnes`, `ThirdOnes`, `MultOnes`), with uppercase `K` and a fix for Lua’s single-unit low-chunk collision.

## Display Categories Under 10^3

- For normalized exponents `< 3`, the reader displays `<value> (under a thousand)` as readable text and `<value>` with an empty suffix as the abbreviation.
- `getFullNameFromExponent(exponent)` returns `Under a Thousand` for `exponent < 3`.

## Canonical Full-Name Algorithm

The canonical full-name behavior matches `getFullNameFromExponent(exponent)` exactly.

1. If `exponent < 3`, return `Under a Thousand`.
2. Compute `suffixIndex = floor(exponent / 3) - 1`.
3. **Tier 1 (`0 <= suffixIndex <= 999`, `10^3`–`10^3000`):**
   - For `0..9`, use standard short-scale names: `Thousand`, `Million`, `Billion`, `Trillion`, `Quadrillion`, `Quintillion`, `Sextillion`, `Septillion`, `Octillion`, `Nonillion`.
   - For `10..999`, build the lowercase Latin root (`getTier1Root(n)`), strip a trailing `a` or `i`, append `illion`, and capitalize the first letter:
     - Idle-game spelling (Cookie Clicker, AdVenture Capitalist, Egg Inc, Roblox tables): one fixed prefix per unit, no Conway–Wechsler liaisons. `root = units[u] + tens[t] + hundreds[h]`.
     - `units`: `un`, `duo`, `tre`, `quattuor`, `quin`, `sex`, `septen`, `octo`, `novem`
     - `tens`: `deci`, `viginti`, `triginta`, `quadraginta`, `quinquaginta`, `sexaginta`, `septuaginta`, `octoginta`, `nonaginta`
     - `hundreds`: `centi`, `ducenti`, `trecenti`, `quadringenti`, `quingenti`, `sescenti`, `septingenti`, `octingenti`, `nongenti`
     - The one irregular form is `tres` (`u = 3`): before `viginti` at every hundred (`Tresvigintillion` 10^72, `Tresviginticentillion` 10^372) and before a bare `centi` (`Trescentillion` 10^312, apart from 10^903 `Trecentillion`). Everywhere else it is plain `tre` (`Tretrigintillion`).
     - `sexdeci` and `novemdeci` therefore hold at every hundred (`Sexdecillion` 10^51, `Sexdecicentillion` 10^351) and inside Tier 2+ multipliers (`Sexdecicentimillillion` 10^348003).
4. **Tier 2+ (`suffixIndex >= 1000`, `10^3003`–`10^9007199254740991`):**
   - Split `suffixIndex` into base-1000 chunks from highest (`tier = 5`) to lowest (`tier = 0`).
   - For each nonzero upper chunk (`tier > 0`), emit `getTierMultiplier(chunk) + tierPrefixes[tier]`, where `tierPrefixes = ["", "milli", "micro", "nano", "pico", "femto"]` and `getTierMultiplier(chunk)` is:
     - `1` → `""` (prefix alone, e.g. `milli`, `micro`)
     - `2..9` → `du`, `tri`, `quadri`, `quin`, `sex`, `septi`, `octi`, `noni` (`Dumillillion`, `Dumicrillion`, …)
     - `10..999` → `getTier1Root(chunk)` (`Decimillillion`, `Duocentimillillion`, `Ducentimillillion`, `Trescentimillillion`, `Trecentimillillion`, …)
   - If the units chunk `chunks[0]` is nonzero, append `getTier1Name(chunks[0] + 1).toLowerCase()` (`Millimillion`, `Microtrillion`, `Millitrescentillion`, `Millitrecentillion`).
   - If `chunks[0] === 0`, replace the final vowel of the accumulated tier prefix with `illion` (`Millillion`, `Micrillion`, `Micromillillion`, `Nanillion`, `Picillion`, `Femtillion`). Capitalize the first letter.

## Canonical Abbreviation Algorithm

The canonical abbreviation behavior matches `getLuaStyleAbbreviationSuffix(exponent)` exactly and is derived from `scripts/references/ETERNITYNUM.LUA` (`FirstOnes`, `SecondOnes`, `ThirdOnes`, `MultOnes`):

1. If `exponent < 3`, the abbreviation suffix is empty.
2. Compute `suffixIndex = floor(exponent / 3) - 1`.
3. If `suffixIndex` is `0`, `1`, or `2`, use `K`, `M`, `B`.
4. If `suffixIndex` is from `3` through `999`, use `getSmallSuffixChunk(index)` built from:
   - `firstOnes = ["", "U", "D", "T", "Qd", "Qn", "Sx", "Sp", "Oc", "No"]`
   - `secondOnes = ["", "De", "Vt", "Tg", "qg", "Qg", "sg", "Sg", "Og", "Ng"]`
   - `thirdOnes = ["", "Ce", "Du", "Tr", "Qa", "Qi", "Se", "Si", "Ot", "Ni"]`
5. For larger indices, split `suffixIndex` into base-1000 chunks from highest to lowest. For each nonzero upper chunk (`tier > 0`), emit `getSmallSuffixChunk(chunk)` when `chunk > 1` followed by `Mi`, `Mc`, `Na`, `Pi`, or `Fm`. Append `getSmallSuffixChunk(chunks[0])` for the units chunk.

### Reference Audit: EternityNum vs. Antimatter Dimensions

- **`scripts/references/ETERNITYNUM.LUA`:** Supplies the production abbreviation tables (`Qd`, `Qn`, `De`, `Vt`, …, `Mi`, `Mc`, `Na`, `Pi`, `Fm`). Our implementation preserves those tokens (with uppercase `K`) and fixes a collision bug in Lua’s `EN.toSuffix` where `chunks[0] === 1` dropped `U` (`1e3003` and `1e3006` both returned `Mi`).
- **`scripts/references/ANTIMATER_DIMENSITON_NOTATION.JS`:** Uses `Qa`/`Qt`/`Dc`/`Vg`/`Tc` and hyphenated uppercase `MI-`/`MC-`/`NA-`/`PC-`/`FM-`, and its regex cleanup `.replace(/-[A-Z]{2}-/g, "-")` fails on consecutive empty tiers (`NA-MI` for `1e3000000003`, `FM-NA-MI` for `1e3000000000000003`). `parseNotationInput` accepts both EternityNum (`Qd`, `Qn`, `De`) and Antimatter Dimensions (`Qa`, `Qt`, `Dc`) input suffixes.

## Name-to-Abbreviation Parity Rules

| Exponent | Full name | Abbreviation (EternityNum) |
|----------|-----------|----------------------------|
| `10^3` | `Thousand` | `K` |
| `10^6` | `Million` | `M` |
| `10^33` | `Decillion` | `De` |
| `10^51` | `Sexdecillion` | `SxDe` |
| `10^60` | `Novemdecillion` | `NoDe` |
| `10^72` | `Tresvigintillion` | `TVt` |
| `10^312` | `Trescentillion` | `TCe` |
| `10^903` | `Trecentillion` | `Tr` |
| `10^3003` | `Millillion` | `Mi` |
| `10^3006` | `Millimillion` | `MiU` |
| `10^6003` | `Dumillillion` | `DMi` |
| `10^30003` | `Decimillillion` | `DeMi` |
| `10^3000003` | `Micrillion` | `Mc` |
| `10^3000012` | `Microtrillion` | `McT` |
| `10^3003003` | `Micromillillion` | `McMi` |
| `10^3000000003` | `Nanillion` | `Na` |
| `10^3000000000003` | `Picillion` | `Pi` |
| `10^3000000000000003` | `Femtillion` | `Fm` |
