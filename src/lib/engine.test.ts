import { test } from "node:test";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";
import { NUTRITION } from "./nutrition.ts";
import { RECIPES, CUISINES } from "./recipes.ts";
import {
  dailyKcal, macros, roundGrams, serve, recommend, resolveAvoid, mealProteinTarget, mealKcal,
  type Profile, type Meal, type Mood,
} from "./engine.ts";

const man: Profile = { age: 30, sex: "male", heightCm: 180, weightKg: 80, activity: "moderate", goal: "maintain" };
const woman: Profile = { age: 28, sex: "female", heightCm: 165, weightKg: 60, activity: "light", goal: "lose" };
const MEALS: Meal[] = ["breakfast", "lunch", "snack", "dinner"];
const MOODS: Mood[] = ["protein", "healthy", "delicious"];
const ctx = (profile = man) => ({ profile, alwaysAvoid: [], recentIds: [], skippedIds: [], random: () => 0 });

test("Mifflin-St Jeor", () => {
  // 10*80 + 6.25*180 - 5*30 + 5 = 1780; ×1.55
  assert.equal(dailyKcal(man), 2759);
});

test("macros are per gram from the table", () => {
  const m = macros([["egg", 100], ["olive_oil", 10]]);
  assert.equal(Math.round(m.kcal), 143 + 88);
  assert.ok(Math.abs(m.p - 12.56) < 0.01);
});

test("rounding: whole eggs, 5 g steps, 1 g for small amounts", () => {
  assert.equal(roundGrams("egg", 120), 100);
  assert.equal(roundGrams("egg", 10), 50);
  assert.equal(roundGrams("chicken_breast", 183), 185);
  assert.equal(roundGrams("garlic", 4.4), 4);
});

test("protein-focused meets the protein target within the calorie cap", () => {
  for (const meal of MEALS) for (const r of RECIPES.filter((r) => r.meals.includes(meal))) {
    const s = serve(r, man, meal, "protein");
    if (!s) continue;
    assert.ok(s.macros.p >= mealProteinTarget(man, meal) * 0.95, `${r.id} ${meal}`);
    assert.ok(s.macros.kcal <= mealKcal(man, meal) * 1.2 * 1.05, `${r.id} ${meal}`);
  }
});

test("non-protein moods never push portions past the meal's calorie share", () => {
  for (const r of RECIPES) for (const meal of r.meals) {
    const s = serve(r, man, meal, "delicious") ?? serve(r, man, meal, "healthy");
    if (s) assert.ok(s.macros.kcal < mealKcal(man, meal) * 1.15, `${r.id} ${meal}`);
  }
});

test("delicious with sizing off gives the standard serving", () => {
  const r = RECIPES.find((r) => r.id === "menemen")!;
  assert.deepEqual(serve(r, man, "breakfast", "delicious", false)!.ingredients, r.ingredients);
});

test("avoid entries resolve to ingredients and groups, whole words only", () => {
  assert.deepEqual(resolveAvoid("dairy"), ["dairy"]);
  assert.ok(resolveAvoid("Süt ürünleri").includes("dairy"));
  assert.ok(resolveAvoid("eggs").includes("egg"));
  assert.ok(!resolveAvoid("egg").includes("eggplant"));
  assert.ok(resolveAvoid("soğan").includes("onion"));
  assert.ok(resolveAvoid("SOĞAN").includes("onion"));
  assert.ok(resolveAvoid("seafood").includes("shellfish"));
  assert.deepEqual(resolveAvoid("xyz"), []);
});

test("always-avoid and not-today exclude recipes", () => {
  const all = (alwaysAvoid: string[], notToday: string[]) =>
    RECIPES.filter((r) => {
      const res = recommend([r], { meal: r.meals[0], mood: "delicious", cuisine: null, notToday }, { ...ctx(), alwaysAvoid });
      return res.serving;
    }).map((r) => r.id);
  assert.ok(!all(["dairy"], []).includes("cilbir"));
  assert.ok(!all([], ["egg"]).includes("menemen"));
  assert.ok(all([], []).includes("menemen"));
});

test("recently eaten recipes come last, skipped ones not at all", () => {
  const a = { meal: "breakfast" as Meal, mood: "delicious" as Mood, cuisine: "turkish", notToday: [] };
  const first = recommend(RECIPES, a, ctx()).serving!.recipe.id;
  const second = recommend(RECIPES, a, { ...ctx(), recentIds: [first] }).serving!.recipe.id;
  assert.notEqual(first, second);
  const allTurkishBreakfast = RECIPES.filter((r) => r.cuisine === "turkish" && r.meals.includes("breakfast")).map((r) => r.id);
  assert.equal(recommend(RECIPES, a, { ...ctx(), recentIds: allTurkishBreakfast }).serving?.recipe.cuisine, "turkish");
});

test("no match says which answer to loosen", () => {
  const res = recommend(RECIPES, { meal: "snack", mood: "protein", cuisine: "mexican", notToday: [] }, ctx());
  assert.equal(res.serving, null);
  assert.equal("loosen" in res && res.loosen, "cuisine");
});

// ---------- collection validation (runs on every recipe) ----------

test("every recipe is valid", () => {
  const ids = new Set<string>();
  for (const r of RECIPES) {
    assert.ok(!ids.has(r.id), `duplicate id ${r.id}`); ids.add(r.id);
    assert.ok((CUISINES as readonly string[]).includes(r.cuisine), `${r.id}: cuisine`);
    assert.ok(r.meals.length && r.ingredients.length, `${r.id}: empty`);
    assert.equal(r.steps.tr.length, r.steps.en.length, `${r.id}: TR/EN steps differ`);
    assert.ok(r.name.tr && r.name.en, `${r.id}: name`);
    if (r.photo) assert.ok(existsSync(`public/recipes/${r.id}.jpg`), `${r.id}: photo file missing`);
    for (const [id, g] of r.ingredients) {
      assert.ok(NUTRITION[id], `${r.id}: unknown ingredient ${id}`);
      assert.ok(g > 0, `${r.id}: ${id} grams`);
    }
    assert.ok(MOODS.some((mood) => r.meals.some((meal) => serve(r, man, meal, mood))), `${r.id} fits no mood`);
  }
});

test("every meal × mood has at least 3 options, for different bodies", () => {
  for (const profile of [man, woman]) for (const meal of MEALS) for (const mood of MOODS) {
    const n = RECIPES.filter((r) => r.meals.includes(meal) && serve(r, profile, meal, mood)).length;
    assert.ok(n >= 3, `${profile.sex} ${meal}/${mood}: only ${n}`);
  }
});
