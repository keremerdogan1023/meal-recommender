import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { currentUser } from "@/lib/auth";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { logoutAction } from "./actions";
import { LangToggle } from "./ui";

export const metadata: Metadata = { title: "Ne yesem?", appleWebApp: { capable: true, title: "Ne yesem?" } };
export const viewport: Viewport = { themeColor: "#2f6f4e", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [lang, user] = await Promise.all([getLang(), currentUser()]);
  return (
    <html lang={lang}>
      <body>
        <header>
          <Link href="/" className="brand">{t(lang, "appName")}</Link>
          <nav>
            {user && <Link href="/profile">{t(lang, "profile")}</Link>}
            {user?.is_admin && <Link href="/admin">{t(lang, "admin")}</Link>}
            <LangToggle lang={lang} />
            {user && <form action={logoutAction}><button className="link">{t(lang, "logout")}</button></form>}
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
