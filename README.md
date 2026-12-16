# Infinite Number Reader

[![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/chuchoagaran/chuchoagaran.github.io)

Convert very large numbers to readable text and notation.

**Purpose:** Users enter numbers like `1Qa`, `388Qn`, or scientific notation `1e1920`, which are then converted to full text representation and standard notation for readability. References [Googology Wiki](https://googology.fandom.com/wiki/Googology_Wiki) naming conventions.

**Mini Purpose:**
This tool reads numbers so absurdly large they "make no fucking sense." If you've played Roblox or Antimatter Dimensions, you might wonder how something like `1e1849` is read or abbreviated. Quick-check such values here; enter scientific notation or a supported suffix.

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript
- **Deployment:** GitHub Pages
- **Reference implementations:**
  - [Antimatter Dimensions notations](https://github.com/IvarK/AntimatterDimensionsSourceCode) (src/core/notations.js)
  - [Roblox Everything Upgrade Tree](https://www.roblox.com/games/114296488480546/Upgrade-Tree-Tutorial)
  
  - geolology wiki <https://googology.fandom.com/wiki/Googology_Wiki>

## Support
- Enter scientific notation such as `1e1920` or a suffix such as `12K`. The maximum supported exponent is 9007199254740991.
- Full names follow the incremental-game / Roblox / Googology Wiki style: standard English dictionary Tier 1 names (`1e51` → `1 Sexdecillion`, `1e60` → `1 Novemdecillion`, `1e72` → `1 Tresvigintillion`, `1e312` → `1 Trescentillion`) with Bowers/Munafo SI-style higher tiers matching EternityNum (`1e3003` → `1 Millillion` / `1 Mi`, `1e3000003` → `1 Micrillion` / `1 Mc`, `1e3000000003` → `1 Nanillion` / `1 Na`, `1e3000000000003` → `1 Picillion` / `1 Pi`, `1e3000000000000003` → `1 Femtillion` / `1 Fm`). See the [naming rules](documents/canonical_naming_rules.md).
- The reader reports the base-10 exponent before display rounding. For example, `999.9999K` has exponent 5 and rounds to `1 Million`. Zero uses exponent 0 for display.

### Reference games

Tier 1 names use the spelling idle games show: one prefix per unit (`sex`, `septen`, `novem`, `quin`), with `Tres-` only before `viginti` and a bare `centi` ([#8](https://github.com/chuchoagaran/chuchoagaran.github.io/issues/8)). Sources checked:

- [Cookie Clicker](https://orteil.dashnet.org/cookieclicker/): 89 of 90 names match.
- [AdVenture Capitalist](https://store.steampowered.com/app/346900/): 86 of 92 names match.
- [Egg, Inc.](https://www.auxbrain.com/) and Cash, Inc.: every name in the checked screenshots matches, except Cash, Inc.'s `Quinquaquadragintillion`.
- [Universal Paperclips](https://www.decisionproblem.com/paperclips/): `sex`, `septen`, `novem`, `quin`.
- [Antimatter Dimensions](https://ivark.github.io/AntimatterDimensions/): its notation is kept in [`scripts/references/ANTIMATER_DIMENSITON_NOTATION.JS`](scripts/references/ANTIMATER_DIMENSITON_NOTATION.JS); its input suffixes (`Qa`, `Qt`, `Dc`) are accepted.
- Roblox EternityNum: the abbreviation and higher-tier tables in [`scripts/references/ETERNITYNUM.LUA`](scripts/references/ETERNITYNUM.LUA).
- [Fish's illion table](https://kyodaisuu.github.io/illion/): lists this no-liaison spelling for all 999 roots.

## Tests

From the repository root, install the test dependencies and Chromium once:

```sh
npm ci
npx playwright install chromium
```

Run `npm test` to check the formatter fixtures and edge cases in Node.js, then exercise the reader form and game purchase/save flow in Chromium. Playwright starts the local test server automatically. Use `npm run test:formatter` or `npm run test:browser` to run either part independently.

If you change the Python reference, run `python -m unittest discover -s scripts/tests` and `python scripts/tests/test_formatter_parity.py` to verify its examples and compare it against JavaScript.
