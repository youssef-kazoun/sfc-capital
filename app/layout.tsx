import type { Metadata } from "next";
import "./globals.css";
import Providers from "./providers";
import Header from "@/components/site/header";
import Footer from "@/components/site/footer";

// Content is edited live from the admin panel (stocks, news, offers, settings),
// so every page must render per-request instead of being frozen at build time.
export const dynamic = "force-dynamic";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "SFC Capital — الأسواق السعودية والأمريكية",
    template: "%s | SFC Capital",
  },
  description:
    "أسعار لحظية، توصيات من خبراء، وأدوات لإدارة المحفظة للأسواق السعودية والأمريكية.",
  openGraph: {
    title: "SFC Capital",
    description:
      "أسعار لحظية، توصيات من خبراء، وأدوات لإدارة المحفظة للأسواق السعودية والأمريكية.",
    url: siteUrl,
    siteName: "SFC Capital",
    locale: "ar_SA",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "SFC Capital",
    description:
      "أسعار لحظية، توصيات من خبراء، وأدوات لإدارة المحفظة للأسواق السعودية والأمريكية.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
