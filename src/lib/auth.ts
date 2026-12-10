import { randomBytes, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";
import type { Profile } from "./engine";

const scryptAsync = promisify(scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
const COOKIE = "session";
const SESSION_DAYS = 30;
const MAX_FAILURES = 5; // per username per 15 minutes

export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await scryptAsync(pw, salt, 64)).toString("hex")}`;
}

export async function verifyPassword(pw: string, stored: string) {
  const [salt, hash] = stored.split(":");
  const got = await scryptAsync(pw, Buffer.from(salt, "hex"), 64);
  return timingSafeEqual(got, Buffer.from(hash, "hex"));
}

export function checkNewPassword(pw: string) {
  return pw.length >= 8 ? null : "passwordTooShort";
}

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export type User = { id: number; username: string; is_admin: boolean; profile: Profile | null; always_avoid: string[] };

/** Returns an error key or null. Bootstraps the first admin from ADMIN_USERNAME / ADMIN_PASSWORD when no users exist. */
export async function login(username: string, password: string): Promise<string | null> {
  const sql = await db();
  username = username.trim().toLowerCase();
  const [{ n }] = await sql`select count(*)::int as n from login_failures where username = ${username} and at > now() - interval '15 minutes'`;
  if (n >= MAX_FAILURES) return "tooManyAttempts";

  let [user] = await sql`select id, password_hash, disabled from users where username = ${username}`;
  if (!user) {
    const [{ count }] = await sql`select count(*)::int as count from users`;
    const { ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;
    if (count === 0 && ADMIN_USERNAME && ADMIN_PASSWORD && username === ADMIN_USERNAME.toLowerCase() && password === ADMIN_PASSWORD) {
      [user] = await sql`insert into users (username, password_hash, is_admin) values (${username}, ${await hashPassword(password)}, true)
        on conflict (username) do nothing returning id, password_hash, disabled`;
    }
  }
  if (!user || user.disabled || !(await verifyPassword(password, user.password_hash))) {
    await sql`insert into login_failures (username) values (${username})`;
    return "badLogin";
  }
  await sql`delete from login_failures where username = ${username} or at < now() - interval '1 day'`;
  const token = randomBytes(32).toString("base64url");
  await sql`insert into sessions (token_hash, user_id, expires_at) values (${sha(token)}, ${user.id}, now() + ${SESSION_DAYS + " days"}::interval)`;
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: SESSION_DAYS * 86400,
  });
  return null;
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) {
    const sql = await db();
    await sql`delete from sessions where token_hash = ${sha(token)}`;
  }
  jar.delete(COOKIE);
}

export const currentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const sql = await db();
  const [user] = await sql<User[]>`
    select u.id, u.username, u.is_admin, u.profile, u.always_avoid from sessions s join users u on u.id = s.user_id
    where s.token_hash = ${sha(token)} and s.expires_at > now() and not u.disabled`;
  return user ?? null;
});

export async function requireUser() {
  return (await currentUser()) ?? redirect("/login");
}

export async function requireAdmin() {
  const user = await requireUser();
  if (!user.is_admin) redirect("/");
  return user;
}
