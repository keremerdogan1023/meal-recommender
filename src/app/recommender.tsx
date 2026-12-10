"use client";

import { useRef, useState, type ReactNode } from "react";
import Image from "next/image";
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

// Stroke icons drawn at 24px; honey for meals, each mood its own accent.
const ICON: Record<Meal | Mood, ReactNode> = {
  breakfast: <path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 6v3M5.2 10.4l2 1.5M18.8 10.4l-2 1.5" />,
  lunch: <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></>,
  snack: <path d="M12 8c-2.2-2-6.5-1.2-6.5 4 0 4.6 3.4 8.6 6.5 6.6 3.1 2 6.5-2 6.5-6.6 0-5.2-4.3-6-6.5-4zM12 8c0-2.2 1.2-3.6 3.4-3.8" />,
  dinner: <path d="M20 14.6A8 8 0 0 1 9.4 4a8 8 0 1 0 10.6 10.6z" />,
  protein: <path d="M6.5 8v8M17.5 8v8M3.5 10.5v3M20.5 10.5v3M6.5 12h11" />,
  healthy: <path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14zM5 19l7-7" />,
  delicious: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
};
const Icon = ({ children, size = 24 }: { children: ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

const chipLabel = (id: string, lang: Lang) => (NUTRITION[id]?.name ?? GROUP_NAMES[id as Group])[lang];

export default function Recommender({ lang, profile, alwaysAvoid, recentIds }: {
  lang: Lang; profile: Profile; alwaysAvoid: string[]; recentIds: string[];
}) {
  const L = (k: Key) => t(lang, k);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<"fwd" | "back">("fwd");
  const go = (n: number) => { setDir(n < step ? "back" : "fwd"); setStep(n); };
  const sheet = useRef<HTMLDialogElement>(null);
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
    go(4);
  }
  const finish = () => run({ ...a, notToday: [...a.notToday, ...typed] }, []);
  const restart = () => { go(0); setResult(null); setSkipped([]); setFreeText(""); setA({ ...a, cuisine: null, notToday: [] }); };

  const choice = (label: string, selected: boolean, onClick: () => void, icon?: ReactNode, sub?: string) => (
    <button key={label} className={selected ? "choice selected" : "choice"} aria-pressed={selected} onClick={onClick}>
      {icon && <span className="icon"><Icon size={26}>{icon}</Icon></span>}
      <span className="text"><span>{label}</span>{sub && <span className="sub">{sub}</span>}</span>
    </button>
  );

  // Back arrow and step dots; each screen enters from the side you're heading to.
  const progress = (n: number) => (
    <div className="progress">
      {n > 1 ? <button className="icon-btn" aria-label={L("back")} onClick={() => go(n - 2)}><Icon><path d="M15 5l-7 7 7 7" /></Icon></button> : <span className="icon-btn" />}
      <span className="dots" role="img" aria-label={L("stepOf").replace("{n}", String(n))}>
        {[1, 2, 3, 4].map((i) => <span key={i} className={i < n ? "on" : i === n ? "on now" : ""} />)}
      </span>
      <span className="icon-btn" />
    </div>
  );
  const screen = `stack question screen ${dir}`;

  if (step === 0) return (
    <section key={0} className={screen}>
      {progress(1)}
      <h1>{L("meal")}</h1>
      <div className="choices meals">
        {MEALS.map((m) => choice(L(m), a.meal === m, () => { setA({ ...a, meal: m }); go(1); }, ICON[m], L(`${m}_d` as Key)))}
      </div>
    </section>
  );
  if (step === 1) return (
    <section key={1} className={screen}>
      {progress(2)}
      <p className="eyebrow">{L(a.meal)}</p>
      <h1>{L("mood")}</h1>
      <div className="moods">
        {MOODS.map((m) => <div key={m} className={`mood-${m}`}>{choice(L(m), a.mood === m, () => { setA({ ...a, mood: m }); go(2); }, ICON[m], L(`${m}_d` as Key))}</div>)}
      </div>
    </section>
  );
  if (step === 2) return (
    <section key={2} className={screen}>
      {progress(3)}
      <p className="eyebrow">{L(a.meal)} · {L(a.mood)}</p>
      <h1>{L("cuisine")}</h1>
      <div className="you">{choice(L("youChoose"), a.cuisine === null, () => { setA({ ...a, cuisine: null }); go(3); })}</div>
      <div className="chips">
        {CUISINES.map((c) => choice(L(c), a.cuisine === c, () => { setA({ ...a, cuisine: c }); go(3); }))}
      </div>
    </section>
  );
  if (step === 3) return (
    <section key={3} className={screen}>
      {progress(4)}
      <p className="eyebrow">{L(a.meal)} · {L(a.mood)} · {L((a.cuisine ?? "youChoose") as Key)}</p>
      <h1>{L("notToday")}</h1>
      <div className="chips avoid">
        {CHIPS.map((c) => {
          const on = a.notToday.includes(c);
          return choice(chipLabel(c, lang), on, () => setA({ ...a, notToday: on ? a.notToday.filter((x) => x !== c) : [...a.notToday, c] }));
        })}
      </div>
      <input value={freeText} onChange={(e) => setFreeText(e.target.value)} placeholder={L("notTodayHint")} aria-label={L("notTodayHint")} />
      {unknownTyped.length > 0 && <p className="error">{L("notRecognised")} {unknownTyped.join(", ")}</p>}
      <button className="primary" onClick={finish}>{L("findMeal")}</button>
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
      <section key="none" className={screen}>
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
  const kcalOf = { p: macros.p * 4, c: macros.c * 4, f: macros.f * 9 };
  const kcalSum = kcalOf.p + kcalOf.c + kcalOf.f || 1;
  return (
    <article key="recipe" className={`stack recipe screen ${dir}`}>
      <div className="deck">
        <div className="peek" aria-hidden="true" />
        <div className="hero swipeable" ref={swipeRef as React.RefObject<HTMLDivElement>} {...swipe}>
          {recipe.photo && (
            <Image className="photo" src={`/recipes/${recipe.id}.jpg`} alt="" width={1200} height={900}
              sizes="(max-width: 600px) 100vw, 560px" preload draggable={false} />
          )}
          <p className="eyebrow">{L(recipe.cuisine as Key)} · {recipe.minutes} {L("minutes")}</p>
          <h1>{recipe.name[lang]}</h1>
          <p className="kcal"><strong>{Math.round(macros.kcal)}</strong> {L("kcal")}</p>
          <span className="bar" aria-hidden="true">
            {(["p", "c", "f"] as const).map((k) => <span key={k} className={k} style={{ width: `${(kcalOf[k] / kcalSum) * 100}%` }} />)}
          </span>
          <dl className="macros">
            {(["p", "c", "f"] as const).map((k) => <div key={k}><dt>{L(k)}</dt><dd>{Math.round(macros[k])} g</dd></div>)}
          </dl>
        </div>
      </div>
      <div className="swipe-row">
        <p className="hint">{L("swipeHint")}</p>
        <button className="soft" onClick={() => run(a, [...skipped, recipe.id])}>{L("anotherOne")}</button>
      </div>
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

      <h2>{L("steps")}</h2>
      <ol>{recipe.steps[lang].map((s, i) => <li key={i}>{s}</li>)}</ol>
      <button className="link" onClick={restart}>{L("startOver")}</button>

      <div className="actions">
        <button className="soft" onClick={() => { setNote(""); sheet.current?.showModal(); }}>
          <Icon size={20}><path d="M5 7h14l-1.5 11a2 2 0 0 1-2 1.7h-7a2 2 0 0 1-2-1.7zM9 7a3 3 0 0 1 6 0" /></Icon>
          {L("missing")} · {missing.length}
        </button>
        <button className={note === L("enjoy") ? "primary done" : "primary"} disabled={saving} aria-busy={saving} onClick={async () => {
          setSaving(true);
          await markEaten(recipe.id).finally(() => setSaving(false));
          navigator.vibrate?.(12);
          setRecent([...recent, recipe.id]);
          setNote(L("enjoy"));
        }}>{note === L("enjoy") ? L("enjoy") : L("cookingThis")}</button>
      </div>

      {/* Bottom sheet: a modal task, so it dims the recipe; Esc, the X or a tap on the dim closes it. */}
      <dialog ref={sheet} className="sheet" aria-label={L("shoppingList")} onClick={(e) => { if (e.target === e.currentTarget) sheet.current?.close(); }}>
        <div className="sheet-head">
          <h2>{L("shoppingList")}</h2>
          <button className="icon-btn" aria-label={L("close")} onClick={() => sheet.current?.close()}><Icon><path d="M6 6l12 12M18 6L6 18" /></Icon></button>
        </div>
        <p className="hint">{recipe.name[lang]}</p>
        {missing.length ? <ul>{missing.map((ing) => <li key={ing[0]}>{fmt(ing)}</li>)}</ul> : <p className="ok">{L("allHome")}</p>}
        {missing.length > 0 && (
          <button className="primary" onClick={async () => {
            await navigator.clipboard.writeText(missing.map(fmt).join("\n"));
            setNote(L("copied"));
          }}>{note === L("copied") ? L("copied") : L("copy")}</button>
        )}
      </dialog>
    </article>
  );
}
