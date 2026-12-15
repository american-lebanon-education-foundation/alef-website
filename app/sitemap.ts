import type { MetadataRoute } from "next";
import { PRIVACY_PAGE_LIVE, SMS_TERMS_PAGE_LIVE, TERMS_PAGE_LIVE } from "@/lib/legalContent";
import { client } from "@/sanity/lib/client";
import { CARD_DATA } from "@/app/[locale]/(research-and-news)/house-of-cards/card-data";
import { routing } from "@/i18n/routing";
import { languageAlternates, localizedUrl } from "@/lib/seo";
import { isHiddenFromSearch } from "@/lib/navVisibility";
import { DIASPORA_PROFILES_ENABLED, DIASPORA_PROFILES_INDEXABLE } from "@/lib/diasporaFlag";
import { DIASPORA_SITEMAP_QUERY } from "@/lib/diaspora";

// Rebuild the sitemap at most once an hour so newly published Sanity posts
// are listed without waiting for a redeploy.
export const revalidate = 3600;

type ChangeFrequency = "daily" | "weekly" | "monthly";

type SitemapRoute = {
  path: string;
  priority: number;
  changeFrequency: ChangeFrequency;
  lastModified?: string;
};

// Every indexable static route. Utility pages (login, profile, submit forms, donate success)
// are noindex and stay out of the sitemap. /assassinated-leaders now redirects to /fallen-martyrs.
const allStaticRoutes: { path: string; priority: number; changeFrequency?: ChangeFrequency }[] = [
  { path: "/", priority: 1.0, changeFrequency: "daily" },
  { path: "/alef-profile", priority: 0.8 },
  { path: "/core-values", priority: 0.8 },
  { path: "/strategic-plan", priority: 0.8 },
  { path: "/experts-corner", priority: 0.8 },
  { path: "/why-join-us", priority: 0.8 },
  { path: "/sponsors", priority: 0.7 },
  { path: "/testimonials", priority: 0.7 },
  { path: "/congressional-advocacy", priority: 0.8 },
  { path: "/get-involved", priority: 0.8 },
  { path: "/blogs-and-articles", priority: 0.8, changeFrequency: "daily" },
  { path: "/alef-in-the-news", priority: 0.8 },
  { path: "/house-of-corruption", priority: 0.8 },
  { path: "/house-of-cards", priority: 0.8 },
  { path: "/archives", priority: 0.7 },
  { path: "/book-recommendations", priority: 0.6 },
  { path: "/fallen-martyrs", priority: 0.7 },
  { path: "/videos", priority: 0.7 },
  { path: "/shorts", priority: 0.6 },
  { path: "/podcasts", priority: 0.7 },
  { path: "/webinars", priority: 0.7 },
  { path: "/events", priority: 0.7 },
  { path: "/events/children-of-hezbollah", priority: 0.7 },
  { path: "/events/gathering-for-a-new-lebanon", priority: 0.6 },
  { path: "/campaigns", priority: 0.8 },
  { path: "/campaigns/alef-youth-sovereignty-academy", priority: 0.7 },
  { path: "/contact", priority: 0.7 },
  { path: "/faq", priority: 0.7 },
  { path: "/donate", priority: 0.8 },
  { path: "/hezbollah-accountability-act", priority: 0.8 },
  // Each legal page joins the sitemap only when that page is live.
  ...(PRIVACY_PAGE_LIVE ? [{ path: "/privacy", priority: 0.4 }] : []),
  ...(TERMS_PAGE_LIVE ? [{ path: "/terms", priority: 0.4 }] : []),
  ...(SMS_TERMS_PAGE_LIVE ? [{ path: "/sms-terms", priority: 0.4 }] : []),
  // Diaspora stays out of the sitemap until the preview flag is on and the pages are indexable.
  ...(DIASPORA_PROFILES_ENABLED && DIASPORA_PROFILES_INDEXABLE
    ? [{ path: "/diaspora", priority: 0.6, changeFrequency: "weekly" as const }]
    : []),
];

const staticRoutes = allStaticRoutes.filter((route) => !isHiddenFromSearch(route.path));

/** One entry per locale URL, each carrying the full hreflang set. */
function expandLocales(route: SitemapRoute): MetadataRoute.Sitemap {
  const languages = languageAlternates(route.path);
  return routing.locales.map((locale) => ({
    url: localizedUrl(locale, route.path),
    // Only send lastmod when we have a real date. A fake "now" teaches Google to ignore it.
    ...(route.lastModified ? { lastModified: new Date(route.lastModified) } : {}),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
    alternates: { languages },
  }));
}

type BlogRow = { slug: string; _updatedAt?: string; publishedAt?: string };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let blogs: BlogRow[] = [];
  try {
    const blogsQuery = `*[_type == "blog" && defined(slug.current) && !(_id in path("drafts.**"))]
      | order(coalesce(publishedAt, _createdAt) desc) { "slug": slug.current, _updatedAt, publishedAt }`;
    blogs = (await client.fetch<BlogRow[]>(blogsQuery)) || [];
  } catch (error) {
    console.error("Sitemap generation error fetching blogs:", error);
  }

  const latestBlogUpdate = blogs.reduce<string | undefined>((latest, blog) => {
    const date = blog._updatedAt || blog.publishedAt;
    if (!date) return latest;
    return !latest || new Date(date) > new Date(latest) ? date : latest;
  }, undefined);

  // The home page and the blog index list the newest posts, so they change when a post changes.
  const staticItems = staticRoutes.flatMap((route) =>
    expandLocales({
      path: route.path,
      priority: route.priority,
      changeFrequency: route.changeFrequency ?? "weekly",
      lastModified: route.path === "/" || route.path === "/blogs-and-articles" ? latestBlogUpdate : undefined,
    })
  );

  const blogItems = blogs.flatMap((blog) =>
    expandLocales({
      path: `/blogs-and-articles/${blog.slug}`,
      priority: 0.6,
      changeFrequency: "weekly",
      lastModified: blog._updatedAt || blog.publishedAt,
    })
  );

  const cardItems = (CARD_DATA || []).flatMap((card) =>
    expandLocales({
      path: `/house-of-cards/${card.id}`,
      priority: 0.6,
      changeFrequency: "monthly",
    })
  );

  let diasporaItems: MetadataRoute.Sitemap = [];
  if (DIASPORA_PROFILES_ENABLED && DIASPORA_PROFILES_INDEXABLE) {
    try {
      const profiles =
        (await client.fetch<{ slug: string; _updatedAt?: string }[]>(DIASPORA_SITEMAP_QUERY)) || [];
      diasporaItems = profiles.flatMap((profile) =>
        expandLocales({
          path: `/diaspora/${profile.slug}`,
          priority: 0.5,
          changeFrequency: "weekly",
          lastModified: profile._updatedAt,
        })
      );
    } catch (error) {
      console.error("Sitemap generation error fetching diaspora profiles:", error);
    }
  }

  return [...staticItems, ...blogItems, ...cardItems, ...diasporaItems];
}
