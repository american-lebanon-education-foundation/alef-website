import assert from "node:assert/strict";
import test from "node:test";
import {
  BLOG_METADATA_QUERY,
  blogImageAlt,
  blogMetadataQueryFallsBackToEnglishSeo,
  readLocaleSeoField,
  resolveBlogMetadata,
} from "./blogSeo";

const englishOnlySeo = {
  title: { en: "English title", ar: "Arabic title", es: "Spanish title", fr: "French title" },
  excerpt: {
    en: "English excerpt",
    ar: "Arabic excerpt",
    es: "Spanish excerpt",
    fr: "French excerpt",
  },
  seoTitle: { en: "English SEO title" },
  seoDescription: { en: "English SEO description" },
};

test("metadata query does not fall back to the English SEO title or description", () => {
  assert.equal(blogMetadataQueryFallsBackToEnglishSeo(), false);
  assert.equal(BLOG_METADATA_QUERY.includes("seoTitle.en"), false);
  assert.equal(BLOG_METADATA_QUERY.includes("seoDescription.en"), false);
  assert.equal(
    blogMetadataQueryFallsBackToEnglishSeo(
      `coalesce(seoTitle[$locale], seoTitle.en, seoTitle)`,
    ),
    true,
  );
  assert.equal(
    blogMetadataQueryFallsBackToEnglishSeo(
      `coalesce(seoDescription[$locale], seoDescription.en, seoDescription)`,
    ),
    true,
  );
  assert.match(BLOG_METADATA_QUERY, /coalesce\(title\[\$locale\], title\.en, title\)/);
  assert.match(BLOG_METADATA_QUERY, /coalesce\(excerpt\[\$locale\], excerpt\.en, excerpt\)/);
});

test("resolved locale copy is kept when the SEO object only has English", () => {
  const meta = resolveBlogMetadata({
    locale: "ar",
    title: "Arabic title",
    excerpt: "Arabic excerpt",
    seoTitle: { _type: "localizedString", en: "English SEO title" },
    seoDescription: { _type: "localizedText", en: "English SEO description" },
    imageAlt: "",
  });
  assert.equal(meta.title, "Arabic title | ALEF");
  assert.equal(meta.description, "Arabic excerpt");
  assert.equal(meta.imageAlt, "Arabic title");
});

test("non English locales keep their own title and excerpt when only English SEO text is set", () => {
  for (const [locale, title, excerpt] of [
    ["ar", "Arabic title", "Arabic excerpt"],
    ["es", "Spanish title", "Spanish excerpt"],
    ["fr", "French title", "French excerpt"],
  ] as const) {
    const meta = resolveBlogMetadata({ locale, ...englishOnlySeo });
    assert.equal(meta.title, `${title} | ALEF`);
    assert.equal(meta.description, excerpt);
    assert.equal(readLocaleSeoField(englishOnlySeo.seoTitle, locale), undefined);
    assert.equal(readLocaleSeoField(englishOnlySeo.seoDescription, locale), undefined);
  }
});

test("a missing translation still uses the existing English article title, not the English SEO title", () => {
  const meta = resolveBlogMetadata({
    locale: "ar",
    title: { en: "English title" },
    excerpt: { en: "English excerpt" },
    seoTitle: { en: "English SEO title" },
    seoDescription: { en: "English SEO description" },
  });
  assert.equal(meta.title, "English title | ALEF");
  assert.equal(meta.description, "English excerpt");
});

test("English uses SEO text when it is set and the article title and excerpt when it is empty", () => {
  const withSeo = resolveBlogMetadata({
    locale: "en",
    ...englishOnlySeo,
  });
  assert.equal(withSeo.title, "English SEO title | ALEF");
  assert.equal(withSeo.description, "English SEO description");

  const withoutSeo = resolveBlogMetadata({
    locale: "en",
    title: { en: "English title" },
    excerpt: { en: "English excerpt" },
    seoTitle: {},
    seoDescription: null,
  });
  assert.equal(withoutSeo.title, "English title | ALEF");
  assert.equal(withoutSeo.description, "English excerpt");
});

test("a locale uses its own SEO text and ignores the other languages", () => {
  const meta = resolveBlogMetadata({
    locale: "fr",
    title: { en: "English title", fr: "French title" },
    excerpt: { en: "English excerpt", fr: "French excerpt" },
    seoTitle: { en: "English SEO title", fr: "French SEO title" },
    seoDescription: { en: "English SEO description" },
  });
  assert.equal(meta.title, "French SEO title | ALEF");
  assert.equal(meta.description, "French excerpt");
});

test("blank SEO text is treated as empty", () => {
  const meta = resolveBlogMetadata({
    locale: "es",
    title: "Spanish title",
    excerpt: "Spanish excerpt",
    seoTitle: { es: "   " },
    seoDescription: { es: "" },
  });
  assert.equal(meta.title, "Spanish title | ALEF");
  assert.equal(meta.description, "Spanish excerpt");
});

test("a legacy plain string SEO title is English only", () => {
  assert.equal(readLocaleSeoField("Legacy English SEO", "en"), "Legacy English SEO");
  assert.equal(readLocaleSeoField("Legacy English SEO", "ar"), undefined);
  assert.equal(readLocaleSeoField("Legacy English SEO", "es"), undefined);
  assert.equal(readLocaleSeoField("Legacy English SEO", "fr"), undefined);

  const meta = resolveBlogMetadata({
    locale: "ar",
    title: "Arabic title",
    excerpt: "Arabic excerpt",
    seoTitle: "Legacy English SEO",
    seoDescription: "Legacy English SEO description",
  });
  assert.equal(meta.title, "Arabic title | ALEF");
  assert.equal(meta.description, "Arabic excerpt");
});

test("description falls back to the standard sentence when title exists and excerpt does not", () => {
  const meta = resolveBlogMetadata({
    locale: "en",
    title: "English title",
    seoTitle: { en: "" },
    seoDescription: { en: " " },
  });
  assert.equal(
    meta.description,
    "Read the latest analysis from American Lebanon Education Foundation regarding: English title",
  );
});

test("image alt uses mainImage.alt when present and the article title otherwise", () => {
  assert.equal(blogImageAlt("Port of Beirut", "English title"), "Port of Beirut");
  assert.equal(blogImageAlt("  ", "English title"), "English title");
  assert.equal(blogImageAlt(null, "English title"), "English title");

  const meta = resolveBlogMetadata({
    locale: "ar",
    title: { ar: "Arabic title" },
    excerpt: { ar: "Arabic excerpt" },
    seoTitle: { en: "English SEO title" },
    imageAlt: "Arabic photo description",
  });
  assert.equal(meta.imageAlt, "Arabic photo description");
  assert.equal(meta.title, "Arabic title | ALEF");
});
