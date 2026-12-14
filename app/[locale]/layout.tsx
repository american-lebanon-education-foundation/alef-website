import type { Metadata } from "next";
import localFont from "next/font/local";
import "../globals.css";
import { Analytics } from "@vercel/analytics/react";
import LayoutWrapper from "../components/CommonCom/LayoutWrapper";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { GoogleAnalytics, GoogleTagManager } from '@next/third-parties/google';
import DeferredChatWidget from "../components/CommonCom/DeferredChatWidget";
import NextTopLoader from 'nextjs-toploader';

const Oswald = localFont({
  src: [
    { path: "../fonts/oswald-latin.woff2", weight: "300", style: "normal" },
    { path: "../fonts/oswald-latin.woff2", weight: "400", style: "normal" },
    { path: "../fonts/oswald-latin.woff2", weight: "500", style: "normal" },
    { path: "../fonts/oswald-latin.woff2", weight: "600", style: "normal" },
    { path: "../fonts/oswald-latin.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-oswald",
  display: "swap",
  adjustFontFallback: "Arial",
});

const bebas = localFont({
  src: "../fonts/bebas-neue-latin-400-normal.woff2",
  weight: "400",
  style: "normal",
  variable: "--font-bebas",
  display: "swap",
  adjustFontFallback: "Arial",
});

import { getTranslations, setRequestLocale } from "next-intl/server";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

// Prerender every locale so pages can be served from the CDN and revalidated (ISR).
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Site wide defaults only. Canonical, hreflang, robots and page titles are set per page
// (see lib/seo.ts) so this layout never reads request headers and never forces dynamic rendering.
export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  let title = SITE_NAME;
  let description = "Educating communities and advancing sovereignty, transparency, and civic engagement for Lebanon.";
  try {
    const t = await getTranslations({ locale, namespace: "Metadata" });
    title = t("defaultTitle");
    description = t("defaultDescription");
  } catch {
    // Keep the safe defaults above if a translation is missing.
  }

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    icons: {
      icon: "/home/profile-logo-2.webp",
      shortcut: "/home/profile-logo-2.webp",
      apple: "/home/profile-logo-2.webp",
    },
    openGraph: {
      type: "website",
      title,
      description,
      siteName: SITE_NAME,
      images: [
        {
          url: SITE_URL + "/home/logo.png",
          width: 1200,
          height: 630,
          alt: "American Lebanon Education Foundation (ALEF) Logo",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [SITE_URL + "/home/logo.png"],
    },
  };
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!(routing.locales as readonly string[]).includes(locale)) {
    notFound();
  }

  // Enables static rendering for next-intl server APIs in this request.
  setRequestLocale(locale);

  const messages = await getMessages();
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  return (
    <html lang={locale} dir={dir}>
      <head>
        {/* Critical resource hints — must be first */}
        <link rel="preload" as="image" href="/home/hero-poster.webp" type="image/webp" fetchPriority="high" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "NonprofitOrganization",
              "name": "American Lebanon Education Foundation (ALEF)",
              "alternateName": ["USALEF", "ALEF"],
              "url": "https://www.usalef.org",
              "logo": "https://www.usalef.org/home/logo.png",
              "description": "ALEF is a global, non-partisan initiative advocating for a free, sovereign Lebanon — exposing corruption, combating Hezbollah, and driving policy reform.",
              "knowsAbout": [
                "Lebanon sovereignty and political reform",
                "Lebanon government transparency and accountability",
                "Anti-corruption initiatives in Lebanon",
                "Lebanon economic reform and recovery",
                "Lebanon political analysis and policy research",
                "Hezbollah accountability and Lebanon security",
                "Lebanese diaspora engagement and advocacy",
                "Educational resources on Lebanon's political and economic challenges"
              ],
              "areaServed": ["Lebanon", "United States", "Global"],
              "address": {
                "@type": "PostalAddress",
                "streetAddress": "445 Park Avenue, 9th Floor",
                "addressLocality": "New York",
                "addressRegion": "NY",
                "postalCode": "10022",
                "addressCountry": "US"
              },
              "sameAs": [
                "https://www.instagram.com/alef_foundation/",
                "https://www.youtube.com/@TheALEF",
                "https://www.tiktok.com/@alef.foundation",
                "https://www.threads.com/@alef_foundation",
                "https://www.linkedin.com/groups/16682004/"
              ],
              "contactPoint": {
                "@type": "ContactPoint",
                "email": "contact@usalef.org",
                "contactType": "general inquiries"
              }
            })
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              "name": "American Lebanon Education Foundation (ALEF)",
              "url": "https://www.usalef.org"
            })
          }}
        />
      </head>
      <body
        className={`${Oswald.variable} ${bebas.variable} antialiased`}
      >
        <NextTopLoader
          color="#BF0A30"
          initialPosition={0.08}
          crawlSpeed={200}
          height={3}
          crawl={true}
          showSpinner={false}
          easing="ease"
          speed={200}
          shadow="0 0 10px #BF0A30,0 0 5px #BF0A30"
          zIndex={99999}
          showAtBottom={false}
        />
        <NextIntlClientProvider messages={messages}>
          <LayoutWrapper>
            {children}
          </LayoutWrapper>
          <Analytics />
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID || ''} />
          {process.env.NEXT_PUBLIC_GTM_ID && (
            <GoogleTagManager gtmId={process.env.NEXT_PUBLIC_GTM_ID} />
          )}

          {/* GoHighLevel Chat Widget — deferred to prevent TBT main-thread blocking */}
          <DeferredChatWidget />

        </NextIntlClientProvider>
      </body>
    </html>
  );
}
