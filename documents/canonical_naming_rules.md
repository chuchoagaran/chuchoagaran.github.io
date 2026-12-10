# Canonical Naming Rules for Infinite Number Formatter

The reader and game share a short-scale formatter. For a normalized decimal exponent of at least 3, the name index is `floor(exponent / 3) - 1`. The reader accepts integer exponents up to 9,007,199,254,740,991, JavaScript’s largest safe integer. It checks the input exponent and the exponent after scaling the coefficient.

The original range ended at exponent 2,999,999. The extended range follows the micrillion, nanillion, picillion, and femtillion anchors in the [repository’s Bowers reference](../scripts/references/insanenumber.md). Compound spellings use the project’s existing Latin multipliers and the suffix tokens from its Lua reference. Other naming systems use different spellings. [Independent micrillion reference](https://www.mrob.com/pub/math/largenum-2.html)

## Tier 1 Reference Names

The formatter uses the following direct names for the first ten groups:

- `10^0` -> One
- `10^3` -> Thousand
- `10^6` -> Million
- `10^9` -> Billion
- `10^12` -> Trillion
- `10^15` -> Quadrillion
- `10^18` -> Quintillion
- `10^21` -> Sextillion
- `10^24` -> Septillion
- `10^27` -> Octillion
- `10^30` -> Nonillion

The 103rd -illion (exponent 312) uses `Centretillion` and the 300th (exponent 903) uses `Trecentillion`, following the [reference list](../scripts/references/insanenumber.md). The same distinction carries into compounds: exponents 3312 and 3903 give `Millicentretillion` and `Millitrecentillion`.

For other larger Tier 1 names, the formatter builds a Latin stem from these arrays in `templates/js/scripts.js`:

- `units`: `Un`, `Duo`, `Tre`, `Quattuor`, `Quin`, `Sex`, `Septen`, `Octo`, `Novem`
- `tens`: `Deci`, `Viginti`, `Triginta`, `Quadraginta`, `Quinquaginta`, `Sexaginta`, `Septuaginta`, `Octoginta`, `Nonaginta`
- `hundreds`: `Centi`, `Ducenti`, `Trecenti`, `Quadringenti`, `Quingenti`, `Sescenti`, `Septingenti`, `Octingenti`, `Nongenti`

The runtime concatenates unit, tens, and hundreds stems, normalizes repeated vowels with `.replace(/ii/g, "i").replace(/aa/g, "a").replace(/oo/g, "o").replace(/ao/g, "o")`, removes a trailing vowel if present, and then appends `illion`.

## Canonical Full-Name Algorithm

The canonical full-name behavior matches `getFullNameFromExponent(exponent)` exactly.

1. If `exponent < 3`, the full-name category is `Under a Thousand`.
2. Compute `suffixIndex = floor(exponent / 3) - 1`.
3. If `suffixIndex < 1000`, return `getTier1Name(suffixIndex + 1)`.
4. Split larger indices into base-1000 digits. Read nonzero digits from highest to lowest. Above the units position, each digit contributes its Latin multiplier followed by the positional prefix: milli, micro, nano, pico, or femto. A digit of one uses the prefix alone.
   The project spells the upper multiplier 102 as `duocenti` and 200 as `ducenti`. This keeps their names distinct at every tier.
5. Append the existing Tier 1 name for a nonzero final digit. If the final digit is zero, replace the last vowel of the accumulated prefix with `illion`. Capitalize the first character.

The suffix index `1,001,000` has one micro group and one milli group. It produces `Micromillillion` (`McMi`) at exponent 3,003,003. At the maximum exponent there are six digits including the units position. Naming work therefore requires at most six digit extractions.

## Worked Full-Name Examples

- `10^3 -> Thousand`
- `10^6 -> Million`
- `10^33 -> Decillion`
- `10^3003 -> Millillion`
- `10^6003 -> Dumillillion`

## Canonical Abbreviation Algorithm

The canonical abbreviation behavior matches `getLuaStyleAbbreviationSuffix(exponent)` exactly.

1. If `exponent < 3`, the abbreviation suffix is empty.
2. Compute `suffixIndex = floor(exponent / 3) - 1`.
3. If `suffixIndex < 0`, the abbreviation suffix is empty.
4. If `suffixIndex` is `0`, `1`, or `2`, use the direct short suffix table:
 - `0 -> K`
 - `1 -> M`
 - `2 -> B`
5. If `suffixIndex` is from `3` through `999`, use `getSmallSuffixChunk(index)` built from:
 - `firstOnes = ["", "U", "D", "T", "Qd", "Qn", "Sx", "Sp", "Oc", "No"]`
 - `secondOnes = ["", "De", "Vt", "Tg", "qg", "Qg", "sg", "Sg", "Og", "Ng"]`
 - `thirdOnes = ["", "Ce", "Du", "Tr", "Qa", "Qi", "Se", "Si", "Ot", "Ni"]`
6. For larger indices, use the same nonzero base-1000 digits as the readable name. For each upper digit greater than one, emit its small suffix chunk before the positional token. A digit of one emits only the token. Tokens from low to high are `Mi`, `Mc`, `Na`, `Pi`, and `Fm`. Append the units digit’s small suffix chunk.

## Name-to-Abbreviation Parity Rules

Every documented example must resolve to one full name and one abbreviation. The parity rule is strict: if the full-name example appears in this document, the abbreviation example listed beside it is the only canonical shorthand for the same exponent.

| Exponent | Full name | Abbreviation |
|----------|-----------|--------------|
| `10^3` | `Thousand` | `K` |
| `10^6` | `Million` | `M` |
| `10^33` | `Decillion` | `De` |
| `10^3003` | `Millillion` | `Mi` |
| `10^6003` | `Dumillillion` | `DMi` |

No alternate abbreviations are canonical for these boundary cases.

## Worked Abbreviation Examples

- `10^3 -> K`
- `10^6 -> M`
- `10^33 -> De`
- `10^3003 -> Mi`
- `10^6003 -> DMi`
