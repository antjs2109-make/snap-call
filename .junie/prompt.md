Accessibility review for SNAP CALL — a zero-dependency booth mini-game (index.html, css/style.css, js/).

1) Read index.html, js/ui/views.js, js/main.js and css/style.css. Find ONE real, small accessibility gap that affects a keyboard or screen-reader user in the game flow (attract -> 6 rounds -> score -> initials -> leaderboard).
2) Implement the smallest safe fix for it (roughly 5-30 lines): no new dependencies, no external URLs, no innerHTML/eval, do not rename existing DOM ids or data-* attributes, do not edit README.md, docs/ or tests/, and do not change the number of tests.
3) Verify with: `node --test tests/unit.test.mjs` and `python3 tests/static_checks.py` (both must pass). Do NOT run the Playwright E2E suite.
4) Reply with a short summary: the gap you found, the exact change you made, and the verification results.
