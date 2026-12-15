import { cache } from "react";
import type { PortableTextBlock } from "@portabletext/types";
import { defineQuery } from "next-sanity";
import { client } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";

export const EXAMPLE_PROFILE_SLUG = "example-profile";
export const EXAMPLE_IMAGE_SRC = "/diaspora/example-placeholder.svg";
export const EXAMPLE_LINK_URL = "https://www.example.com";

export type DiasporaLink = {
  key: string;
  label: string;
  url: string;
};

export type DiasporaProfile = {
  slug: string;
  name: string;
  role: string;
  location: string;
  shortBio: string;
  imageSrc: string;
  imageAlt: string;
  isExample: boolean;
  isSpotlight: boolean;
  spotlightWeek: string | null;
  updatedAt: string | null;
  links: DiasporaLink[];
  bio: PortableTextBlock[];
};

type SanityImage = {
  asset?: { _ref?: string };
  alt?: string | null;
} | null;

type DiasporaRow = {
  slug?: string | null;
  name?: string | null;
  role?: string | null;
  location?: string | null;
  shortBio?: string | null;
  photo?: SanityImage;
  isSpotlight?: boolean | null;
  spotlightWeek?: string | null;
  _updatedAt?: string | null;
  links?: { _key?: string; label?: string | null; url?: string | null }[] | null;
  bio?: PortableTextBlock[] | null;
};

const PUBLISHED_FILTER = /* groq */ `_type == "diasporaProfile" && published == true && defined(slug.current) && defined(name.en) && !(_id in path("drafts.**"))`;

const CARD_PROJECTION = /* groq */ `{
  "slug": slug.current,
  "name": coalesce(name[$locale], name.en),
  "role": coalesce(role[$locale], role.en),
  "location": coalesce(location[$locale], location.en),
  "shortBio": coalesce(shortBio[$locale], shortBio.en),
  photo {
    asset,
    crop,
    hotspot,
    "alt": coalesce(alt[$locale], alt.en)
  },
  isSpotlight,
  spotlightWeek,
  _updatedAt
}`;

export const DIASPORA_LIST_QUERY = defineQuery(/* groq */ `
  *[${PUBLISHED_FILTER}] | order(name.en asc) ${CARD_PROJECTION}
`);

export const DIASPORA_SPOTLIGHT_QUERY = defineQuery(/* groq */ `
  *[${PUBLISHED_FILTER} && isSpotlight == true] ${CARD_PROJECTION}
`);

export const DIASPORA_COUNT_QUERY = defineQuery(/* groq */ `
  count(*[${PUBLISHED_FILTER}])
`);

export const DIASPORA_PROFILE_QUERY = defineQuery(/* groq */ `
  *[${PUBLISHED_FILTER} && slug.current == $slug][0] {
    "slug": slug.current,
    "name": coalesce(name[$locale], name.en),
    "role": coalesce(role[$locale], role.en),
    "location": coalesce(location[$locale], location.en),
    "shortBio": coalesce(shortBio[$locale], shortBio.en),
    photo {
      asset,
      crop,
      hotspot,
      "alt": coalesce(alt[$locale], alt.en)
    },
    isSpotlight,
    spotlightWeek,
    _updatedAt,
    links[] {
      _key,
      "label": coalesce(label[$locale], label.en),
      url
    },
    "bio": coalesce(bio[$locale], bio.en)
  }
`);

export const DIASPORA_SITEMAP_QUERY = defineQuery(/* groq */ `
  *[${PUBLISHED_FILTER}] {
    "slug": slug.current,
    _updatedAt
  }
`);

function todayInNewYork(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());
}

export function exampleProfile(): DiasporaProfile {
  return {
    slug: EXAMPLE_PROFILE_SLUG,
    name: "Example Profile",
    role: "Example Role",
    location: "Example City",
    shortBio: "This is example profile copy for the layout preview. It is not a real person.",
    imageSrc: EXAMPLE_IMAGE_SRC,
    imageAlt: "Example profile placeholder",
    isExample: true,
    isSpotlight: true,
    spotlightWeek: null,
    updatedAt: null,
    links: [{ key: "example-link", label: "Example link", url: EXAMPLE_LINK_URL }],
    bio: [],
  };
}

