// Per 100 g, from USDA FoodData Central (SR Legacy). `usda` is the FDC description used by scripts/verify-nutrition.ts.
// shortcut: values were entered from USDA reference figures without a live lookup (API blocked in the build sandbox); run `npm run verify-nutrition` once api.nal.usda.gov is reachable.

export type Group =
  | "dairy" | "egg" | "gluten" | "nuts" | "peanut" | "sesame" | "soy"
  | "fish" | "shellfish" | "meat" | "poultry" | "beef" | "legumes";

export type Ingredient = {
  name: { tr: string; en: string };
  usda: string;
  groups: Group[];
  // kcal, protein, carbs, fat, fibre, sugar, saturated fat
  per100: [kcal: number, p: number, c: number, f: number, fib: number, sug: number, sat: number];
  pieceGrams?: number; // rounded to whole pieces when scaling
  freeSugar?: true; // its sugar counts toward the "healthy" sugar limit (added sugars, not fruit/veg/milk)
};

export const GROUP_NAMES: Record<Group, { tr: string; en: string }> = {
  dairy: { tr: "Süt ürünleri", en: "Dairy" },
  egg: { tr: "Yumurta", en: "Egg" },
  gluten: { tr: "Gluten", en: "Gluten" },
  nuts: { tr: "Kuruyemiş", en: "Nuts" },
  peanut: { tr: "Yer fıstığı", en: "Peanut" },
  sesame: { tr: "Susam", en: "Sesame" },
  soy: { tr: "Soya", en: "Soy" },
  fish: { tr: "Balık", en: "Fish" },
  shellfish: { tr: "Kabuklu deniz ürünleri", en: "Shellfish" },
  meat: { tr: "Et", en: "Meat" },
  poultry: { tr: "Tavuk", en: "Poultry" },
  beef: { tr: "Dana eti", en: "Beef" },
  legumes: { tr: "Baklagil", en: "Legumes" },
};

