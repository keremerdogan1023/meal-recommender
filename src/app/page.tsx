import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getLang } from "@/lib/lang";
import { RECENT_DAYS } from "@/lib/engine";
import Recommender from "./recommender";

export default async function Home() {
  const [user, lang] = await Promise.all([requireUser(), getLang()]);
  if (!user.profile) redirect("/profile");
  const sql = await db();
  const rows = await sql`select distinct recipe_id from eaten
    where user_id = ${user.id} and at > now() - ${RECENT_DAYS + " days"}::interval`;
  return <Recommender lang={lang} profile={user.profile} alwaysAvoid={user.always_avoid} recentIds={rows.map((r) => r.recipe_id)} />;
}