function imageFor(photo: SanityImage, name: string): { src: string; alt: string } {
  if (photo?.asset?._ref) {
    return {
      src: urlFor(photo).width(900).height(1200).fit("crop").url(),
      alt: photo.alt?.trim() || name,
    };
  }
  return { src: EXAMPLE_IMAGE_SRC, alt: photo?.alt?.trim() || "Example profile placeholder" };
}

function mapRow(row: DiasporaRow, includeBody: boolean): DiasporaProfile | null {
  const slug = row.slug?.trim();
  const name = row.name?.trim();
  if (!slug || !name) return null;
  const image = imageFor(row.photo ?? null, name);
  return {
    slug,
    name,
    role: row.role?.trim() || "",
    location: row.location?.trim() || "",
    shortBio: row.shortBio?.trim() || "",
    imageSrc: image.src,
    imageAlt: image.alt,
    isExample: false,
    isSpotlight: row.isSpotlight === true,
    spotlightWeek: row.spotlightWeek || null,
    updatedAt: row._updatedAt || null,
    links: includeBody
      ? (row.links || [])
          .filter((link) => link.url && link.label)
          .map((link, index) => ({
            key: link._key || `link-${index}`,
            label: link.label!.trim(),
            url: link.url!,
          }))
      : [],
    bio: includeBody && Array.isArray(row.bio) ? row.bio : [],
  };
}

export function pickSpotlight(profiles: DiasporaProfile[], today = todayInNewYork()): DiasporaProfile | null {
  const eligible = profiles.filter((profile) => {
    if (!profile.isSpotlight) return false;
    if (!profile.spotlightWeek) return true;
    return profile.spotlightWeek <= today;
  });
  eligible.sort((a, b) => {
    const byWeek = (b.spotlightWeek || "").localeCompare(a.spotlightWeek || "");
    if (byWeek !== 0) return byWeek;
    return (b.updatedAt || "").localeCompare(a.updatedAt || "");
  });
  return eligible[0] ?? null;
}

async function fetchRows(query: string, params: { locale: string; slug?: string }): Promise<DiasporaRow[] | null> {
  try {
    const rows = await client.fetch<DiasporaRow[] | DiasporaRow | null>(query, params);
    if (!rows) return [];
    return Array.isArray(rows) ? rows : [rows];
  } catch (error) {
    console.error("Diaspora profile query failed:", error);
    return null;
  }
}

export const getDiasporaDirectory = cache(async function getDiasporaDirectory(locale: string): Promise<{
  profiles: DiasporaProfile[];
  spotlight: DiasporaProfile | null;
  usingExample: boolean;
}> {
  const rows = await fetchRows(DIASPORA_LIST_QUERY, { locale });
  if (rows === null) {
    return { profiles: [], spotlight: null, usingExample: false };
  }
  const profiles = rows.flatMap((row) => {
    const profile = mapRow(row, false);
    return profile ? [profile] : [];
  });
  if (profiles.length === 0) {
    const example = exampleProfile();
    return { profiles: [example], spotlight: example, usingExample: true };
  }
  return { profiles, spotlight: pickSpotlight(profiles), usingExample: false };
});

export const getCurrentSpotlight = cache(async function getCurrentSpotlight(locale: string): Promise<DiasporaProfile | null> {
  const [rows, count] = await Promise.all([
    fetchRows(DIASPORA_SPOTLIGHT_QUERY, { locale }),
    client.fetch<number>(DIASPORA_COUNT_QUERY).catch((error) => {
      console.error("Diaspora profile count failed:", error);
      return null;
    }),
  ]);
  if (rows === null || count === null) return null;
  if (count === 0) return exampleProfile();
  const profiles = rows.flatMap((row) => {
    const profile = mapRow(row, false);
    return profile ? [profile] : [];
  });
  return pickSpotlight(profiles);
});

export const getDiasporaProfile = cache(async function getDiasporaProfile(
  locale: string,
  slug: string
): Promise<DiasporaProfile | null> {
  try {
    const row = await client.fetch<DiasporaRow | null>(DIASPORA_PROFILE_QUERY, { locale, slug });
    if (row) {
      return mapRow(row, true);
    }
  } catch (error) {
    console.error("Diaspora profile query failed:", error);
    return null;
  }

  if (slug !== EXAMPLE_PROFILE_SLUG) return null;

  try {
    const count = await client.fetch<number>(DIASPORA_COUNT_QUERY);
    if (!count) return exampleProfile();
  } catch (error) {
    console.error("Diaspora profile count failed:", error);
  }
  return null;
});
