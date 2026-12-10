# Canonical Naming Rules for Infinite Number Formatter

The reader and game share a short-scale formatter. For a normalized decimal exponent of at least 3, the name index is `floor(exponent / 3) - 1`. The reader accepts integer exponents up to `9,007,199,254,740,991`, JavaScript’s largest safe integer. It checks both the input exponent and the exponent after scaling the coefficient.

Full readable names use one uniform **Conway–Wechsler** system everywhere (no Bowers coinages such as `Centretillion`, `Micrillion`, or `Femtillion`, and no dual-mode toggle). For dictionary decillions, it uses standard English **`Sexdecillion`** (`1e51`) and **`Novemdecillion`** (`1e60`) rather than strict Conway–Wechsler `Sedecillion`/`Novendecillion`. Abbreviations follow the project’s **EternityNum** (`scripts/references/ETERNITYNUM.LUA`) short-suffix and multi-tier token tables, with uppercase `K` and a fix for Lua’s single-unit low-chunk collision.

## Display Categories Under 10^3

- For normalized exponents `< 3`, the reader displays `<value> (under a thousand)` as readable text and `<value>` with an empty suffix as the abbreviation.
- `getFullNameFromExponent(exponent)` returns `Under a Thousand` for `exponent < 3`.

## Canonical Full-Name Algorithm (Conway–Wechsler)

The canonical full-name behavior matches `getFullNameFromExponent(exponent)` exactly.

1. If `exponent < 3`, return `Under a Thousand`.
2. Compute `suffixIndex = floor(exponent / 3) - 1`.
3. If `suffixIndex === 0` (`10^3` through `10^5`), return `Thousand`.
4. Split `suffixIndex >= 1` into base-1000 chunks from most significant to least significant.
5. Convert every chunk `c` (`0 <= c <= 999`) into a lowercase Conway–Wechsler stem ending in `illi`:
   - For `0 <= c <= 9`, use the direct stems:
     - `0` -> `nilli` (placeholder for empty middle or trailing base-1000 groups)
     - `1` -> `milli`
     - `2` -> `billi`
     - `3` -> `trilli`
     - `4` -> `quadrilli`
     - `5` -> `quintilli`
     - `6` -> `sextilli`
     - `7` -> `septilli`
     - `8` -> `octilli`
     - `9` -> `nonilli`
   - For `10 <= c <= 999`, decompose `c` into units `u`, tens `t`, and hundreds `h`, then concatenate `units[u] + liaison + tens[t] + hundreds[h]`, drop the final vowel (`a` or `i`), and append `illi`:
     - `units`: `un`, `duo`, `tre`, `quattuor`, `quin`, `se`, `septe`, `octo`, `nove`
     - `tens` (with preceding-unit flags): `deci` (`N`), `viginti` (`MS`), `triginta` (`NS`), `quadraginta` (`NS`), `quinquaginta` (`NS`), `sexaginta` (`N`), `septuaginta` (`N`), `octoginta` (`MX`), `nonaginta` (none)
     - `hundreds` (with preceding-unit flags): `centi` (`NX`), `ducenti` (`N`), `trecenti` (`NS`), `quadringenti` (`NS`), `quingenti` (`NS`), `sescenti` (`N`), `septingenti` (`N`), `octingenti` (`MX`), `nongenti` (none)
   - Dictionary decillion overrides (for uniform standard English spellings):
     - `16` -> `sexdecilli` (`Sexdecillion`)
     - `19` -> `novemdecilli` (`Novemdecillion`)
   - Liaison rules apply between `units[u]` and the immediately following root (`tens[t]` if `t > 0`, else `hundreds[h]`):
     - `tre` (`u = 3`) adds `s` before `S` or `X` (e.g., `tresvigintillion`, `trescentillion`, `tresoctogintillion`)
     - `se` (`u = 6`) adds `s` before `S` and `x` before `X` (e.g., `sesvigintillion`, `sexcentillion`, `sexoctogintillion`)
     - `septe` (`u = 7`) and `nove` (`u = 9`) add `m` before `M` and `n` before `N` (e.g., `septemvigintillion`, `septendecillion`, `septenonagintillion`)
6. Concatenate all chunk stems from highest to lowest, append `on`, and capitalize the first letter.

Because every `0..999` stem is distinct and contains `illi` only at the end, every short-scale group has a mathematically unique Conway–Wechsler full name.

