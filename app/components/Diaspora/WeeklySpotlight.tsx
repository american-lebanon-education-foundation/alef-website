import AnimatedTitle from "@/app/components/CommonCom/AnimatedTitle";
import { Link } from "@/i18n/routing";
import { getLocale, getTranslations } from "next-intl/server";
import { DIASPORA_PROFILES_ENABLED } from "@/lib/diasporaFlag";
import { getCurrentSpotlight, type DiasporaProfile } from "@/lib/diaspora";
import DiasporaProfileCard from "./DiasporaProfileCard";

type WeeklySpotlightProps = {
  profile?: DiasporaProfile | null;
};

function presented(profile: DiasporaProfile, t: Awaited<ReturnType<typeof getTranslations>>) {
  if (!profile.isExample) return profile;
  return {
    ...profile,
    name: t("exampleBadge"),
    role: t("exampleRole"),
    location: t("exampleLocation"),
    shortBio: t("exampleShortBio"),
    imageAlt: t("exampleImageAlt"),
  };
}

export default async function WeeklySpotlight({ profile }: WeeklySpotlightProps) {
  if (!DIASPORA_PROFILES_ENABLED) return null;

  const locale = await getLocale();
  const spotlight = profile === undefined ? await getCurrentSpotlight(locale) : profile;
  if (!spotlight) return null;

  const t = await getTranslations("DiasporaPage");
  const view = presented(spotlight, t);

  return (
    <section className="py-12 md:py-24 px-6 md:px-12 lg:px-24">
      <div className="max-w-[1400px] mx-auto">
        <div className="flex flex-col items-center justify-center mb-12 gap-4 text-center">
          <AnimatedTitle
            text={t("spotlightTitle")}
            as="h2"
            className="text-4xl md:text-6xl font-bold font-bebas text-foreground uppercase leading-none"
          />
          <div className="flex items-center gap-2 text-foreground/60 font-oswald text-xs tracking-widest uppercase">
            <span className="w-2 h-2 bg-red rounded-full inline-block" />
            {t("spotlightSubtitle")}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,420px)_1fr] gap-8 items-stretch">
          <DiasporaProfileCard
            name={view.name}
            location={view.location}
            shortBio={view.shortBio}
            imageSrc={view.imageSrc}
            imageAlt={view.imageAlt}
            href={`/diaspora/${view.slug}`}
            isExample={view.isExample}
            exampleBadge={t("exampleBadge")}
            sizes="(max-width: 1024px) 100vw, 420px"
          />
          <div className="relative bg-blue border border-white/10 p-8 md:p-12 rounded-xl overflow-hidden flex flex-col justify-center">
            <div className="absolute top-0 right-0 w-96 h-96 bg-light-blue/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            <div className="relative z-10 space-y-6">
              {view.isExample ? (
                <p className="font-oswald text-xs uppercase tracking-widest text-white/80">{t("exampleNote")}</p>
              ) : null}
              {view.role ? (
                <p className="font-oswald text-sm uppercase tracking-widest text-red">{view.role}</p>
              ) : null}
              <h3 className="font-bebas text-4xl md:text-6xl text-white leading-none tracking-wide">{view.name}</h3>
              {view.shortBio ? (
                <p className="font-oswald text-lg text-white/80 leading-relaxed max-w-2xl">{view.shortBio}</p>
              ) : null}
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href={`/diaspora/${view.slug}`}
                  className="inline-flex items-center justify-center px-8 py-4 bg-red hover:bg-red/90 text-white font-oswald font-bold tracking-widest uppercase rounded-xl transition-all duration-300 shadow-lg shadow-red/30"
                >
                  {t("readProfile")}
                </Link>
                <Link
                  href="/diaspora"
                  className="inline-flex items-center justify-center px-8 py-4 border border-white/20 text-white font-oswald tracking-widest uppercase rounded-xl hover:bg-white/10 transition-all duration-300"
                >
                  {t("viewAll")}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
