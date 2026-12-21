import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import SkeletonImage from "@/app/components/CommonCom/SkeletonImage";
import DiasporaBio from "@/app/components/Diaspora/DiasporaBio";
import { Link } from "@/i18n/routing";
import { getDiasporaProfile } from "@/lib/diaspora";
import { DIASPORA_PROFILES_ENABLED, diasporaRobots } from "@/lib/diasporaFlag";
import { absoluteAssetUrl, languageAlternates, localizedUrl, openGraphImages, SITE_NAME } from "@/lib/seo";
import ShareEmbedSection from "@/app/components/Share/ShareEmbedSection";

export const revalidate = 60;

type PageProps = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!DIASPORA_PROFILES_ENABLED) {
    return { robots: { index: false, follow: false } };
  }

  const profile = await getDiasporaProfile(locale, slug);
  if (!profile) {
    return { robots: { index: false, follow: false } };
  }

  const t = await getTranslations({ locale, namespace: "DiasporaPage" });
  const name = profile.isExample ? t("exampleBadge") : profile.name;
  const description = profile.isExample ? t("exampleShortBio") : profile.shortBio || t("intro");
  const pagePath = `/diaspora/${profile.slug}`;
  const canonical = localizedUrl(locale, pagePath);

  return {
    title: `${name} | ALEF`,
    description,
    robots: diasporaRobots(),
    alternates: {
      canonical,
      languages: languageAlternates(pagePath),
    },
    openGraph: {
      title: `${name} | ALEF`,
      description,
      type: "profile",
      url: canonical,
      siteName: SITE_NAME,
      images: openGraphImages(profile.isExample ? undefined : profile.imageSrc, profile.imageAlt || name),
    },
    twitter: {
      card: "summary_large_image",
      title: `${name} | ALEF`,
      description,
      images: [absoluteAssetUrl(profile.isExample ? undefined : profile.imageSrc)],
    },
  };
}

export default async function DiasporaProfilePage({ params }: PageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  if (!DIASPORA_PROFILES_ENABLED) notFound();

  const profile = await getDiasporaProfile(locale, slug);
  if (!profile) notFound();

  const t = await getTranslations("DiasporaPage");
  const name = profile.isExample ? t("exampleBadge") : profile.name;
  const role = profile.isExample ? t("exampleRole") : profile.role;
  const location = profile.isExample ? t("exampleLocation") : profile.location;
  const shortBio = profile.isExample ? t("exampleShortBio") : profile.shortBio;
  const imageAlt = profile.isExample ? t("exampleImageAlt") : profile.imageAlt;
  const exampleBio = profile.isExample ? (t.raw("exampleBio") as string[]) : [];
  const links = profile.isExample
    ? profile.links.map((link) => ({ ...link, label: t("exampleLinkLabel") }))
    : profile.links;
  const placeholder = profile.imageSrc.endsWith(".svg");

  return (
    <div className="bg-background min-h-screen flex flex-col relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-[1000px] bg-linear-to-b from-blue/10 to-transparent pointer-events-none" />
      <main className="grow pt-32 px-4 md:px-8 lg:px-12 max-w-[1100px] mx-auto w-full z-10 relative">
        {profile.isExample ? (
          <p className="mb-8 border border-red/30 bg-red/10 px-4 py-3 font-oswald text-xs uppercase tracking-widest text-foreground">
            {t("exampleBadge")}. {t("exampleNote")}
          </p>
        ) : null}

        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,320px)_1fr] gap-10 md:gap-14 mb-16">
          <div className="relative aspect-4/5 overflow-hidden rounded-xl border border-black/5 bg-gray-100">
            <SkeletonImage
              src={profile.imageSrc}
              alt={imageAlt}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 320px"
              unoptimized={placeholder}
              className="object-cover"
            />
          </div>
          <div className="flex flex-col justify-center">
            {role ? <p className="font-oswald text-sm uppercase tracking-widest text-red mb-4">{role}</p> : null}
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-bebas text-foreground leading-[0.9] uppercase tracking-tight">
              {name}
            </h1>
            {location ? (
              <p className="mt-6 font-oswald text-sm uppercase tracking-widest text-foreground/60">{location}</p>
            ) : null}
            {shortBio ? (
              <p className="mt-8 font-oswald text-lg md:text-xl text-foreground/80 leading-relaxed">{shortBio}</p>
            ) : null}
            {links.length > 0 ? (
              <div className="mt-8">
                <p className="font-oswald text-[10px] uppercase tracking-widest text-foreground/40 mb-3">{t("linksLabel")}</p>
                <ul className="space-y-2">
                  {links.map((link) => (
                    <li key={link.key}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-oswald text-sm uppercase tracking-widest text-red hover:underline decoration-2 underline-offset-4"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>

        <article className="mb-24">
          {profile.isExample ? (
            exampleBio.map((paragraph) => (
              <p key={paragraph} className="font-oswald text-lg md:text-xl text-foreground/80 leading-relaxed mb-8">
                {paragraph}
              </p>
            ))
          ) : (
            <DiasporaBio value={profile.bio} />
          )}
        </article>

        <div className="mb-16">
          <ShareEmbedSection
            locale={locale}
            path={`/diaspora/${profile.slug}`}
            title={name}
            description={shortBio}
            imageUrl={profile.imageSrc}
            padded={false}
          />
        </div>

        <div className="border-t border-foreground/60 pt-16 pb-32 flex flex-col items-center">
          <Link
            href="/diaspora"
            className="group relative bg-transparent border border-foreground/70 text-foreground px-12 py-5 text-sm font-bold tracking-[0.2em] uppercase font-oswald overflow-hidden transition-all hover:border-foreground/50 isolate"
          >
            <span className="relative z-10 group-hover:text-background transition-colors duration-300 font-bebas text-2xl">
              {t("backToDirectory")}
            </span>
            <div className="absolute inset-0 bg-foreground transform scale-y-0 origin-top group-hover:scale-y-100 group-hover:origin-bottom transition-transform duration-500 ease-out -z-10" />
          </Link>
        </div>
      </main>
    </div>
  );
}
