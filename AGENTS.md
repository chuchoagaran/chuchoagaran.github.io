# Infinite Number Reader

This repository hosts a static GitHub Pages site built with HTML, CSS, and vanilla JavaScript. Its main page converts scientific notation such as `1e1920` into a readable number name and abbreviation.

- `index.html` contains the reader. Its formatter lives in `templates/js/scripts.js`.
- `game.html` hosts Infinite Coin Clicker. It loads the shared formatter before `templates/js/game.js`, so formatter changes can affect both pages.
- `templates/css/` holds the styles for both pages. Keep the files in `scripts/references/` as reference material.

Preview the site from the repository root with `python -m http.server 8000`. After changing the formatter, run `python scripts/tests/test_formatter_parity.py` with Node.js available to compare the JavaScript and Python results.

## Commit attribution

For every commit, append the following exact trailer after a blank line at the end of the commit message. Put any AI co-author trailers immediately below it, one per line, with no blank lines between trailers. If the commit has no AI co-author, still include chuchoagaran.

```text
Co-authored-by: chuchoagaran <halinhp2008@gmail.com>
```
