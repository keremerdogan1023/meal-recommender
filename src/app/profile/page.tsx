import { requireUser } from "@/lib/auth";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { dailyKcal } from "@/lib/engine";
import { saveProfile, changePassword } from "../actions";
import { ActionForm } from "../ui";

export default async function ProfilePage() {
  const [user, lang] = await Promise.all([requireUser(), getLang()]);
  const p = user.profile;
  const select = (name: string, options: readonly string[], value?: string) => (
    <label>{t(lang, name as never)}
      <select name={name} defaultValue={value ?? ""} required>
        <option value="" disabled>—</option>
        {options.map((o) => <option key={o} value={o}>{t(lang, o as never)}</option>)}
      </select>
    </label>
  );
  return (
    <div className="stack">
      <ActionForm action={saveProfile} lang={lang} className="card stack">
        <h1>{t(lang, "profile")}</h1>
        {p && <p className="muted">{t(lang, "dailyKcal")}: {dailyKcal(p)} kcal</p>}
        <div className="grid2">
          <label>{t(lang, "age")}<input name="age" type="number" inputMode="numeric" min={14} max={100} defaultValue={p?.age} required /></label>
          {select("sex", ["male", "female"], p?.sex)}
          <label>{t(lang, "height")}<input name="heightCm" type="number" inputMode="numeric" min={120} max={230} defaultValue={p?.heightCm} required /></label>
          <label>{t(lang, "weight")}<input name="weightKg" type="number" inputMode="decimal" step="0.1" min={30} max={300} defaultValue={p?.weightKg} required /></label>
        </div>
        {select("activity", ["sedentary", "light", "moderate", "active", "very"], p?.activity)}
        {select("goal", ["lose", "maintain", "gain"], p?.goal)}
        <label>{t(lang, "alwaysAvoid")}
          <input name="alwaysAvoid" placeholder={t(lang, "alwaysAvoidHint")} defaultValue={user.always_avoid.join(", ")} />
        </label>
        <button className="primary">{t(lang, "save")}</button>
      </ActionForm>

      <ActionForm action={changePassword} lang={lang} className="card stack">
        <h2>{t(lang, "changePassword")}</h2>
        <label>{t(lang, "currentPassword")}<input name="current" type="password" autoComplete="current-password" required /></label>
        <label>{t(lang, "newPassword")}<input name="new" type="password" autoComplete="new-password" minLength={8} required /></label>
        <button>{t(lang, "save")}</button>
      </ActionForm>
    </div>
  );
}
