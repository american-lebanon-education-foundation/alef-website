export const BLOG_LOCALES = ["en", "ar", "es", "fr", "pt"] as const;

export const BLOG_INDEX_TAG = "blog";

export function blogPostTag(slug: string): string {
  return `blog:${slug}`;
}

export function publishedBlogPaths(slug: string): string[] {
  const paths = new Set<string>();
  for (const locale of BLOG_LOCALES) {
    paths.add(`/${locale}/blogs-and-articles`);
    paths.add(`/${locale}/blogs-and-articles/${slug}`);
    if (locale === "en") {
      paths.add("/blogs-and-articles");
      paths.add(`/blogs-and-articles/${slug}`);
    }
  }
  return [...paths];
}

export function publishedBlogTags(slug: string): string[] {
  return [BLOG_INDEX_TAG, blogPostTag(slug)];
}

export const BLOG_INDEX_QUERY = `
    *[_type == "blog"] | order(publishedAt desc) {
      _id,
      "title": coalesce(title[$locale], title.en, title),
      slug,
      publishedAt,
      "excerpt": coalesce(excerpt[$locale], excerpt.en, excerpt),
      mainImage,
      isPinned,
      pinnedBadge,
      author->{
        "name": coalesce(name[$locale], name.en, name),
        discloseName,
        image,
        "position": coalesce(position[$locale], position.en, position)
      }
    }
  `;

export const BLOG_POST_QUERY = `
    *[_type == "blog" && slug.current == $slug][0] {
      _id,
      _createdAt,
      _updatedAt,
      "title": coalesce(title[$locale], title.en, title),
      slug,
      publishedAt,
      authorName,
      "excerpt": coalesce(excerpt[$locale], excerpt.en, excerpt),
      mainImage,
      author->{
        "name": coalesce(name[$locale], name.en, name),
        discloseName,
        image,
        "position": coalesce(position[$locale], position.en, position)
      },
      "body": coalesce(body[$locale], body.en, body)
    }
  `;

export const BLOG_META_QUERY = `
    *[_type == "blog" && slug.current == $slug][0] {
      "title": coalesce(title[$locale], title.en, title),
      "excerpt": coalesce(excerpt[$locale], excerpt.en, excerpt),
      "seoTitle": seoTitle[$locale],
      "seoDescription": seoDescription[$locale],
      category,
      keywords,
      mainImage
    }
  `;

export function blogFetchOptions(slug?: string): {
  useCdn: true;
  cacheMode: "noStale";
  next: { revalidate: number; tags: string[] };
} {
  return {
    useCdn: true,
    cacheMode: "noStale",
    next: {
      revalidate: 60,
      tags: slug ? publishedBlogTags(slug) : [BLOG_INDEX_TAG],
    },
  };
}

// Next 16.0.10 treats { expire: 0 } as stale-while-revalidate and keeps the cached fetch.
// A missing profile expires the tag immediately.
export function blogTagRevalidateProfile(): undefined {
  return undefined;
}
