export const BLOG_LOCALES = ["en", "ar", "es", "fr"] as const;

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

export function blogFetchOptions(slug?: string): {
  useCdn: false;
  next: { revalidate: number; tags: string[] };
} {
  return {
    useCdn: false,
    next: {
      revalidate: 60,
      tags: slug ? publishedBlogTags(slug) : [BLOG_INDEX_TAG],
    },
  };
}
