// Authors omitted from the Submit Article dropdown only.
// Existing pages, articles, podcasts, and videos are left unchanged.

const EXCLUDED_AUTHOR_NAMES = new Set(["charles chartouni"]);
const EXCLUDED_AUTHOR_SLUGS = new Set(["charles-chartouni"]);

export type SubmitArticleAuthorIdentity = {
  name?: string | null;
  slug?: string | null;
};

function normalizeName(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function normalizeSlug(value: string): string {
  return value.trim().toLowerCase();
}

/** True when this author should not appear in the Submit Article dropdown. */
export function isExcludedSubmitArticleAuthor(author: SubmitArticleAuthorIdentity): boolean {
  const name = author.name ? normalizeName(author.name) : "";
  const slug = author.slug ? normalizeSlug(author.slug) : "";
  if (name.length > 0 && EXCLUDED_AUTHOR_NAMES.has(name)) return true;
  if (slug.length > 0 && EXCLUDED_AUTHOR_SLUGS.has(slug)) return true;
  return false;
}