export const NUTRITION: Record<string, Ingredient> = {
  egg: { name: { tr: "Yumurta", en: "Egg" }, usda: "Egg, whole, raw, fresh", groups: ["egg"], per100: [143, 12.56, 0.72, 9.51, 0, 0.37, 3.13], pieceGrams: 50 },
  egg_white: { name: { tr: "Yumurta akı", en: "Egg white" }, usda: "Egg, white, raw, fresh", groups: ["egg"], per100: [52, 10.9, 0.73, 0.17, 0, 0.71, 0] },
  chicken_breast: { name: { tr: "Tavuk göğsü", en: "Chicken breast" }, usda: "Chicken, broilers or fryers, breast, meat only, raw", groups: ["meat", "poultry"], per100: [120, 22.5, 0, 2.62, 0, 0, 0.56] },
  chicken_thigh: { name: { tr: "Tavuk but (kemiksiz)", en: "Chicken thigh (boneless)" }, usda: "Chicken, broilers or fryers, dark meat, thigh, meat only, raw", groups: ["meat", "poultry"], per100: [121, 19.66, 0, 4.12, 0, 0, 1.04] },
  ground_beef: { name: { tr: "Dana kıyma", en: "Ground beef" }, usda: "Beef, ground, 85% lean meat / 15% fat, raw", groups: ["meat", "beef"], per100: [215, 18.59, 0, 15, 0, 0, 5.71] },
  salmon: { name: { tr: "Somon", en: "Salmon" }, usda: "Fish, salmon, Atlantic, farmed, raw", groups: ["fish"], per100: [208, 20.42, 0, 13.42, 0, 0, 3.05] },
  tuna: { name: { tr: "Ton balığı (suda, süzülmüş)", en: "Tuna (in water, drained)" }, usda: "Fish, tuna, light, canned in water, drained solids", groups: ["fish"], per100: [116, 25.51, 0, 0.82, 0, 0, 0.23] },
  shrimp: { name: { tr: "Karides", en: "Shrimp" }, usda: "Crustaceans, shrimp, raw", groups: ["shellfish"], per100: [85, 20.1, 0, 0.51, 0, 0, 0.1] },
  sea_bass: { name: { tr: "Levrek", en: "Sea bass" }, usda: "Fish, sea bass, mixed species, raw", groups: ["fish"], per100: [97, 18.43, 0, 2, 0, 0, 0.51] },
  yogurt: { name: { tr: "Yoğurt", en: "Yogurt" }, usda: "Yogurt, plain, whole milk", groups: ["dairy"], per100: [61, 3.47, 4.66, 3.25, 0, 4.66, 2.1] },
  greek_yogurt: { name: { tr: "Süzme yoğurt (yağsız)", en: "Greek yogurt (nonfat)" }, usda: "Yogurt, Greek, plain, nonfat", groups: ["dairy"], per100: [59, 10.19, 3.6, 0.39, 0, 3.24, 0.12] },
  milk: { name: { tr: "Süt", en: "Milk" }, usda: "Milk, whole, 3.25% milkfat, with added vitamin D", groups: ["dairy"], per100: [61, 3.15, 4.8, 3.25, 0, 5.05, 1.86] },
  feta: { name: { tr: "Beyaz peynir", en: "Feta cheese" }, usda: "Cheese, feta", groups: ["dairy"], per100: [264, 14.21, 4.09, 21.28, 0, 4.09, 14.95] },
  mozzarella: { name: { tr: "Mozzarella", en: "Mozzarella" }, usda: "Cheese, mozzarella, whole milk", groups: ["dairy"], per100: [300, 22.17, 2.19, 22.35, 0, 1.03, 13.15] },
  parmesan: { name: { tr: "Parmesan", en: "Parmesan" }, usda: "Cheese, parmesan, hard", groups: ["dairy"], per100: [392, 35.75, 3.22, 25.83, 0, 0.8, 16.41] },
  cottage: { name: { tr: "Lor peyniri", en: "Cottage cheese" }, usda: "Cheese, cottage, lowfat, 2% milkfat", groups: ["dairy"], per100: [81, 10.45, 4.76, 2.27, 0, 4, 1.24] },
  butter: { name: { tr: "Tereyağı", en: "Butter" }, usda: "Butter, salted", groups: ["dairy"], per100: [717, 0.85, 0.06, 81.11, 0, 0.06, 51.37] },
  cream: { name: { tr: "Krema", en: "Heavy cream" }, usda: "Cream, fluid, heavy whipping", groups: ["dairy"], per100: [340, 2.84, 2.74, 36.08, 0, 2.92, 23.03] },
  bulgur: { name: { tr: "Bulgur", en: "Bulgur" }, usda: "Bulgur, dry", groups: ["gluten"], per100: [342, 12.29, 75.87, 1.33, 18.3, 0.41, 0.23] },
  rice: { name: { tr: "Pirinç", en: "Rice" }, usda: "Rice, white, long-grain, regular, raw, enriched", groups: [], per100: [365, 7.13, 79.95, 0.66, 1.3, 0.12, 0.18] },
  pasta: { name: { tr: "Makarna", en: "Pasta" }, usda: "Pasta, dry, enriched", groups: ["gluten"], per100: [371, 13.04, 74.67, 1.51, 3.2, 2.67, 0.28] },
  oats: { name: { tr: "Yulaf ezmesi", en: "Rolled oats" }, usda: "Cereals, oats, regular and quick, not fortified, dry", groups: ["gluten"], per100: [379, 13.15, 67.7, 6.52, 10.1, 0.99, 1.11] },
  wholewheat_bread: { name: { tr: "Tam buğday ekmeği", en: "Whole wheat bread" }, usda: "Bread, whole-wheat, commercially prepared", groups: ["gluten"], per100: [252, 12.45, 42.71, 3.5, 6, 4.41, 0.72], pieceGrams: 30 },
  tortilla: { name: { tr: "Lavaş / tortilla", en: "Flour tortilla" }, usda: "Tortillas, ready-to-bake or -fry, flour, refrigerated", groups: ["gluten"], per100: [304, 8.2, 49.7, 8, 3.5, 2.2, 2], pieceGrams: 60 },
  phyllo: { name: { tr: "Yufka", en: "Phyllo dough" }, usda: "Phyllo dough", groups: ["gluten"], per100: [299, 7.1, 52.69, 6, 1.9, 0.18, 1.48] },
  flour: { name: { tr: "Un", en: "Flour" }, usda: "Wheat flour, white, all-purpose, enriched, bleached", groups: ["gluten"], per100: [364, 10.33, 76.31, 0.98, 2.7, 0.27, 0.16] },
  red_lentils: { name: { tr: "Kırmızı mercimek", en: "Red lentils" }, usda: "Lentils, pink or red, raw", groups: ["legumes"], per100: [358, 23.91, 63.1, 2.17, 10.8, 2.0, 0.38] },
  chickpeas: { name: { tr: "Nohut (haşlanmış)", en: "Chickpeas (cooked)" }, usda: "Chickpeas (garbanzo beans, bengal gram), mature seeds, cooked, boiled, without salt", groups: ["legumes"], per100: [164, 8.86, 27.42, 2.59, 7.6, 4.8, 0.27] },
  kidney_beans: { name: { tr: "Barbunya / kırmızı fasulye (haşlanmış)", en: "Kidney beans (cooked)" }, usda: "Beans, kidney, red, mature seeds, cooked, boiled, without salt", groups: ["legumes"], per100: [127, 8.67, 22.8, 0.5, 6.4, 0.32, 0.07] },
  potato: { name: { tr: "Patates", en: "Potato" }, usda: "Potatoes, flesh and skin, raw", groups: [], per100: [77, 2.05, 17.49, 0.09, 2.1, 0.82, 0.03] },
  onion: { name: { tr: "Soğan", en: "Onion" }, usda: "Onions, raw", groups: [], per100: [40, 1.1, 9.34, 0.1, 1.7, 4.24, 0.04] },
  green_onion: { name: { tr: "Yeşil soğan", en: "Green onion" }, usda: "Onions, spring or scallions (includes tops and bulb), raw", groups: [], per100: [32, 1.83, 7.34, 0.19, 2.6, 2.33, 0.03] },
  garlic: { name: { tr: "Sarımsak", en: "Garlic" }, usda: "Garlic, raw", groups: [], per100: [149, 6.36, 33.06, 0.5, 2.1, 1, 0.09] },
  tomato: { name: { tr: "Domates", en: "Tomato" }, usda: "Tomatoes, red, ripe, raw, year round average", groups: [], per100: [18, 0.88, 3.89, 0.2, 1.2, 2.63, 0.03] },
  tomato_paste: { name: { tr: "Domates salçası", en: "Tomato paste" }, usda: "Tomato products, canned, paste, without salt added", groups: [], per100: [82, 4.32, 18.91, 0.47, 4.1, 12.18, 0.07] },
  cucumber: { name: { tr: "Salatalık", en: "Cucumber" }, usda: "Cucumber, with peel, raw", groups: [], per100: [15, 0.65, 3.63, 0.11, 0.5, 1.67, 0.04] },
  green_pepper: { name: { tr: "Yeşil biber", en: "Green pepper" }, usda: "Peppers, sweet, green, raw", groups: [], per100: [20, 0.86, 4.64, 0.17, 1.7, 2.4, 0.06] },
  red_pepper: { name: { tr: "Kırmızı biber", en: "Red bell pepper" }, usda: "Peppers, sweet, red, raw", groups: [], per100: [31, 0.99, 6.03, 0.3, 2.1, 4.2, 0.03] },
  carrot: { name: { tr: "Havuç", en: "Carrot" }, usda: "Carrots, raw", groups: [], per100: [41, 0.93, 9.58, 0.24, 2.8, 4.74, 0.04] },
  spinach: { name: { tr: "Ispanak", en: "Spinach" }, usda: "Spinach, raw", groups: [], per100: [23, 2.86, 3.63, 0.39, 2.2, 0.42, 0.06] },
  zucchini: { name: { tr: "Kabak", en: "Zucchini" }, usda: "Squash, summer, zucchini, includes skin, raw", groups: [], per100: [17, 1.21, 3.11, 0.32, 1, 2.5, 0.08] },
  eggplant: { name: { tr: "Patlıcan", en: "Eggplant" }, usda: "Eggplant, raw", groups: [], per100: [25, 0.98, 5.88, 0.18, 3, 3.53, 0.03] },
  lettuce: { name: { tr: "Marul", en: "Lettuce" }, usda: "Lettuce, cos or romaine, raw", groups: [], per100: [17, 1.23, 3.29, 0.3, 2.1, 1.19, 0.04] },
  parsley: { name: { tr: "Maydanoz", en: "Parsley" }, usda: "Parsley, fresh", groups: [], per100: [36, 2.97, 6.33, 0.79, 3.3, 0.85, 0.13] },
  broccoli: { name: { tr: "Brokoli", en: "Broccoli" }, usda: "Broccoli, raw", groups: [], per100: [34, 2.82, 6.64, 0.37, 2.6, 1.7, 0.04] },
  mushroom: { name: { tr: "Mantar", en: "Mushrooms" }, usda: "Mushrooms, white, raw", groups: [], per100: [22, 3.09, 3.26, 0.34, 1, 1.98, 0.05] },
  ginger: { name: { tr: "Zencefil", en: "Ginger" }, usda: "Ginger root, raw", groups: [], per100: [80, 1.82, 17.77, 0.75, 2, 1.7, 0.2] },
  avocado: { name: { tr: "Avokado", en: "Avocado" }, usda: "Avocados, raw, all commercial varieties", groups: [], per100: [160, 2, 8.53, 14.66, 6.7, 0.66, 2.13] },
  lemon_juice: { name: { tr: "Limon suyu", en: "Lemon juice" }, usda: "Lemon juice, raw", groups: [], per100: [22, 0.35, 6.9, 0.24, 0.3, 2.52, 0.04] },
  banana: { name: { tr: "Muz", en: "Banana" }, usda: "Bananas, raw", groups: [], per100: [89, 1.09, 22.84, 0.33, 2.6, 12.23, 0.11] },
  apple: { name: { tr: "Elma", en: "Apple" }, usda: "Apples, raw, with skin", groups: [], per100: [52, 0.26, 13.81, 0.17, 2.4, 10.39, 0.03] },
  strawberries: { name: { tr: "Çilek", en: "Strawberries" }, usda: "Strawberries, raw", groups: [], per100: [32, 0.67, 7.68, 0.3, 2, 4.89, 0.02] },
  olive_oil: { name: { tr: "Zeytinyağı", en: "Olive oil" }, usda: "Oil, olive, salad or cooking", groups: [], per100: [884, 0, 0, 100, 0, 0, 13.81] },
  sunflower_oil: { name: { tr: "Ayçiçek yağı", en: "Sunflower oil" }, usda: "Oil, sunflower, linoleic (less than 60%)", groups: [], per100: [884, 0, 0, 100, 0, 0, 10.3] },
  olives: { name: { tr: "Siyah zeytin", en: "Black olives" }, usda: "Olives, ripe, canned (small-extra large)", groups: [], per100: [115, 0.84, 6.26, 10.68, 3.2, 0, 1.42] },
  walnuts: { name: { tr: "Ceviz", en: "Walnuts" }, usda: "Nuts, walnuts, english", groups: ["nuts"], per100: [654, 15.23, 13.71, 65.21, 6.7, 2.61, 6.13] },
  tahini: { name: { tr: "Tahin", en: "Tahini" }, usda: "Seeds, sesame butter, tahini, from roasted and toasted kernels (most common type)", groups: ["sesame"], per100: [595, 17, 21.19, 53.76, 9.3, 0.49, 7.53] },
  peanut_butter: { name: { tr: "Fıstık ezmesi", en: "Peanut butter" }, usda: "Peanut butter, smooth style, without salt", groups: ["peanut"], per100: [588, 25.09, 19.56, 50.39, 6, 9.22, 10.29] },
  honey: { name: { tr: "Bal", en: "Honey" }, usda: "Honey", groups: [], per100: [304, 0.3, 82.4, 0, 0.2, 82.12, 0], freeSugar: true },
  sugar: { name: { tr: "Şeker", en: "Sugar" }, usda: "Sugars, granulated", groups: [], per100: [387, 0, 99.98, 0, 0, 99.8, 0], freeSugar: true },
  dark_chocolate: { name: { tr: "Bitter çikolata", en: "Dark chocolate" }, usda: "Chocolate, dark, 70-85% cacao solids", groups: ["dairy", "soy"], per100: [598, 7.79, 45.9, 42.63, 10.9, 23.99, 24.49], freeSugar: true },
  soy_sauce: { name: { tr: "Soya sosu", en: "Soy sauce" }, usda: "Soy sauce made from soy and wheat (shoyu)", groups: ["soy", "gluten"], per100: [53, 8.14, 4.93, 0.57, 0.8, 0.4, 0.07] },
};
