import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

import { client } from "@/sanity/lib/client";
import { siteSettingsQuery } from "@/sanity/lib/queries";
import { i18n, type Locale } from "@/i18n-config";
import { getDictionary } from "@/get-dictionary";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const settings = await client.fetch(siteSettingsQuery, { lang });

  return {
    title: settings?.title || "Clothing Store Showcase",
    description: settings?.description || "Premium clothing collection",
  };
}

export async function generateStaticParams() {
  return i18n.locales.map((locale) => ({ lang: locale }));
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ lang: Locale }>;
}>) {
  const { lang } = await params;
  const settings = await client.fetch(siteSettingsQuery, { lang });
  const primaryColor = settings?.primaryColor || '#1a1a1a';
  const dictionary = await getDictionary(lang);

  return (
    <html lang={lang}>
      <body
        className={`${inter.variable} ${playfair.variable} font-sans antialiased`}
        style={{ '--primary-color-dynamic': primaryColor } as React.CSSProperties}
      >
        <Header dictionary={dictionary.nav} lang={lang} />
        <main className="min-h-screen pt-[72px]">
          {children}
        </main>
        <Footer dictionary={dictionary.nav} lang={lang} />
      </body>
    </html>
  );
}
