---
name: dhaba-bug
description: Use when Mir reports something broken, confusing, slow, or not matching what was promised in Dhaba Empire, or when a test fails unexpectedly.
---

# Dhaba bug

Measure the fault before changing code. Mir should not have to find the cause.
All paths and commands below are from the repository root.

## Steps

1. Read `AGENTS.md`, `docs/handover.md`, `docs/handoff.md`, the relevant row in
   `docs/rulebook.md`, and reproduce the problem yourself. Use the real page at the
   size Mir uses (phone 320 or 390 wide, or a window about 970 wide). Do not ask Mir
   to click through steps you can run yourself.
2. If it cannot be reproduced, say what you tried and ask for one concrete observation
   (device, width, what was tapped, what should have happened). Do not guess-fix.
3. Write a test that fails for the reported behaviour first; watch it fail for the right
   reason. For visual or timing faults, add or extend a browser measurement in `tools/`,
   not just a unit test. A picture fault gets a deterministic scene in `tools/stage.mjs`
   (or an existing one extended). Looking at a random screenshot is not a check; a check
   that only counts people standing still misses cups being handed over or coming back,
   the water beat and layer order.
   If the fault is about a bought thing, decoration, work, roof, cot, helper or event/festival
   prop, add it to `src/views/review.ts` and the all-items scene in `tools/stage.mjs` rather
   than only a one-off scene, and add a pixel sample if it overlaps a person. A standing
   piece that is sorted at a fixed height instead of its feet line is caught by
   `tests/review.test.ts`; a new fixture name with no owner fails it too.
4. Find the cause before patching. Search for the same mistake elsewhere, as the
   rulebook asks. Never loosen an existing test just to make it pass.
5. Fix the cause, run the new test, then `npm run ready` (which runs `npm run stage`). For a visual, layout or larger
   fault run `npm run check` (ready plus the full walk) and look at the pictures in
   `shots/`. If Playwright cannot launch, use the `PLAYWRIGHT` and `CHROME` paths in
   `docs/handoff.md` instead of installing a browser; the scripts also fall back to a
   cached Chromium.
6. If this is a new class of mistake, add a row to `docs/rulebook.md`. Update
   `docs/handover.md` and the current-state lines of `docs/handoff.md`.
7. Commit the fix on the current branch. Do not merge or publish.
8. Report what was wrong, what changed, how it was measured, and what Mir should try.
   Do not claim it is fixed without fresh evidence.
