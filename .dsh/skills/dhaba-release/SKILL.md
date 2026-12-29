---
name: dhaba-release
description: Use when Mir explicitly asks to publish, update the live link, or put a build online for Dhaba Empire.
---

# Dhaba release

Publishing is visible to real players. Do this only after Mir explicitly says to publish
the current change; a general "looks good" is not permission. All paths and commands
below are from the repository root.

## Steps

1. Read `AGENTS.md`, `docs/handover.md`, `docs/handoff.md`, and `docs/rulebook.md`.
   Confirm Mir has played this change and said yes. If not, stop and ask.
2. Confirm the work is committed on the current branch, then run `npm test`,
   `npm run build`, `npm run smoke`, and for first-week or visual changes
   `node tools/firstweek.mjs`. If Playwright cannot launch, use the `PLAYWRIGHT` and
   `CHROME` paths in `docs/handoff.md` instead of installing a browser. For a large
   change, run `npm run check` when practical. If any check fails, do not publish.
3. Publish the contents of `dist/` to the `gh-pages` branch as `docs/handoff.md`
   describes, keeping or restoring `.nojekyll`. Do not copy `dist/` into `main`, do not
   merge to `main`, and do not force-push.
4. Verify the live build. Open https://mirtalha1.github.io/Dhaba-Empire/ (or the current
   URL in `docs/handoff.md`), confirm the JavaScript asset name changed, and check the
   page loads without errors at phone size in Playwright.
5. Report the live link, asset name, what was checked, and any save or migration
   warning. If push access or credentials are missing, stop and tell Mir what is needed.
