import type { Recipe } from "./engine.ts";

// One standard serving each. Grams are raw/uncooked unless the ingredient name says cooked.
// Salt, pepper and dried spices are left to taste and not counted.
// To add recipes: append here, then run `npm test` (checks ingredients, tags and coverage).

export const CUISINES = ["turkish", "italian", "asian", "mexican", "international"] as const;

export const RECIPES: Recipe[] = [
  // ---------- breakfast ----------
  {
    id: "menemen", name: { tr: "Menemen", en: "Menemen (Turkish scrambled eggs)" },
    meals: ["breakfast"], cuisine: "turkish", minutes: 15, delicious: true,
    ingredients: [["egg", 150], ["tomato", 200], ["green_pepper", 60], ["olive_oil", 10], ["wholewheat_bread", 60]],
    steps: {
      tr: ["Biberleri doğrayıp zeytinyağında 3 dk kavurun.", "Rendelenmiş domatesi ekleyip suyunu çekene kadar pişirin.", "Yumurtaları kırıp hafifçe karıştırarak pişirin. Ekmekle servis edin."],
      en: ["Chop the peppers and soften in olive oil for 3 min.", "Add grated tomato and cook until most liquid is gone.", "Crack in the eggs and stir gently until just set. Serve with bread."],
    },
  },
  {
    id: "kahvalti-tabagi", name: { tr: "Kahvaltı tabağı", en: "Turkish breakfast plate" },
    meals: ["breakfast"], cuisine: "turkish", minutes: 12, delicious: true,
    ingredients: [["egg", 100], ["feta", 30], ["tomato", 150], ["cucumber", 150], ["olives", 20], ["wholewheat_bread", 60], ["parsley", 10]],
    steps: {
      tr: ["Yumurtaları 8 dk haşlayın.", "Domates ve salatalığı dilimleyin.", "Peynir, zeytin, maydanoz ve ekmekle tabağa dizin."],
      en: ["Boil the eggs for 8 min.", "Slice the tomato and cucumber.", "Plate with the cheese, olives, parsley and bread."],
    },
  },
  {
    id: "protein-oats", name: { tr: "Proteinli yulaf kasesi", en: "Protein oat bowl" },
    meals: ["breakfast"], cuisine: "international", minutes: 8,
    ingredients: [["oats", 50], ["milk", 150], ["greek_yogurt", 150], ["strawberries", 100], ["walnuts", 10]],
    steps: {
      tr: ["Yulafı sütle 3-4 dk pişirin.", "Biraz soğuyunca süzme yoğurdu karıştırın.", "Çilek ve cevizle süsleyin."],
      en: ["Simmer the oats in the milk for 3-4 min.", "Let cool slightly and stir in the Greek yogurt.", "Top with strawberries and walnuts."],
    },
  },
  {
    id: "egg-white-omelette", name: { tr: "Ispanaklı yumurta akı omleti", en: "Spinach egg-white omelette" },
    meals: ["breakfast"], cuisine: "international", minutes: 10,
    ingredients: [["egg", 50], ["egg_white", 150], ["spinach", 60], ["feta", 20], ["tomato", 100], ["olive_oil", 5], ["wholewheat_bread", 60]],
    steps: {
      tr: ["Ispanağı zeytinyağında 1 dk söndürün.", "Yumurta ve akları çırpıp tavaya dökün, üzerine peyniri serpin.", "Katlayıp domates ve ekmekle servis edin."],
      en: ["Wilt the spinach in olive oil for 1 min.", "Whisk the egg and whites, pour in, and sprinkle over the feta.", "Fold and serve with tomato and bread."],
    },
  },
  {
    id: "pancakes", name: { tr: "Ballı pankek", en: "Pancakes with honey" },
    meals: ["breakfast", "snack"], cuisine: "international", minutes: 20, delicious: true,
    ingredients: [["flour", 70], ["milk", 120], ["egg", 50], ["sugar", 10], ["butter", 15], ["honey", 20]],
    steps: {
      tr: ["Un, süt, yumurta, şeker ve 10 g eritilmiş tereyağını çırpın.", "Yağlanmış tavada kepçe kepçe her iki yüzü pişirin.", "Kalan tereyağı ve balla servis edin."],
      en: ["Whisk the flour, milk, egg, sugar and 10 g melted butter.", "Cook ladlefuls in a buttered pan until golden on both sides.", "Serve with the rest of the butter and the honey."],
    },
  },
  {
    id: "cilbir", name: { tr: "Çılbır", en: "Çılbır (poached eggs on garlic yogurt)" },
    meals: ["breakfast"], cuisine: "turkish", minutes: 15, delicious: true,
    ingredients: [["egg", 100], ["yogurt", 150], ["garlic", 3], ["butter", 10], ["wholewheat_bread", 60]],
    steps: {
      tr: ["Yoğurdu ezilmiş sarımsakla karıştırıp tabağa yayın.", "Yumurtaları kaynayan sirkeli suda 3 dk poşe edin ve yoğurdun üzerine alın.", "Tereyağını pul biberle kızdırıp gezdirin. Ekmekle servis edin."],
      en: ["Mix the yogurt with crushed garlic and spread on a plate.", "Poach the eggs in simmering water with a splash of vinegar for 3 min; place on the yogurt.", "Sizzle the butter with chilli flakes and pour over. Serve with bread."],
    },
  },
  {
    id: "avocado-egg-toast", name: { tr: "Avokadolu yumurtalı ekmek", en: "Avocado toast with egg" },
    meals: ["breakfast"], cuisine: "international", minutes: 10,
    ingredients: [["wholewheat_bread", 90], ["avocado", 40], ["egg", 50], ["egg_white", 100], ["tomato", 100], ["lemon_juice", 5]],
    steps: {
      tr: ["Ekmekleri kızartın.", "Avokadoyu limon suyuyla ezip ekmeklere sürün.", "Yumurta ve akları karıştırarak pişirip domates dilimleriyle üzerine koyun."],
      en: ["Toast the bread.", "Mash the avocado with lemon juice and spread on the toast.", "Scramble the egg with the whites and pile on with sliced tomato."],
    },
  },
  {
    id: "yogurt-banana-bowl", name: { tr: "Muzlu fıstık ezmeli yoğurt kasesi", en: "Banana peanut butter yogurt bowl" },
    meals: ["breakfast", "snack"], cuisine: "international", minutes: 5,
    ingredients: [["greek_yogurt", 200], ["banana", 120], ["peanut_butter", 15], ["oats", 20]],
    steps: {
      tr: ["Yoğurdu kaseye alın.", "Dilimlenmiş muz ve yulafı ekleyin.", "Fıstık ezmesini gezdirin."],
      en: ["Spoon the yogurt into a bowl.", "Add sliced banana and the oats.", "Drizzle over the peanut butter."],
    },
  },
  {
    id: "peynirli-borek", name: { tr: "Peynirli tava böreği", en: "Cheese phyllo pan börek" },
    meals: ["breakfast", "snack"], cuisine: "turkish", minutes: 25, delicious: true,
    ingredients: [["phyllo", 100], ["feta", 60], ["parsley", 10], ["butter", 10], ["egg", 50], ["milk", 50]],
    steps: {
      tr: ["Yumurta ve sütü çırpın; peyniri maydanozla ezin.", "Yufkaları karışımla ıslatıp tereyağlı tavaya katlayarak dizin, araya peynir koyun.", "Kapağı kapalı kısık ateşte her yüzü 6-7 dk kızarana kadar pişirin."],
      en: ["Whisk the egg and milk; mash the feta with the parsley.", "Brush the phyllo with the egg mix and fold into a buttered pan, layering in the cheese.", "Cook covered on low heat, 6-7 min per side, until golden."],
    },
  },
  {
    id: "breakfast-burrito", name: { tr: "Kahvaltı burritosu", en: "Breakfast burrito" },
    meals: ["breakfast", "lunch"], cuisine: "mexican", minutes: 15,
    ingredients: [["tortilla", 60], ["egg", 50], ["egg_white", 100], ["kidney_beans", 80], ["red_pepper", 60], ["avocado", 40], ["tomato", 60]],
    steps: {
      tr: ["Biberi soteleyin, fasulyeleri ekleyip ısıtın.", "Yumurta ve akları çırpıp karıştırarak pişirin.", "Lavaşa yumurta, fasulye, domates ve avokadoyu koyup sarın."],
      en: ["Sauté the pepper, add the beans and warm through.", "Scramble the egg with the whites.", "Fill the tortilla with eggs, beans, tomato and avocado; roll up."],
    },
  },
  {
    id: "smoothie", name: { tr: "Proteinli muzlu smoothie", en: "Banana protein smoothie" },
    meals: ["breakfast", "snack"], cuisine: "international", minutes: 5,
    ingredients: [["milk", 150], ["greek_yogurt", 170], ["banana", 120], ["oats", 20], ["peanut_butter", 10]],
    steps: {
      tr: ["Tüm malzemeleri blendere koyun.", "Pürüzsüz olana kadar 1 dk çekin."],
      en: ["Put everything in a blender.", "Blend for 1 min until smooth."],
    },
  },
  {
    id: "peynirli-tost", name: { tr: "Peynirli tost", en: "Cheese toastie" },
    meals: ["breakfast", "snack"], cuisine: "turkish", minutes: 8, delicious: true,
    ingredients: [["wholewheat_bread", 60], ["mozzarella", 50], ["butter", 5], ["tomato", 50]],
    steps: {
      tr: ["Ekmeklerin arasına peyniri koyun, dışlarına tereyağı sürün.", "Tost makinesinde ya da tavada peynir eriyene kadar pişirin.", "Domatesle servis edin."],
      en: ["Put the cheese between the bread and butter the outsides.", "Toast in a press or pan until the cheese melts.", "Serve with tomato."],
    },
  },

  // ---------- lunch & dinner ----------
  {
    id: "mercimek-corbasi", name: { tr: "Mercimek çorbası ve yoğurt", en: "Red lentil soup with yogurt" },
    meals: ["lunch", "dinner"], cuisine: "turkish", minutes: 35,
    ingredients: [["red_lentils", 70], ["onion", 50], ["carrot", 50], ["olive_oil", 10], ["tomato_paste", 10], ["lemon_juice", 10], ["wholewheat_bread", 60], ["greek_yogurt", 100]],
    steps: {
      tr: ["Soğan ve havucu zeytinyağında 5 dk kavurun, salçayı ekleyin.", "Yıkanmış mercimek ve 600 ml su ekleyip 20 dk pişirin, blenderdan geçirin.", "Limonla servis edin; yanında yoğurt ve ekmek."],
      en: ["Soften the onion and carrot in olive oil for 5 min; stir in the paste.", "Add the rinsed lentils and 600 ml water, simmer 20 min, then blend.", "Serve with lemon, with yogurt and bread on the side."],
    },
  },
  {
    id: "tavuk-sote-bulgur", name: { tr: "Tavuk sote ve bulgur pilavı", en: "Chicken sauté with bulgur pilaf" },
    meals: ["lunch", "dinner"], cuisine: "turkish", minutes: 30,
    ingredients: [["chicken_breast", 180], ["green_pepper", 80], ["tomato", 150], ["onion", 60], ["olive_oil", 10], ["bulgur", 70]],
    steps: {
      tr: ["Bulguru iki katı sıcak suyla 15 dk demleyerek pişirin.", "Kuşbaşı tavuğu zeytinyağında yüksek ateşte mühürleyin.", "Soğan, biber ve domatesi ekleyip 10 dk pişirin. Pilavla servis edin."],
      en: ["Cook the bulgur in twice its volume of hot water, covered, 15 min.", "Sear the diced chicken in olive oil over high heat.", "Add onion, pepper and tomato and cook 10 min. Serve with the bulgur."],
    },
  },
  {
    id: "salmon-potatoes", name: { tr: "Fırın somon, patates ve salata", en: "Baked salmon with potatoes and salad" },
    meals: ["lunch", "dinner"], cuisine: "international", minutes: 35,
    ingredients: [["salmon", 150], ["potato", 200], ["lettuce", 80], ["tomato", 100], ["olive_oil", 5], ["lemon_juice", 10]],
    steps: {
      tr: ["Patatesleri dilimleyip 200°C fırında 15 dk pişirin.", "Somonu ekleyip 12-15 dk daha pişirin.", "Marul ve domatesi zeytinyağı ve limonla salata yapın."],
      en: ["Slice the potatoes and roast at 200°C for 15 min.", "Add the salmon and roast 12-15 min more.", "Toss the lettuce and tomato with olive oil and lemon."],
    },
  },
  {
    id: "firin-levrek", name: { tr: "Sebzeli fırın levrek", en: "Baked sea bass with vegetables" },
    meals: ["lunch", "dinner"], cuisine: "turkish", minutes: 35,
    ingredients: [["sea_bass", 200], ["potato", 150], ["zucchini", 150], ["tomato", 100], ["onion", 50], ["olive_oil", 10], ["lemon_juice", 10], ["wholewheat_bread", 30]],
    steps: {
      tr: ["Sebzeleri doğrayıp zeytinyağıyla fırın kabına yayın, 200°C'de 15 dk pişirin.", "Levreği üzerine yerleştirip 15 dk daha pişirin.", "Limon sıkıp ekmekle servis edin."],
      en: ["Chop the vegetables, toss with olive oil in a tray and roast at 200°C for 15 min.", "Lay the fish on top and roast 15 min more.", "Squeeze over lemon and serve with bread."],
    },
  },
  {
    id: "karniyarik", name: { tr: "Karnıyarık ve pilav", en: "Karnıyarık (stuffed eggplant) with rice" },
    meals: ["lunch", "dinner"], cuisine: "turkish", minutes: 60, delicious: true, deepFried: true,
    ingredients: [["eggplant", 250], ["ground_beef", 100], ["onion", 50], ["tomato", 100], ["green_pepper", 40], ["sunflower_oil", 30], ["rice", 60]],
    steps: {
      tr: ["Patlıcanları alacalı soyup yağda kızartın.", "Kıyma, soğan ve yarım domatesle iç harcı kavurun.", "Patlıcanları yarıp harcı doldurun, üzerine domates ve biber koyup 180°C'de 25 dk pişirin.", "Pirinci 1,5 katı suyla pilav yapın."],
      en: ["Peel the eggplants in stripes and fry in the oil.", "Cook the beef with the onion and half the tomato.", "Slit the eggplants, fill, top with tomato and pepper and bake at 180°C for 25 min.", "Cook the rice in 1.5× its volume of water."],
    },
  },
  {
    id: "etli-nohut", name: { tr: "Etli nohut ve pilav", en: "Chickpea stew with beef and rice" },
    meals: ["lunch", "dinner"], cuisine: "turkish", minutes: 35, delicious: true,
    ingredients: [["chickpeas", 200], ["ground_beef", 60], ["onion", 50], ["tomato_paste", 15], ["olive_oil", 5], ["rice", 60]],
    steps: {
      tr: ["Soğan ve kıymayı zeytinyağında kavurun, salçayı ekleyin.", "Haşlanmış nohut ve 300 ml su ekleyip 20 dk pişirin.", "Pilavla servis edin."],
      en: ["Brown the onion and beef in olive oil; stir in the paste.", "Add the cooked chickpeas and 300 ml water and simmer 20 min.", "Serve with rice."],
    },
  },
  {
    id: "kofte-piyaz", name: { tr: "Izgara köfte ve piyaz", en: "Grilled köfte with bean salad" },
    meals: ["lunch", "dinner"], cuisine: "turkish", minutes: 30,
    ingredients: [["ground_beef", 150], ["onion", 50], ["parsley", 15], ["kidney_beans", 100], ["olive_oil", 5], ["tomato", 100], ["lemon_juice", 10], ["wholewheat_bread", 30]],
    steps: {
      tr: ["Kıymayı rendelenmiş yarım soğan ve maydanozun yarısıyla yoğurup köfte yapın.", "Tavada ya da ızgarada her yüzü 4 dk pişirin.", "Fasulye, kalan soğan, domates, maydanoz, zeytinyağı ve limonla piyaz yapın."],
      en: ["Knead the beef with half the onion (grated) and half the parsley; shape into patties.", "Grill or pan-fry 4 min per side.", "Toss the beans with the rest of the onion, tomato, parsley, olive oil and lemon."],
    },
  },
  {
    id: "tembel-manti", name: { tr: "Tembel mantı", en: "Lazy mantı (pasta with beef and garlic yogurt)" },
    meals: ["lunch", "dinner"], cuisine: "turkish", minutes: 25, delicious: true,
    ingredients: [["pasta", 100], ["ground_beef", 80], ["yogurt", 150], ["garlic", 4], ["butter", 15], ["tomato_paste", 5]],
    steps: {
      tr: ["Makarnayı haşlayın, kıymayı kavurun.", "Yoğurdu sarımsakla karıştırıp makarnanın üzerine dökün, kıymayı ekleyin.", "Tereyağını salça ve pul biberle kızdırıp gezdirin."],
      en: ["Boil the pasta; brown the beef.", "Spoon garlic yogurt over the pasta and top with the beef.", "Sizzle the butter with the paste and chilli flakes and pour over."],
    },
  },
  {
    id: "lavas-lahmacun", name: { tr: "Lavaş lahmacun", en: "Lahmacun-style flatbread" },
    meals: ["lunch", "dinner"], cuisine: "turkish", minutes: 20, delicious: true,
    ingredients: [["tortilla", 120], ["ground_beef", 100], ["onion", 50], ["tomato", 100], ["red_pepper", 50], ["parsley", 15], ["lemon_juice", 10], ["tomato_paste", 15]],
    steps: {
      tr: ["Kıyma, soğan, domates, biber ve salçayı robotta çekin.", "Lavaşlara ince sürüp 220°C fırında 8-10 dk pişirin.", "Maydanoz ve limonla sarın."],
      en: ["Blitz the beef, onion, tomato, pepper and paste in a food processor.", "Spread thinly on the flatbreads and bake at 220°C for 8-10 min.", "Roll up with parsley and lemon."],
    },
  },
  {
    id: "bolognese", name: { tr: "Bolonez soslu spagetti", en: "Spaghetti bolognese" },
    meals: ["lunch", "dinner"], cuisine: "italian", minutes: 40, delicious: true,
    ingredients: [["pasta", 100], ["ground_beef", 120], ["tomato", 200], ["onion", 50], ["carrot", 40], ["garlic", 5], ["olive_oil", 10], ["parmesan", 10]],
    steps: {
      tr: ["Soğan, havuç ve sarımsağı zeytinyağında 5 dk kavurun.", "Kıymayı ekleyip kızartın, domatesi ekleyip 20 dk pişirin.", "Haşlanmış spagettiyle karıştırıp parmesanla servis edin."],
      en: ["Soften the onion, carrot and garlic in olive oil for 5 min.", "Brown the beef, add the tomato and simmer 20 min.", "Toss with cooked spaghetti and finish with parmesan."],
    },
  },
  {
    id: "chicken-alfredo", name: { tr: "Tavuklu alfredo makarna", en: "Chicken alfredo pasta" },
    meals: ["lunch", "dinner"], cuisine: "italian", minutes: 25, delicious: true,
    ingredients: [["pasta", 100], ["chicken_breast", 120], ["cream", 80], ["parmesan", 20], ["butter", 10], ["garlic", 4]],
    steps: {
      tr: ["Tavuğu tereyağında pişirip dilimleyin.", "Sarımsak ve kremayı ekleyip 2 dk kaynatın, parmesanı eritin.", "Haşlanmış makarna ve tavukla karıştırın."],
      en: ["Cook the chicken in the butter and slice.", "Add garlic and cream, simmer 2 min and melt in the parmesan.", "Toss with the cooked pasta and chicken."],
    },
  },
  {
    id: "chicken-tomato-pasta", name: { tr: "Domatesli ıspanaklı tavuk makarna", en: "Chicken pasta with tomato and spinach" },
    meals: ["lunch", "dinner"], cuisine: "italian", minutes: 25,
    ingredients: [["pasta", 80], ["chicken_breast", 150], ["tomato", 200], ["spinach", 60], ["garlic", 5], ["olive_oil", 10], ["parmesan", 10]],
    steps: {
      tr: ["Tavuğu zeytinyağında pişirip kenara alın.", "Sarımsak ve domatesi 8 dk pişirin, ıspanağı ekleyip söndürün.", "Makarna ve tavukla karıştırıp parmesan serpin."],
      en: ["Cook the chicken in olive oil and set aside.", "Cook garlic and tomato 8 min, then wilt in the spinach.", "Toss with the pasta and chicken; top with parmesan."],
    },
  },
  {
    id: "tortilla-pizza", name: { tr: "Lavaş pizza", en: "Tortilla pizza" },
    meals: ["lunch", "snack", "dinner"], cuisine: "italian", minutes: 12, delicious: true,
    ingredients: [["tortilla", 120], ["tomato_paste", 20], ["mozzarella", 80], ["tomato", 80], ["olive_oil", 5]],
    steps: {
      tr: ["Lavaşlara salça sürün.", "Mozzarella ve domates dilimlerini dizin, zeytinyağı gezdirin.", "220°C fırında 8 dk pişirin."],
      en: ["Spread the paste over the tortillas.", "Top with mozzarella and tomato slices, drizzle with olive oil.", "Bake at 220°C for 8 min."],
    },
  },
  {
    id: "chicken-stir-fry", name: { tr: "Sebzeli tavuk wok ve pilav", en: "Chicken stir-fry with rice" },
    meals: ["lunch", "dinner"], cuisine: "asian", minutes: 25,
    ingredients: [["chicken_breast", 180], ["broccoli", 150], ["red_pepper", 80], ["carrot", 50], ["soy_sauce", 20], ["ginger", 5], ["garlic", 5], ["sunflower_oil", 10], ["rice", 70]],
    steps: {
      tr: ["Pirinci haşlayın.", "Tavuğu çok sıcak tavada yağla 4 dk çevirin.", "Sebzeler, zencefil ve sarımsağı ekleyip 4 dk daha çevirin, soya sosunu ekleyin. Pilavla servis edin."],
      en: ["Cook the rice.", "Stir-fry the chicken in the oil over high heat for 4 min.", "Add the vegetables, ginger and garlic, stir-fry 4 min more and add the soy sauce. Serve with rice."],
    },
  },
  {
    id: "shrimp-fried-rice", name: { tr: "Karidesli kızarmış pilav", en: "Shrimp fried rice" },
    meals: ["lunch", "dinner"], cuisine: "asian", minutes: 25, delicious: true,
    ingredients: [["rice", 90], ["shrimp", 120], ["egg", 50], ["green_onion", 30], ["carrot", 50], ["soy_sauce", 20], ["sunflower_oil", 20]],
    steps: {
      tr: ["Pirinci haşlayıp soğutun (bir gün önceki pilav en iyisi).", "Karidesleri yağda 2 dk pişirip kenara alın; yumurtayı karıştırarak pişirin.", "Havuç, pilav ve soya sosunu ekleyip çevirin, karides ve yeşil soğanla bitirin."],
      en: ["Cook the rice and let it cool (day-old rice is best).", "Cook the shrimp in the oil for 2 min, set aside; scramble the egg.", "Add carrot, rice and soy sauce, stir-fry, then finish with the shrimp and green onion."],
    },
  },
  {
    id: "teriyaki-salmon-bowl", name: { tr: "Teriyaki somon kasesi", en: "Teriyaki salmon bowl" },
    meals: ["lunch", "dinner"], cuisine: "asian", minutes: 25,
    ingredients: [["salmon", 150], ["rice", 60], ["broccoli", 200], ["red_pepper", 80], ["carrot", 50], ["soy_sauce", 15], ["honey", 8], ["ginger", 5], ["green_onion", 15]],
    steps: {
      tr: ["Pirinci haşlayın; brokoli, biber ve havucu buharda 4 dk pişirin.", "Somonu tavada her yüzü 3-4 dk pişirin.", "Soya sosu, bal ve zencefili tavaya ekleyip sırlayın. Kaseye dizip yeşil soğan serpin."],
      en: ["Cook the rice; steam the broccoli, pepper and carrot for 4 min.", "Pan-fry the salmon 3-4 min per side.", "Add soy sauce, honey and ginger to glaze. Assemble in a bowl and scatter over green onion."],
    },
  },
  {
    id: "peanut-noodles", name: { tr: "Fıstık soslu tavuklu noodle", en: "Peanut chicken noodles" },
    meals: ["lunch", "dinner"], cuisine: "asian", minutes: 20, delicious: true,
    ingredients: [["pasta", 100], ["peanut_butter", 30], ["soy_sauce", 15], ["honey", 10], ["chicken_thigh", 120], ["green_onion", 20], ["carrot", 50]],
    steps: {
      tr: ["Makarnayı haşlayın.", "Tavuğu dilimleyip tavada pişirin.", "Fıstık ezmesi, soya sosu, bal ve biraz makarna suyuyla sos yapın; hepsini havuç ve yeşil soğanla karıştırın."],
      en: ["Boil the noodles.", "Slice and pan-fry the chicken.", "Whisk peanut butter, soy sauce, honey and a splash of pasta water; toss everything with carrot and green onion."],
    },
  },
  {
    id: "burrito-bowl", name: { tr: "Tavuklu burrito kasesi", en: "Chicken burrito bowl" },
    meals: ["lunch", "dinner"], cuisine: "mexican", minutes: 30,
    ingredients: [["chicken_breast", 150], ["rice", 60], ["kidney_beans", 120], ["tomato", 100], ["red_pepper", 60], ["avocado", 80], ["lettuce", 50], ["lemon_juice", 10]],
    steps: {
      tr: ["Pirinci haşlayın.", "Tavuğu kimyon ve pul biberle tavada pişirip dilimleyin.", "Kaseye pilav, fasulye, tavuk, domates, biber, marul ve avokadoyu dizip limon sıkın."],
      en: ["Cook the rice.", "Season the chicken with cumin and chilli, pan-fry and slice.", "Fill a bowl with rice, beans, chicken, tomato, pepper, lettuce and avocado; squeeze over lemon."],
    },
  },
  {
    id: "beef-tacos", name: { tr: "Kıymalı tako", en: "Beef tacos" },
    meals: ["lunch", "dinner"], cuisine: "mexican", minutes: 20, delicious: true,
    ingredients: [["tortilla", 120], ["ground_beef", 130], ["mozzarella", 30], ["tomato", 80], ["lettuce", 40], ["avocado", 50], ["sunflower_oil", 5]],
    steps: {
      tr: ["Kıymayı kimyon ve pul biberle yağda kavurun.", "Lavaşları tavada ısıtın.", "Kıyma, peynir, domates, marul ve avokadoyla doldurun."],
      en: ["Brown the beef in the oil with cumin and chilli.", "Warm the tortillas in a dry pan.", "Fill with beef, cheese, tomato, lettuce and avocado."],
    },
  },
  {
    id: "tuna-chickpea-salad", name: { tr: "Ton balıklı nohut salatası", en: "Tuna chickpea salad" },
    meals: ["lunch", "dinner", "snack"], cuisine: "international", minutes: 10,
    ingredients: [["tuna", 120], ["chickpeas", 100], ["tomato", 100], ["cucumber", 100], ["onion", 30], ["parsley", 10], ["olive_oil", 10], ["lemon_juice", 15]],
    steps: {
      tr: ["Sebzeleri doğrayın.", "Süzülmüş ton balığı ve nohutla karıştırın.", "Zeytinyağı ve limonla tatlandırın."],
      en: ["Chop the vegetables.", "Mix with the drained tuna and chickpeas.", "Dress with olive oil and lemon."],
    },
  },
  {
    id: "chicken-caesar", name: { tr: "Tavuklu sezar salata", en: "Chicken Caesar salad" },
    meals: ["lunch", "dinner"], cuisine: "international", minutes: 20,
    ingredients: [["chicken_breast", 150], ["lettuce", 150], ["parmesan", 15], ["wholewheat_bread", 30], ["olive_oil", 10], ["lemon_juice", 10], ["greek_yogurt", 40], ["garlic", 3]],
    steps: {
      tr: ["Tavuğu ızgarada pişirip dilimleyin, ekmeği küp doğrayıp kızartın.", "Yoğurt, sarımsak, limon, zeytinyağı ve yarım parmesanla sos yapın.", "Marul, tavuk ve krutonları sosla karıştırıp kalan parmesanı serpin."],
      en: ["Grill and slice the chicken; cube and toast the bread.", "Whisk the yogurt, garlic, lemon, olive oil and half the parmesan.", "Toss the lettuce, chicken and croutons with the dressing; top with the rest of the parmesan."],
    },
  },
  {
    id: "firin-tavuk-patates", name: { tr: "Fırında tavuk but ve patates", en: "Oven-baked chicken thighs and potatoes" },
    meals: ["lunch", "dinner"], cuisine: "turkish", minutes: 50, delicious: true,
    ingredients: [["chicken_thigh", 200], ["potato", 250], ["olive_oil", 15], ["tomato_paste", 10], ["onion", 50], ["green_pepper", 50]],
    steps: {
      tr: ["Salça, zeytinyağı ve baharatla sos yapın.", "Tavuk, patates, soğan ve biberi sosla harmanlayıp tepsiye yayın.", "200°C fırında 40 dk pişirin."],
      en: ["Mix the paste, olive oil and spices.", "Toss the chicken, potatoes, onion and pepper in it and spread on a tray.", "Roast at 200°C for 40 min."],
    },
  },
  {
    id: "tavuk-durum", name: { tr: "Tavuk dürüm", en: "Chicken wrap (tavuk dürüm)" },
    meals: ["lunch", "dinner"], cuisine: "turkish", minutes: 20, delicious: true,
    ingredients: [["tortilla", 60], ["chicken_thigh", 150], ["yogurt", 50], ["tomato", 60], ["lettuce", 30], ["onion", 20], ["sunflower_oil", 10]],
    steps: {
      tr: ["Tavuğu yoğurt ve baharatla 10 dk marine edin.", "Yağda yüksek ateşte pişirip ince dilimleyin.", "Lavaşa tavuk, domates, marul ve soğanı koyup sarın."],
      en: ["Marinate the chicken in the yogurt and spices for 10 min.", "Cook in the oil over high heat and slice thinly.", "Wrap in the tortilla with tomato, lettuce and onion."],
    },
  },

  // ---------- snacks ----------
  {
    id: "yogurt-honey-walnut", name: { tr: "Ballı cevizli süzme yoğurt", en: "Greek yogurt with honey and walnuts" },
    meals: ["snack", "breakfast"], cuisine: "turkish", minutes: 3,
    ingredients: [["greek_yogurt", 200], ["walnuts", 15], ["honey", 10]],
    steps: { tr: ["Yoğurdu kaseye alın, ceviz ve balı ekleyin."], en: ["Top the yogurt with the walnuts and honey."] },
  },
  {
    id: "strawberry-yogurt", name: { tr: "Çilekli yulaflı yoğurt", en: "Strawberry yogurt with oats" },
    meals: ["snack", "breakfast"], cuisine: "international", minutes: 3,
    ingredients: [["greek_yogurt", 150], ["strawberries", 150], ["oats", 20], ["walnuts", 8]],
    steps: { tr: ["Yoğurdu kaseye alın.", "Doğranmış çilek, yulaf ve cevizi ekleyin."], en: ["Spoon the yogurt into a bowl.", "Add the chopped strawberries, oats and walnuts."] },
  },
  {
    id: "eggs-veg-snack", name: { tr: "Haşlanmış yumurta ve sebze", en: "Boiled eggs with vegetables" },
    meals: ["snack", "breakfast"], cuisine: "international", minutes: 10,
    ingredients: [["egg", 100], ["cucumber", 100], ["tomato", 100], ["wholewheat_bread", 60]],
    steps: { tr: ["Yumurtaları 8 dk haşlayın.", "Salatalık, domates ve ekmekle servis edin."], en: ["Boil the eggs for 8 min.", "Serve with cucumber, tomato and bread."] },
  },
  {
    id: "chocolate-strawberries", name: { tr: "Bitter çikolatalı çilek", en: "Strawberries with dark chocolate" },
    meals: ["snack"], cuisine: "international", minutes: 10, delicious: true,
    ingredients: [["dark_chocolate", 25], ["strawberries", 150]],
    steps: { tr: ["Çikolatayı benmari usulü eritin.", "Çilekleri batırıp 5 dk buzdolabında bekletin."], en: ["Melt the chocolate over a pan of simmering water.", "Dip the strawberries and chill for 5 min."] },
  },
  {
    id: "cottage-toast", name: { tr: "Lor peynirli domatesli ekmek", en: "Cottage cheese and tomato toast" },
    meals: ["snack", "breakfast"], cuisine: "turkish", minutes: 5,
    ingredients: [["cottage", 150], ["wholewheat_bread", 60], ["tomato", 100], ["olive_oil", 5], ["parsley", 5]],
    steps: { tr: ["Ekmeği kızartın.", "Lor peyniri, domates ve maydanozu üzerine koyup zeytinyağı gezdirin."], en: ["Toast the bread.", "Top with the cottage cheese, tomato and parsley; drizzle with olive oil."] },
  },
  {
    id: "kisir", name: { tr: "Kısır", en: "Kısır (bulgur salad)" },
    meals: ["snack", "lunch"], cuisine: "turkish", minutes: 20, delicious: true,
    ingredients: [["bulgur", 60], ["tomato_paste", 15], ["parsley", 20], ["green_onion", 20], ["tomato", 80], ["cucumber", 60], ["olive_oil", 10], ["lemon_juice", 15]],
    steps: {
      tr: ["Bulguru salça ve 100 ml sıcak suyla 15 dk demlendirin.", "İnce doğranmış sebze ve yeşillikleri ekleyin.", "Zeytinyağı, limon ve pul biberle karıştırın."],
      en: ["Soak the bulgur with the paste in 100 ml hot water for 15 min.", "Add the finely chopped vegetables and herbs.", "Mix with olive oil, lemon and chilli flakes."],
    },
  },
];
