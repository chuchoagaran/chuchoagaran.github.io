# Infinite Number Reader

This repository hosts a static GitHub Pages site built with HTML, CSS, and vanilla JavaScript. Its main page converts scientific notation such as `1e1920` into a readable number name and abbreviation.

- `index.html` contains the reader. Its formatter lives in `templates/js/scripts.js`.
- `game.html` hosts Infinite Coin Clicker. It loads the shared formatter before `templates/js/game.js`, so formatter changes can affect both pages.
- `templates/css/` holds the styles for both pages. Keep the files in `scripts/references/` as reference material.

Preview the site from the repository root with `python -m http.server 8000`. Run `npm test` for formatter fixtures, Node.js edge cases, and Playwright tests of both pages. The README has first-time setup commands. The Python formatter is an optional cross-language reference.

## Branches and pull requests

For substantial features, changes that affect both pages, complex formatter fixes, or new test infrastructure, develop on a descriptive topic branch. Run `npm test`, push the branch, and open a pull request into the default branch. Summarize the behavior change and the test results. After opening the PR, switch back to the default branch unless local testing or review needs the topic branch.

Small standalone edits such as typo fixes can go directly on the default branch when asked to ship. Follow explicit user requests for a particular branch or PR workflow.

## Commit attribution

For every commit, append the following exact trailer after a blank line at the end of the commit message. Put any AI co-author trailers immediately below it, one per line, with no blank lines between trailers. If the commit has no AI co-author, still include chuchoagaran.

```text
Co-authored-by: chuchoagaran <halinhp2008@gmail.com>
```
