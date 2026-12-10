# Infinite Number Reader

This repository hosts a static GitHub Pages site built with HTML, CSS, and vanilla JavaScript. Its main page converts scientific notation such as `1e1920` into a readable number name and abbreviation.

- `index.html` contains the reader. Its formatter lives in `templates/js/scripts.js`.
- `game.html` hosts Infinite Coin Clicker. It loads the shared formatter before `templates/js/game.js`, so formatter changes can affect both pages.
- `templates/css/` holds the styles for both pages. Keep the files in `scripts/references/` as reference material.

Preview the site from the repository root with `python -m http.server 8000`. Run `npm test` for formatter fixtures, Node.js edge cases, and Playwright tests of both pages. The README has first-time setup commands. The Python formatter is an optional cross-language reference.

## Naming convention (Roblox & idle games first)

This project is strictly built for **Roblox and idle/incremental games** (EternityNum, Egg, Inc., Cash, Inc. / Money Inc., AdVenture Capitalist, Antimatter Dimensions) — **NOT** academic/textbook Conway–Wechsler! Keep ONE uniform naming system across the reader, clicker game, Python reference, and docs (do not add mode toggles or alternate naming selectors):

- **Tier 1 (`10^3`–`10^3000`, indices `0..999`):** Standard idle-game / English dictionary short-scale names with single leading capitalization (`Sexdecillion` at `1e51`, `Novemdecillion` at `1e60`, `Duovigintillion` at `1e69`, `Tresvigintillion` at `1e72`, `Quattuorquadragintillion` at `1e135`, `Duooctogintillion` at `1e249`, `Octooctogintillion` at `1e267`, `Trenonagintillion` at `1e282`, `Quattuornonagintillion` at `1e285`, `Centillion` at `1e303`, `Trescentillion` at `1e312`, `Trecentillion` at `1e903`). Never use textbook Conway `Sedecillion`/`Novendecillion`, and never `Centretillion`.
- **Tier 2+ (`10^3003` through `10^9007199254740991`):** Use **Roblox EternityNum / Bowers–Munafo** SI-style tier prefixes (`milli`, `micro`, `nano`, `pico`, `femto`) so full names match idle-game abbreviations directly (`Mi` → `Millillion`, `Mc` → `Micrillion`, `Na` → `Nanillion`, `Pi` → `Picillion`, `Fm` → `Femtillion`, `DMi` → `Dumillillion`, `McT` → `Microtrillion`, `McMi` → `Micromillillion`). **Never** replace these with Conway `-nilli-` chaining (`Millinillion`, `Millinillinillion`, etc.).
- **Abbreviations:** Keep **EternityNum**-derived abbreviations (`K`, `M`, `B`, `T`, `Qd`, `Qn`, …, `Mi`, `Mc`, `Na`, `Pi`, `Fm`) and accept both EternityNum (`Qd`, `Qn`, `De`) and Antimatter Dimensions (`Qa`, `Qt`, `Dc`) input suffixes.

## Branches and pull requests

For substantial features, changes that affect both pages, complex formatter fixes, or new test infrastructure, develop on a descriptive topic branch. Run `npm test`, push the branch, and open a pull request into the default branch. Summarize the behavior change and the test results. After opening the PR, switch back to the default branch unless local testing or review needs the topic branch.

Small standalone edits such as typo fixes can go directly on the default branch when asked to ship. Follow explicit user requests for a particular branch or PR workflow.

## Commit attribution

For every commit, append the following exact trailer after a blank line at the end of the commit message. Put any AI co-author trailers immediately below it, one per line, with no blank lines between trailers. If the commit has no AI co-author, still include chuchoagaran.

```text
Co-authored-by: chuchoagaran <halinhp2008@gmail.com>
```
