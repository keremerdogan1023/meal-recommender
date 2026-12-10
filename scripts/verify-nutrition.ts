// Compares src/lib/nutrition.ts with USDA FoodData Central (SR Legacy). Needs network access to api.nal.usda.gov.
// Usage: FDC_API_KEY=... npm run verify-nutrition   (DEMO_KEY works for a one-off run)
import { NUTRITION } from "../src/lib/nutrition.ts";

const key = process.env.FDC_API_KEY ?? "DEMO_KEY";
// FDC nutrient numbers: energy kcal, protein, carbs, fat, fibre, sugars, saturated fat
const NUMS = ["208", "203", "205", "204", "291", "269", "606"];
let bad = 0;
for (const [id, ing] of Object.entries(NUTRITION)) {
  const url = `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${key}&dataType=SR%20Legacy&pageSize=5&query=${encodeURIComponent(ing.usda)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} from FDC`);
  const foods = (await res.json()).foods as { description: string; foodNutrients: { nutrientNumber: string; value: number }[] }[];
  const food = foods.find((f) => f.description.toLowerCase() === ing.usda.toLowerCase());
  if (!food) { console.log(`?  ${id}: no exact match for "${ing.usda}" (top: ${foods[0]?.description})`); bad++; continue; }
  const got = NUMS.map((n) => food.foodNutrients.find((x) => x.nutrientNumber === n)?.value ?? 0);
  const off = got.map((v, i) => [v, ing.per100[i]]).filter(([v, ours]) => Math.abs(v - ours) > Math.max(0.5, v * 0.05));
  if (off.length) { console.log(`✗  ${id}: ours ${ing.per100.join("/")} vs USDA ${got.join("/")}`); bad++; }
  else console.log(`✓  ${id}`);
}
process.exit(bad ? 1 : 0);
