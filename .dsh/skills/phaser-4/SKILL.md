---
name: phaser-4
description: Use when working with Phaser APIs, scenes, input, scaling, cameras, tweens, rendering, or anything that looks like a Phaser 3 example in Dhaba Empire.
---

# Phaser 4

Dhaba Empire uses Phaser 4.3.0. Most online guides and AI answers are for Phaser 3
and can be wrong here. All paths below are from the repository root.

Read `AGENTS.md`, `docs/handover.md`, `docs/handoff.md`, and `docs/rulebook.md` before
making a change; this skill only covers the engine reference.

## Read the installed reference first

Before using a Phaser API, read the relevant file in `node_modules/phaser/skills/`:

- `phaser4-core/SKILL.md`
- `scenes/SKILL.md`
- `game-setup-and-config/SKILL.md`
- `v4-new-features/SKILL.md`
- `v3-to-v4-migration/SKILL.md`
- the topic file for the job, such as `input-keyboard-mouse-touch/`, `scale-and-responsive/`,
  `cameras/`, `tweens/`, `audio-and-sound/`, `text-and-bitmaptext/`, or
  `physics-arcade/`.

If a topic has no local file, check the installed source under `node_modules/phaser/src/`
before trusting a web result. Do not copy a Phaser 3 pattern without checking it
against the installed version.

## Fit the game

This is a hand-drawn 2D game with one main Phaser scene; most drawing lives in
`src/views/street.ts` and the painting helpers, not in many engine scenes. Keep drawing
in `src/views` and logic in `src/rules`, follow `AGENTS.md`, and check any visual change
with `dhaba-playtest`.