## Worked Conway–Wechsler Examples

- `10^3` -> `Thousand`
- `10^6` -> `Million`
- `10^33` -> `Decillion`
- `10^51` -> `Sexdecillion`
- `10^60` -> `Novemdecillion`
- `10^72` -> `Tresvigintillion`
- `10^312` -> `Trescentillion`
- `10^903` -> `Trecentillion`
- `10^3003` -> `Millinillion`
- `10^3006` -> `Millimillion`
- `10^6003` -> `Billinillion`
- `10^30003` -> `Decillinillion`
- `10^3000003` -> `Millinillinillion`
- `10^3000012` -> `Millinillitrillion`
- `10^3003003` -> `Millimillinillion`

## Canonical Abbreviation Algorithm

The canonical abbreviation behavior matches `getLuaStyleAbbreviationSuffix(exponent)` exactly and is derived from `scripts/references/ETERNITYNUM.LUA` (`FirstOnes`, `SecondOnes`, `ThirdOnes`, `MultOnes`):

1. If `exponent < 3`, the abbreviation suffix is empty.
2. Compute `suffixIndex = floor(exponent / 3) - 1`.
3. If `suffixIndex` is `0`, `1`, or `2`, use the direct short suffix table:
   - `0 -> K` (uppercase, matching standard notation and Antimatter Dimensions)
   - `1 -> M`
   - `2 -> B`
4. If `suffixIndex` is from `3` through `999`, use `getSmallSuffixChunk(index)` built from:
   - `firstOnes = ["", "U", "D", "T", "Qd", "Qn", "Sx", "Sp", "Oc", "No"]`
   - `secondOnes = ["", "De", "Vt", "Tg", "qg", "Qg", "sg", "Sg", "Og", "Ng"]`
   - `thirdOnes = ["", "Ce", "Du", "Tr", "Qa", "Qi", "Se", "Si", "Ot", "Ni"]`
5. For larger indices, split `suffixIndex` into base-1000 chunks from highest to lowest. For each nonzero upper chunk (`tier > 0`), emit `getSmallSuffixChunk(chunk)` when `chunk > 1` followed by the positional token (`Mi`, `Mc`, `Na`, `Pi`, `Fm`). Append `getSmallSuffixChunk(chunks[0])` for the units chunk.

### Reference Audit: EternityNum vs. Antimatter Dimensions

- **`scripts/references/ETERNITYNUM.LUA`:** Supplies the production abbreviation tables (`Qd`, `Qn`, `De`, `Vt`, ..., `Mi`, `Mc`, `Na`, `Pi`, `Fm`). Our implementation preserves those exact tokens (with uppercase `K`) and fixes a collision bug in Lua’s `EN.toSuffix` where `SuffixPartTwo(1 - 1)` dropped the trailing `U` at `chunks[0] === 1` (causing `1e3003` and `1e3006` to both output `Mi`).
- **`scripts/references/ANTIMATER_DIMENSITON_NOTATION.JS`:** Uses a different abbreviation set (`Qa`, `Qt`, `Dc`, `Vg`, `Tc`, uppercase hyphenated `MI-`, `MC-`, `NA-`, `PC-`, `FM-`). Its reference cleanup regex `.replace(/-[A-Z]{2}-/g, "-")` also has a non-overlapping match bug when consecutive empty tiers appear, outputting `NA-MI` for `1e3000000003` and `FM-NA-MI` for `1e3000000000000003`. The production formatter keeps the collision-free EternityNum abbreviation output, while `parseNotationInput` accepts both EternityNum (`Qd`, `Qn`, `De`) and Antimatter Dimensions (`Qa`, `Qt`, `Dc`) input suffixes.

## Name-to-Abbreviation Parity Rules

Every documented example resolves to one canonical full name and one canonical EternityNum-style abbreviation:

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
| `10^3003` | `Millinillion` | `Mi` |
| `10^3006` | `Millimillion` | `MiU` |
| `10^6003` | `Billinillion` | `DMi` |
| `10^3000003` | `Millinillinillion` | `Mc` |
| `10^3000012` | `Millinillitrillion` | `McT` |
| `10^3003003` | `Millimillinillion` | `McMi` |
| `10^3000000003` | `Millinillinillinillion` | `Na` |
| `10^3000000000003` | `Millinillinillinillinillion` | `Pi` |
| `10^3000000000000003` | `Millinillinillinillinillinillion` | `Fm` |
