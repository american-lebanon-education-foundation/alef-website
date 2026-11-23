import type { Metadata } from "next";
import { Bebas_Neue, Oswald } from "next/font/google";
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

const bebas = Bebas_Neue({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bebas",
  display: "swap",
});

const oswald = Oswald({
  subsets: ["latin"],
  variable: "--font-oswald",
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

import { headers } from "next/headers";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const headerList = await headers();
  const rawPathname = headerList.get("x-pathname") || "/";

  const alternateLocales = ['fr', 'ar', 'es'];
  const segments = rawPathname.split('/').filter(Boolean);

  const currentLocale = locale;
  let basePathSegments = [...segments];

  if (segments.length > 0 && alternateLocales.includes(segments[0])) {
    basePathSegments = segments.slice(1);
  }

  const basePath = '/' + basePathSegments.join('/');

  const formatUrl = (loc: string, path: string) => {
    const cleanPath = path === '/' ? '' : path;
    if (loc === 'en') {
      return `https://www.usalef.org${cleanPath}`;
    }
    return `https://www.usalef.org/${loc}${cleanPath}`;
  };

  const canonical = formatUrl(currentLocale, basePath);
  const alternates = {
    canonical,
    languages: {
      en: formatUrl('en', basePath),
      fr: formatUrl('fr', basePath),
      ar: formatUrl('ar', basePath),
      es: formatUrl('es', basePath),
      'x-default': formatUrl('en', basePath),
    }
  };

  const noIndexPatterns = [
    '/login',
    '/profile',
    '/donate/success',
    '/submit-article',
    '/submit-podcast',
    '/submit-webinar',
    '/submit-video',
    '/submit-short',
  ];

  const isNoIndex = noIndexPatterns.some(pattern => basePath.startsWith(pattern));
  const robots = isNoIndex ? { index: false, follow: false } : undefined;

  let title = "American Lebanon Education Foundation (ALEF)";
  let description = "ALEF is a global, non-partisan initiative advocating for a free, sovereign Lebanon — exposing corruption, combating Hezbollah, and driving policy reform.";
  let keywords: string[] = [
    "Lebanon sovereignty and political reform",
    "Lebanon government transparency and accountability",
    "Anti-corruption initiatives in Lebanon",
    "Lebanon economic reform and recovery",
    "Lebanon political analysis and policy research",
    "Hezbollah accountability and Lebanon security",
    "Lebanese diaspora engagement and advocacy",
    "Educational resources on Lebanon",
    "American Lebanon Education Foundation",
    "USALEF"
  ];

  try {
    const t = await getTranslations({ locale: currentLocale, namespace: 'Metadata' });
    const pageKey = basePathSegments.length > 0 ? basePathSegments.join('-') : 'home';

    if (t.has(`pages.${pageKey}.title`)) {
      title = t(`pages.${pageKey}.title`);
      description = t(`pages.${pageKey}.description`);
    } else {
      title = t('defaultTitle');
      description = t('defaultDescription');
    }

    if (t.has(`pages.${pageKey}.keywords`)) {
      const pageKeywords = t(`pages.${pageKey}.keywords`);
      if (pageKeywords) {
        keywords = pageKeywords.split(',').map((k: string) => k.trim()).filter(Boolean);
      }
    }
  } catch {
    // Fail-safe default fallback
  }

  return {
    title,
    description,
    keywords,
    robots,
    alternates,
    icons: {
      icon: "/home/profile-logo-2.webp",
      shortcut: "/home/profile-logo-2.webp",
      apple: "/home/profile-logo-2.webp",
    },
    openGraph: {
      type: "website",
      url: canonical,
      title,
      description,
      siteName: "ALEF — American Lebanon Education Foundation",
      images: [
        {
          url: "https://www.usalef.org/home/logo.png",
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
      images: ["https://www.usalef.org/home/logo.png"],
    },
  };
}export default async function LocaleLayout({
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

  const messages = await getMessages();
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  // Build dynamic breadcrumbs
  const headerList = await headers();
  const rawPathname = headerList.get("x-pathname") || "/";
  const alternateLocales = ['fr', 'ar', 'es'];
  const segments = rawPathname.split('/').filter(Boolean);
  let basePathSegments = [...segments];

  if (segments.length > 0 && alternateLocales.includes(segments[0])) {
    basePathSegments = segments.slice(1);
  }

  const breadcrumbList = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": `https://www.usalef.org/${locale === 'en' ? '' : locale}`
      },
      ...basePathSegments.map((segment, index) => {
        const subPath = '/' + basePathSegments.slice(0, index + 1).join('/');
        const url = locale === 'en' ? `https://www.usalef.org${subPath}` : `https://www.usalef.org/${locale}${subPath}`;
        const name = segment
          .split('-')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ');

        return {
          "@type": "ListItem",
          "position": index + 2,
          "name": name,
          "item": url
        };
      })
    ]
  };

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
                "https://twitter.com/usalef",
                "https://www.facebook.com/usalef",
                "https://www.linkedin.com/company/usalef",
                "https://www.instagram.com/alef_foundation/",
                "https://www.youtube.com/@TheALEF"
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(breadcrumbList)
          }}
        />
      </head>
      <body
        className={`${oswald.variable} ${bebas.variable} antialiased`}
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
