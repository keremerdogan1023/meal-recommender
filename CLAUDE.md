# Ne yesem? — meal recommender

Phone-first Next.js app: answer meal, mood, cuisine and "not today", get one recipe sized to your profile.
Design doc lives in the Claude project files (`design/2026-12-10-meal-recommender-design.md`).

@AGENTS.md

## Layout
- `src/lib/engine.ts` — pure logic: calorie targets, portion scaling, mood rules, avoid matching, recommend(). No I/O.
- `src/lib/nutrition.ts` — per-100 g table (USDA SR Legacy). Every ingredient needs group tags.
- `src/lib/recipes.ts` — the recipe collection (shared, read-only in the app).
- `src/lib/db.ts`, `src/lib/auth.ts` — Postgres (tables auto-created), scrypt passwords, DB sessions.
- `src/app/actions.ts` — all server actions; each checks `requireUser`/`requireAdmin` itself.

## Rules
- Macros are never typed by hand: they come from `nutrition.ts` × grams.
- Protein is only pushed for the "protein" mood. Profile only sizes portions.
- All UI strings go in `src/lib/i18n.ts` in both `tr` and `en`.
- `npm test` must pass (also validates every recipe and meal × mood coverage).

## Adding recipes
Append to `RECIPES` with one-person grams, TR+EN names and steps (same count), a cuisine from `CUISINES`,
and `delicious: true` only for comfort food. Healthy/protein tags are computed, not set. New ingredients go in
`nutrition.ts` with the exact USDA SR Legacy description in `usda`. Run `npm test`.
