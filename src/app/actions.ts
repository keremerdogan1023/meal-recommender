"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { login, logout, requireUser, requireAdmin, hashPassword, verifyPassword, checkNewPassword } from "@/lib/auth";
import { resolveAvoid, type Profile } from "@/lib/engine";
import { RECIPES } from "@/lib/recipes";

export type FormState = { error?: string; ok?: string; detail?: string } | undefined;
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

export async function loginAction(_: FormState, f: FormData): Promise<FormState> {
  const error = await login(str(f, "username"), String(f.get("password") ?? ""));
  if (error) return { error };
  redirect("/");
}

export async function logoutAction() {
  await logout();
  redirect("/login");
}

const PROFILE_FIELDS = {
  sex: ["male", "female"], activity: ["sedentary", "light", "moderate", "active", "very"], goal: ["lose", "maintain", "gain"],
} as const;

export async function saveProfile(_: FormState, f: FormData): Promise<FormState> {
  const user = await requireUser();
  const num = (k: string, min: number, max: number) => {
    const n = Number(str(f, k));
    return Number.isFinite(n) && n >= min && n <= max ? n : null;
  };
  const profile = {
    age: num("age", 14, 100), heightCm: num("heightCm", 120, 230), weightKg: num("weightKg", 30, 300),
    sex: str(f, "sex"), activity: str(f, "activity"), goal: str(f, "goal"),
  };
  if (Object.values(profile).includes(null) ||
      (Object.keys(PROFILE_FIELDS) as (keyof typeof PROFILE_FIELDS)[]).some((k) => !(PROFILE_FIELDS[k] as readonly string[]).includes(profile[k]))) {
    return { error: "invalidProfile" };
  }
  // Allergies are safety-relevant: refuse entries we can't match instead of silently ignoring them.
  const avoid = str(f, "alwaysAvoid").split(",").map((s) => s.trim()).filter(Boolean);
  const unknown = avoid.filter((a) => !resolveAvoid(a).length);
  if (unknown.length) return { error: "notRecognised", detail: unknown.join(", ") };
  const sql = await db();
  await sql`update users set profile = ${sql.json(profile as Profile)}, always_avoid = ${avoid} where id = ${user.id}`;
  revalidatePath("/");
  return { ok: "saved" };
}

export async function markEaten(recipeId: string) {
  const user = await requireUser();
  if (!RECIPES.some((r) => r.id === recipeId)) return;
  const sql = await db();
  await sql`insert into eaten (user_id, recipe_id) values (${user.id}, ${recipeId})`;
}

export async function changePassword(_: FormState, f: FormData): Promise<FormState> {
  const user = await requireUser();
  const sql = await db();
  const [{ password_hash }] = await sql`select password_hash from users where id = ${user.id}`;
  if (!(await verifyPassword(String(f.get("current") ?? ""), password_hash))) return { error: "wrongPassword" };
  const pw = String(f.get("new") ?? "");
  const bad = checkNewPassword(pw);
  if (bad) return { error: bad };
  await sql`update users set password_hash = ${await hashPassword(pw)} where id = ${user.id}`;
  return { ok: "passwordChanged" };
}

// ---------- admin ----------

export async function createUser(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const username = str(f, "username").toLowerCase();
  if (!/^[a-z0-9._-]{3,32}$/.test(username)) return { error: "badUsername" };
  const pw = String(f.get("password") ?? "");
  const bad = checkNewPassword(pw);
  if (bad) return { error: bad };
  const sql = await db();
  const rows = await sql`insert into users (username, password_hash) values (${username}, ${await hashPassword(pw)})
    on conflict (username) do nothing returning id`;
  if (!rows.length) return { error: "userExists" };
  revalidatePath("/admin");
  return { ok: "done" };
}

export async function resetPassword(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const pw = String(f.get("password") ?? "");
  const bad = checkNewPassword(pw);
  if (bad) return { error: bad };
  const sql = await db();
  const id = Number(f.get("id"));
  await sql`update users set password_hash = ${await hashPassword(pw)} where id = ${id}`;
  await sql`delete from sessions where user_id = ${id}`;
  return { ok: "done" };
}

export async function setDisabled(f: FormData) {
  const admin = await requireAdmin();
  const id = Number(f.get("id"));
  if (id === admin.id) return; // never lock yourself out
  const sql = await db();
  await sql`update users set disabled = ${f.get("disabled") === "true"} where id = ${id}`;
  await sql`delete from sessions where user_id = ${id}`;
  revalidatePath("/admin");
}

export async function deleteUser(_: FormState, f: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const id = Number(f.get("id"));
  if (id === admin.id) return undefined;
  const sql = await db();
  const rows = await sql`delete from users where id = ${id} and username = ${str(f, "confirm").toLowerCase()} returning id`;
  if (!rows.length) return { error: "confirmDelete" };
  revalidatePath("/admin");
  return { ok: "done" };
}
