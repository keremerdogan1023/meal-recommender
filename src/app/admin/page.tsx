import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { createUser, resetPassword, setDisabled, deleteUser } from "../actions";
import { ActionForm } from "../ui";

export default async function AdminPage() {
  const [admin, lang] = await Promise.all([requireAdmin(), getLang()]);
  const sql = await db();
  const users = await sql`select id, username, is_admin, disabled from users order by username`;
  return (
    <div className="stack">
      <ActionForm action={createUser} lang={lang} className="card stack">
        <h1>{t(lang, "createUser")}</h1>
        <label>{t(lang, "username")}<input name="username" autoCapitalize="none" required /></label>
        <label>{t(lang, "password")}<input name="password" type="text" autoComplete="off" minLength={8} required /></label>
        <button className="primary">{t(lang, "createUser")}</button>
      </ActionForm>

      <section className="card stack">
        <h2>{t(lang, "users")}</h2>
        {users.map((u) => (
          <details key={u.id}>
            <summary>
              <strong>{u.username}</strong>{u.is_admin && <span className="muted"> · {t(lang, "isAdmin")}</span>}
              {u.disabled && <span className="error"> · {t(lang, "isDisabled")}</span>}
            </summary>
            <div className="stack">
              <ActionForm action={resetPassword} lang={lang} className="row">
                <input type="hidden" name="id" value={u.id} />
                <input name="password" placeholder={t(lang, "newPassword")} autoComplete="off" minLength={8} required />
                <button>{t(lang, "resetPassword")}</button>
              </ActionForm>
              {u.id !== admin.id && <>
                <form action={setDisabled}>
                  <input type="hidden" name="id" value={u.id} />
                  <input type="hidden" name="disabled" value={String(!u.disabled)} />
                  <button>{t(lang, u.disabled ? "enable" : "disable")}</button>
                </form>
                <ActionForm action={deleteUser} lang={lang} className="row">
                  <input type="hidden" name="id" value={u.id} />
                  <input name="confirm" placeholder={t(lang, "confirmDelete")} autoCapitalize="none" required />
                  <button className="danger">{t(lang, "delete")}</button>
                </ActionForm>
              </>}
            </div>
          </details>
        ))}
      </section>
    </div>
  );
}
