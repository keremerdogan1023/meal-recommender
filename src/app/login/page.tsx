import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { loginAction } from "../actions";
import { ActionForm } from "../ui";

export default async function LoginPage() {
  if (await currentUser()) redirect("/");
  const lang = await getLang();
  return (
    <ActionForm action={loginAction} lang={lang} className="card stack">
      <h1>{t(lang, "login")}</h1>
      <label>{t(lang, "username")}<input name="username" autoComplete="username" autoCapitalize="none" required /></label>
      <label>{t(lang, "password")}<input name="password" type="password" autoComplete="current-password" required /></label>
      <button className="primary">{t(lang, "login")}</button>
    </ActionForm>
  );
}
