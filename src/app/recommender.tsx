"use client";

import { useState } from "react";
import { RECIPES, CUISINES } from "@/lib/recipes";
import { NUTRITION, GROUP_NAMES, type Group } from "@/lib/nutrition";
import { recommend, resolveAvoid, serve, type Answers, type Lang, type Meal, type Mood, type Profile, type Result } from "@/lib/engine";
import { t, type Key } from "@/lib/i18n";
import { markEaten } from "./actions";
import { useSwipeLeft } from "./swipe";

const MEALS: Meal[] = ["breakfast", "lunch", "snack", "dinner"];
const MOODS: Mood[] = ["protein", "healthy", "delicious"];
const CHIPS = ["onion", "garlic", "mushroom", "egg", "dairy", "gluten", "meat", "fish", "shellfish", "legumes"];

function mealForNow(): Meal {
  const h = new Date().getHours() + new Date().getMinutes() / 60;
  return h < 10.5 ? "breakfast" : h < 15 ? "lunch" : h < 17.5 ? "snack" : "dinner";
}

const chipLabel = (id: string, lang: Lang) => (NUTRITION[id]?.name ?? GROUP_NAMES[id as Group])[lang];

export default function Recommender({ lang, profile, alwaysAvoid, recentIds }: {
  lang: Lang; profile: Profile; alwaysAvoid: string[]; recentIds: string[];
}) {
  const L = (k: Key) => t(lang, k);
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Answers>({ meal: mealForNow(), mood: "healthy", cuisine: null, notToday: [], sized: true });
  const [freeText, setFreeText] = useState("");
  const [skipped, setSkipped] = useState<string[]>([]);
  const [recent, setRecent] = useState(recentIds);
  const [result, setResult] = useState<Result | null>(null);
  const [have, setHave] = useState<Set<string>>(new Set());
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const { ref: swipeRef, ...swipe } = useSwipeLeft(() => {
    if (result?.serving) run(a, [...skipped, result.serving.recipe.id]);
  });

  const typed = freeText.split(",").map((s) => s.trim()).filter(Boolean);
  const unknownTyped = typed.filter((s) => !resolveAvoid(s).length);

  function run(answers: Answers, skippedIds = skipped) {
    setA(answers); setSkipped(skippedIds); setHave(new Set()); setNote("");
    setResult(recommend(RECIPES, answers, { profile, alwaysAvoid, recentIds: recent, skippedIds }));
    setStep(4);
  }
  const finish = () => run({ ...a, notToday: [...a.notToday, ...typed] }, []);
  const restart = () => { setStep(0); setResult(null); setSkipped([]); setFreeText(""); setA({ ...a, cuisine: null, notToday: [] }); };

  const choice = (label: string, selected: boolean, onClick: () => void) => (
    <button key={label} className={selected ? "choice selected" : "choice"} aria-pressed={selected} onClick={onClick}>{label}</button>
  );

  const progress = (n: number) => (
    <p className="progress"><span>{L("stepOf").replace("{n}", String(n))}</span><progress max={4} value={n} aria-hidden="true" /></p>
  );

  if (step === 0) return (
    <section className="stack question">
      {progress(1)}
      <h1>{L("meal")}</h1>
      {MEALS.map((m) => choice(L(m), a.meal === m, () => { setA({ ...a, meal: m }); setStep(1); }))}
    </section>
  );
  if (step === 1) return (
    <section className="stack question">
      {progress(2)}
      <h1>{L("mood")}</h1>
      {MOODS.map((m) => choice(L(m), false, () => { setA({ ...a, mood: m }); setStep(2); }))}
      <button className="link" onClick={() => setStep(0)}>{L("back")}</button>
    </section>
  );
  if (step === 2) return (
    <section className="stack question">
      {progress(3)}
      <h1>{L("cuisine")}</h1>
      {choice(L("youChoose"), false, () => { setA({ ...a, cuisine: null }); setStep(3); })}
      <div className="choices">
        {CUISINES.map((c) => choice(L(c), false, () => { setA({ ...a, cuisine: c }); setStep(3); }))}
      </div>
      <button className="link" onClick={() => setStep(1)}>{L("back")}</button>
    </section>
  );
  if (step === 3) return (
    <section className="stack question">
      {progress(4)}
      <h1>{L("notToday")}</h1>
      <div className="chips">
        {CHIPS.map((c) => {
          const on = a.notToday.includes(c);
          return choice(chipLabel(c, lang), on, () => setA({ ...a, notToday: on ? a.notToday.filter((x) => x !== c) : [...a.notToday, c] }));
        })}
      </div>
      <input value={freeText} onChange={(e) => setFreeText(e.target.value)} placeholder={L("notTodayHint")} aria-label={L("notTodayHint")} />
      {unknownTyped.length > 0 && <p className="error">{L("notRecognised")} {unknownTyped.join(", ")}</p>}
      <button className="primary" onClick={finish}>{L("findMeal")}</button>
      <button className="link" onClick={() => setStep(2)}>{L("back")}</button>
    </section>
  );

  if (!result) return null;
  if (!result.serving) {
    const loosen = "loosen" in result ? result.loosen : null;
    const fix: Record<string, () => void> = {
      cuisine: () => run({ ...a, cuisine: null }),
      notToday: () => run({ ...a, notToday: [] }),
      skipped: () => run(a, []),
      mood: () => run({ ...a, mood: a.mood === "delicious" ? "healthy" : "delicious" }),
    };
    return (
      <section className="stack question">
        <h1>{L("noMatch")}</h1>
        <p>{L(`loosen_${loosen ?? "none"}` as Key)}</p>
        {loosen && <button className="primary" onClick={fix[loosen]}>{L("tryIt")}</button>}
        <button onClick={restart}>{L("startOver")}</button>
      </section>
    );
  }

  const { recipe, ingredients, macros } = result.serving;
  const missing = ingredients.filter(([id]) => !have.has(id));
  const fmt = ([id, g]: [string, number]) => {
    const n = NUTRITION[id], pieces = n.pieceGrams ? g / n.pieceGrams : 0;
    return `${pieces ? `${pieces} × ` : ""}${n.name[lang]} (${g} g)`;
  };
  return (
    <article className="stack recipe swipeable" ref={swipeRef} {...swipe}>
      <h1>{recipe.name[lang]}</h1>
      <p className="meta"><span>{recipe.minutes} {L("minutes")}</span><span>{L(recipe.cuisine as Key)}</span></p>
      <p className="hint">{L("swipeHint")}</p>
      <dl className="macros">
        <div><dt>{L("kcal")}</dt><dd>{Math.round(macros.kcal)}</dd></div>
        <div><dt>{L("p")}</dt><dd>{Math.round(macros.p)} g</dd></div>
        <div><dt>{L("c")}</dt><dd>{Math.round(macros.c)} g</dd></div>
        <div><dt>{L("f")}</dt><dd>{Math.round(macros.f)} g</dd></div>
      </dl>
      {a.mood === "delicious" && (
        <button className="link" onClick={() => {
          const sized = !a.sized;
          setA({ ...a, sized });
          setResult({ serving: serve(recipe, profile, a.meal, a.mood, sized)! });
        }}>{L(a.sized ? "standardServing" : "sizedServing")}</button>
      )}

      <h2>{L("ingredients")}</h2>
      <p className="hint">{L("haveIt")}</p>
      <ul className="ingredients">
        {ingredients.map((ing) => (
          <li key={ing[0]}>
            <label>
              <input type="checkbox" checked={have.has(ing[0])} onChange={() => {
                const next = new Set(have);
                if (next.has(ing[0])) next.delete(ing[0]); else next.add(ing[0]);
                setHave(next);
              }} />
              <span>{fmt(ing)}</span>
            </label>
          </li>
        ))}
      </ul>

      {missing.length > 0 && have.size > 0 && (
        <div className="shopping">
          <h2>{L("shoppingList")}</h2>
          <ul>{missing.map((ing) => <li key={ing[0]}>{fmt(ing)}</li>)}</ul>
          <button onClick={async () => {
            await navigator.clipboard.writeText(missing.map(fmt).join("\n"));
            setNote(L("copied"));
          }}>{L("copy")}</button>
        </div>
      )}

      <h2>{L("steps")}</h2>
      <ol>{recipe.steps[lang].map((s, i) => <li key={i}>{s}</li>)}</ol>

      {note && <p role="status" className="ok">{note}</p>}
      <div className="row actions">
        <button onClick={() => run(a, [...skipped, recipe.id])}>{L("anotherOne")}</button>
        <button className="primary" disabled={saving} aria-busy={saving} onClick={async () => {
          setSaving(true);
          await markEaten(recipe.id).finally(() => setSaving(false));
          setRecent([...recent, recipe.id]);
          setNote(L("enjoy"));
        }}>{L("cookingThis")}</button>
      </div>
      <button className="link" onClick={restart}>{L("startOver")}</button>
    </article>
  );
}
