import Script from "next/script";
import "./globals.css";
import AppShell from "../components/AppShell";
import PageTracker from "../components/PageTracker";
import LangSync from "../components/LangSync";

const LANG_INIT_SCRIPT = `(function(){try{if(localStorage.getItem("carloha_lang")==="CN"){var r=document.documentElement;r.dataset.lang="CN";r.lang="zh-CN";}}catch(e){}})();`;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://carloha-marketing-hub.vercel.app";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Carloha Marketing Hub — Vehicle Materials & Dealer Marketing Support",
    template: "%s | Carloha Marketing Hub",
  },
  description: "Vehicle materials, brand assets, and dealer marketing support for Carloha Nigeria. Browse Chery brochures, photos, training materials, and more.",
  keywords: ["Carloha", "Chery", "Nigeria", "Tiggo", "SUV", "marketing", "dealer", "vehicle materials", "brochure"],
  openGraph: {
    title: "Carloha Marketing Hub",
    description: "Vehicle materials, brand assets, and dealer marketing support for Carloha Nigeria.",
    url: siteUrl,
    siteName: "Carloha Marketing Hub",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Carloha Marketing Hub",
    description: "Vehicle materials, brand assets, and dealer marketing support for Carloha Nigeria.",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: siteUrl,
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700;800&family=IBM+Plex+Sans:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;700;900&display=swap" />
      </head>
      <body>
        <Script id="lang-init" strategy="beforeInteractive">
          {LANG_INIT_SCRIPT}
        </Script>
        <LangSync />
        <PageTracker />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
