import { NUTRITION, GROUP_NAMES, type Group } from "./nutrition.ts";

export type Meal = "breakfast" | "lunch" | "snack" | "dinner";
export type Mood = "protein" | "healthy" | "delicious";
export type Lang = "tr" | "en";

export type Recipe = {
  id: string;
  name: { tr: string; en: string };
  meals: Meal[];
  cuisine: string;
  minutes: number;
  delicious?: boolean; // hand-tagged comfort food
  deepFried?: boolean;
  photo?: boolean; // public/recipes/<id>.jpg, 1200×900
  ingredients: [id: string, grams: number][];
  steps: { tr: string[]; en: string[] };
};

export type Profile = {
  age: number;
  sex: "male" | "female";
  heightCm: number;
  weightKg: number;
  activity: "sedentary" | "light" | "moderate" | "active" | "very";
  goal: "lose" | "maintain" | "gain";
};

export type Macros = { kcal: number; p: number; c: number; f: number; fib: number; sug: number; sat: number; freeSug: number };

const ACTIVITY = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very: 1.9 };
const GOAL = { lose: 0.8, maintain: 1, gain: 1.1 };
export const MEAL_SHARE: Record<Meal, number> = { breakfast: 0.25, lunch: 0.35, dinner: 0.3, snack: 0.1 };
const PROTEIN_G_PER_KG = 1.8;
const PROTEIN_KCAL_CAP = 1.2; // protein-focused portions may go 20% over the meal's calorie share, never more
const MIN_FACTOR = 0.4, MAX_FACTOR = 2.5;
export const RECENT_DAYS = 7;

/** Mifflin–St Jeor BMR × activity × goal. */
export function dailyKcal(p: Profile) {
  const bmr = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + (p.sex === "male" ? 5 : -161);
  return Math.round(bmr * ACTIVITY[p.activity] * GOAL[p.goal]);
}

export const mealKcal = (p: Profile, meal: Meal) => dailyKcal(p) * MEAL_SHARE[meal];
export const mealProteinTarget = (p: Profile, meal: Meal) => Math.round(PROTEIN_G_PER_KG * p.weightKg * MEAL_SHARE[meal]);

export function macros(ingredients: [string, number][]): Macros {
  const m: Macros = { kcal: 0, p: 0, c: 0, f: 0, fib: 0, sug: 0, sat: 0, freeSug: 0 };
  for (const [id, g] of ingredients) {
    const n = NUTRITION[id];
    if (!n) throw new Error(`Unknown ingredient: ${id}`);
    const [kcal, p, c, f, fib, sug, sat] = n.per100;
    m.kcal += (kcal * g) / 100; m.p += (p * g) / 100; m.c += (c * g) / 100; m.f += (f * g) / 100;
    m.fib += (fib * g) / 100; m.sug += (sug * g) / 100; m.sat += (sat * g) / 100;
    if (n.freeSugar) m.freeSug += (sug * g) / 100;
  }
  return m;
}

/** Whole pieces for countable items (eggs, bread slices), 5 g steps otherwise, 1 g steps under 10 g. */
export function roundGrams(id: string, g: number) {
  const piece = NUTRITION[id]?.pieceGrams;
  if (piece) return Math.max(1, Math.round(g / piece)) * piece;
  if (g < 10) return Math.max(1, Math.round(g));
  return Math.round(g / 5) * 5;
}

export const scaleIngredients = (r: Recipe, factor: number): [string, number][] =>
  r.ingredients.map(([id, g]) => [id, roundGrams(id, g * factor)]);

const clamp = (x: number) => Math.min(MAX_FACTOR, Math.max(MIN_FACTOR, x));

/** "Healthy": protein and fat 20-35% of kcal, saturated fat and added sugar ≤10%, fibre ≥14 g/1000 kcal, not deep-fried. */
export function isHealthy(m: Macros, deepFried = false) {
  const share = (kcalFromNutrient: number) => kcalFromNutrient / m.kcal;
  return (
    !deepFried &&
    share(m.p * 4) >= 0.2 && share(m.p * 4) <= 0.35 &&
    share(m.f * 9) >= 0.2 && share(m.f * 9) <= 0.35 &&
    share(m.sat * 9) <= 0.1 &&
    share(m.freeSug * 4) <= 0.1 && // added sugars only, as in the WHO guideline
    m.fib >= m.kcal * 0.014 // 14 g per 1000 kcal (IOM adequate intake), so it scales with portion size
  );
}

export type Serving = { recipe: Recipe; ingredients: [string, number][]; macros: Macros };

/** Portion for this person, meal and mood, or null if the recipe doesn't fit the mood. sized=false gives the standard serving. */
export function serve(r: Recipe, profile: Profile, meal: Meal, mood: Mood, sized = true): Serving | null {
  const base = macros(r.ingredients);
  const target = mealKcal(profile, meal);
  // Even the smallest sensible portion is far too big for this meal (e.g. a full dinner as a small snack).
  if (sized && base.kcal * MIN_FACTOR > target * 1.15) return null;
  let factor = sized ? clamp(target / base.kcal) : 1;
  if (mood === "protein") {
    const goal = mealProteinTarget(profile, meal);
    if ((base.p * 4) / base.kcal < 0.25) return null;
    factor = clamp(Math.min(Math.max(factor, goal / base.p), (target * PROTEIN_KCAL_CAP) / base.kcal));
    const ingredients = scaleIngredients(r, factor);
    const m = macros(ingredients);
    // 0.95: allow rounding (whole eggs, 5 g steps) to land just under the target
    return m.p >= goal * 0.95 && m.kcal <= target * PROTEIN_KCAL_CAP * 1.05 ? { recipe: r, ingredients, macros: m } : null;
  }
  const ingredients = scaleIngredients(r, factor);
  const m = macros(ingredients);
  if (mood === "healthy" && !isHealthy(m, r.deepFried)) return null;
  if (mood === "delicious" && !r.delicious) return null;
  return { recipe: r, ingredients, macros: m };
}

