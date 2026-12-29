---
name: dhaba-balance
description: Use when a change touches crowd, prices, helpers, recipes, goals, wages, unlocks, or pacing in Dhaba Empire, or when Mir asks whether the game is too easy, too hard, or too slow.
---

# Dhaba balance

Numbers must be measured across many mornings, not guessed from one play.
All paths and commands below are from the repository root.

## Steps

1. Read `AGENTS.md`, `docs/handover.md`, `docs/handoff.md`, and `docs/rulebook.md`, then
   run `npm run players` before changing anything and keep the output. It prints two
   14-day players, 60-player morning averages for recipes and prices, ten good mornings,
   and the two recurring characters.
2. Make the change, then run the same commands. Compare like with like: same recipes,
   prices, seeds and lengths.
3. If the change can affect the long game, also run past day 100 before and after:

   ```bash
   node --input-type=module -e "import { week } from './tools/players.ts'; for (const s of [1,2,3]) { const w=week(s,{recipe:[3,4,3],price:55},120); console.log('seed',s,'day',w.days.at(-1).day,'end Rs',w.cash,'stars',w.stars.toFixed(2)); }"
   ```

4. Check the rules that matter: nobody gets stuck at Rs 0, playing beats leaving, goals
   are reachable, the first week has at least one affordable improvement, and a new
   stall is not too busy too soon. Run `npm test`, because many pacing expectations live
   there.
5. Report ranges and the lowest run, not only the average. Say which seeds or markets
   got worse.
6. Do not tune balance beyond what Mir asked for. If the numbers suggest a bigger
   change, show the evidence and ask one question.
