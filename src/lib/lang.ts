import { cookies } from "next/headers";
import type { Lang } from "./engine";

export async function getLang(): Promise<Lang> {
  return (await cookies()).get("lang")?.value === "en" ? "en" : "tr";
}
