import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import { currentUser } from "@/lib/auth";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { logoutAction } from "./actions";
import { LangToggle } from "./ui";

// One family for the whole UI: wide, heavy cuts for questions and dish names, regular for text.
const brand = Bricolage_Grotesque({ subsets: ["latin", "latin-ext"], variable: "--font-brand", display: "swap" });

export const metadata: Metadata = { title: "Ne yesem?", appleWebApp: { capable: true, title: "Ne yesem?" } };
export const viewport: Viewport = { themeColor: "#fbfcfe", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [lang, user] = await Promise.all([getLang(), currentUser()]);
  return (
    <html lang={lang} className={brand.variable}>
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