// ---------- avoid lists ----------

const norm = (s: string) => s.toLocaleLowerCase("tr").normalize("NFC").trim();
const words = (s: string) => norm(s).split(/[^\p{L}]+/u).filter(Boolean);
const SYNONYMS: Record<string, string[]> = {
  "seafood": ["fish", "shellfish"], "deniz ürünü": ["fish", "shellfish"], "deniz ürünleri": ["fish", "shellfish"],
  "lactose": ["dairy"], "laktoz": ["dairy"], "milk products": ["dairy"], "süt ürünü": ["dairy"],
  "chicken": ["poultry"], "beef": ["beef"], "dana": ["beef"], "kıyma": ["ground_beef"], "wheat": ["gluten"], "buğday": ["gluten"],
  "peynir": ["feta", "mozzarella", "parmesan", "cottage"], "cheese": ["feta", "mozzarella", "parmesan", "cottage"],
};

/**
 * Resolve one free-text or chip entry to ingredient ids and groups.
 * Matches ingredient ids, group ids, whole words of TR/EN names, and a few synonyms. Returns [] if nothing matches.
 */
export function resolveAvoid(entry: string): string[] {
  const q = norm(entry);
  if (!q) return [];
  const candidates = [q, q.replace(/(s|es|ler|lar)$/u, "")];
  const hits = new Set<string>();
  for (const c of candidates) {
    for (const s of SYNONYMS[c] ?? []) hits.add(s);
    for (const [g, names] of Object.entries(GROUP_NAMES)) {
      if (g === c || norm(names.tr) === c || norm(names.en) === c) hits.add(g);
    }
    for (const [id, ing] of Object.entries(NUTRITION)) {
      const nameWords = [...words(ing.name.tr), ...words(ing.name.en)];
      if (id === c || norm(ing.name.tr) === c || norm(ing.name.en) === c || nameWords.includes(c)) hits.add(id);
    }
  }
  return [...hits];
}

/** True if any ingredient of the recipe is in the avoid set (ids or groups). */
export function containsAvoided(r: Recipe, avoid: Set<string>) {
  return r.ingredients.some(([id]) => avoid.has(id) || NUTRITION[id].groups.some((g: Group) => avoid.has(g)));
}

// ---------- recommending ----------

export type Answers = { meal: Meal; mood: Mood; cuisine: string | null; notToday: string[]; sized?: boolean };
export type Context = { profile: Profile; alwaysAvoid: string[]; recentIds: string[]; skippedIds: string[]; random?: () => number };
export type Loosen = "cuisine" | "notToday" | "skipped" | "mood";
export type Result = { serving: Serving } | { serving: null; loosen: Loosen | null };

function candidates(recipes: Recipe[], a: Answers, ctx: Context) {
  const avoid = new Set([...ctx.alwaysAvoid, ...a.notToday].flatMap(resolveAvoid));
  return recipes
    .filter((r) => r.meals.includes(a.meal) && (!a.cuisine || r.cuisine === a.cuisine))
    .filter((r) => !containsAvoided(r, avoid) && !ctx.skippedIds.includes(r.id))
    .map((r) => serve(r, ctx.profile, a.meal, a.mood, a.sized ?? true))
    .filter((s): s is Serving => s !== null);
}

/** One recipe for these answers; recently eaten recipes only when nothing else fits. Never empty-handed: says which answer to loosen. */
export function recommend(recipes: Recipe[], a: Answers, ctx: Context): Result {
  const found = candidates(recipes, a, ctx);
  if (found.length) {
    const fresh = found.filter((s) => !ctx.recentIds.includes(s.recipe.id));
    const pool = fresh.length ? fresh : found;
    return { serving: pool[Math.floor((ctx.random ?? Math.random)() * pool.length)] };
  }
  // Always-avoid is never loosened; try relaxing one answer at a time, cheapest first.
  const tries: [Loosen, Answers, Context][] = [
    ["cuisine", { ...a, cuisine: null }, ctx],
    ["notToday", { ...a, notToday: [] }, ctx],
    ["skipped", a, { ...ctx, skippedIds: [] }],
    ["mood", { ...a, mood: a.mood === "delicious" ? "healthy" : "delicious" }, ctx],
  ];
  for (const [what, a2, ctx2] of tries) {
    if (what === "cuisine" && !a.cuisine) continue;
    if (what === "notToday" && !a.notToday.length) continue;
    if (what === "skipped" && !ctx.skippedIds.length) continue;
    if (candidates(recipes, a2, ctx2).length) return { serving: null, loosen: what };
  }
  return { serving: null, loosen: null };
}
