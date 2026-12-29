---
name: dhaba-change
description: Use when Mir asks for a change or improvement in Dhaba Empire (gameplay, economy, UI, story, save, art, or content), including a small new feature.
---

# Dhaba change

One small job, start to finish. All paths and commands below are from the repository
root. If the request is a fault, use `dhaba-bug` as well.

## Steps

1. Read `AGENTS.md`, `docs/handover.md`, `docs/handoff.md`, `docs/rulebook.md`, and the
   relevant parts of `docs/old-game.md`. Open the old game when the behaviour should
   match it.
2. Say in one plain sentence what you think Mir wants and what "done" looks like. If
   there is a decision only Mir can make, ask one question with your recommendation;
   otherwise do not interrupt. Do not start unrelated work while another fault is open.
3. Find the smallest change that fits the existing structure. Numbers and words belong
   in `src/content`, logic in `src/rules`, pictures in `src/views`, and cards or buttons
   in `src/screens`. Keep drawing out of rules; on screen, read numbers from rules.
4. Add or update a test that measures the new behaviour before calling it done.
5. Run `npm test` and `npm run build`, then `npm run smoke`. If Playwright cannot
   launch on this machine, prefix the browser commands with the `PLAYWRIGHT` and
   `CHROME` paths from `docs/handoff.md` (see `dhaba-playtest`). For anything visual or
   player-facing in the first week, run `node tools/firstweek.mjs` and look at the new
   pictures in `shots/` at phone and 970 wide. For balance changes, use `dhaba-balance`.
6. Play the changed thing yourself in the browser, not just the unit tests. For a
   multi-screen or visual change, follow `dhaba-playtest`.
7. Review your diff for unrelated changes and save compatibility. Do not edit
   `reference/old-game/`.
8. Update `docs/handover.md` and the current-state lines of `docs/handoff.md`. If you
   learned a lasting rule, add a row to `docs/rulebook.md`.
9. Commit the completed job on the current branch as a save point. Do not merge or
   publish.
10. Tell Mir in plain words: what changed, where to see it, what you checked, and one
    thing to play. Show screenshots when the picture changed.

Do not ask Mir to run technical checks. Play the change yourself first.
