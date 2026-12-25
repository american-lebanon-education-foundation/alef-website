import AnimatedTitle from "@/app/components/CommonCom/AnimatedTitle";
import DiasporaProfileCard from "@/app/components/Diaspora/DiasporaProfileCard";
import WeeklySpotlight from "@/app/components/Diaspora/WeeklySpotlight";
import { getDiasporaDirectory, type DiasporaProfile } from "@/lib/diaspora";
import { getLocale, getTranslations } from "next-intl/server";

function viewOf(profile: DiasporaProfile, t: Awaited<ReturnType<typeof getTranslations>>) {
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

export default async function DiasporaIndex() {
  const locale = await getLocale();
  const t = await getTranslations("DiasporaPage");
  const { profiles, spotlight, usingExample } = await getDiasporaDirectory(locale);

  return (
    <main className="bg-background min-h-screen pb-24">
      <div className="pt-32 pb-8 px-4 md:px-8 lg:px-12 max-w-7xl mx-auto text-center">
        <AnimatedTitle
          text={t("title")}
          as="h1"
          className="text-5xl md:text-7xl lg:text-8xl font-bebas font-bold text-foreground leading-none"
        />
        <p className="font-oswald text-lg md:text-xl text-foreground/80 leading-relaxed font-light max-w-3xl mx-auto mt-10">
          {t("intro")}
        </p>
        {usingExample ? (
          <p className="font-oswald text-sm uppercase tracking-widest text-red mt-6">{t("exampleNote")}</p>
        ) : null}
      </div>

      {spotlight ? <WeeklySpotlight profile={spotlight} /> : null}

      <section className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12 mt-4">
        <div className="flex items-center gap-4 mb-12">
          <span className="h-px flex-1 bg-foreground/70" />
          <h2 className="font-bebas text-3xl md:text-5xl text-foreground">{t("directoryTitle")}</h2>
          <span className="h-px flex-1 bg-foreground/70" />
        </div>
        {profiles.length === 0 ? (
          <p className="text-center font-oswald text-foreground/60 uppercase tracking-widest">{t("emptyDirectory")}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {profiles.map((profile) => {
              const view = viewOf(profile, t);
              return (
                <DiasporaProfileCard
                  key={view.slug}
                  name={view.name}
                  location={view.location}
                  shortBio={view.shortBio}
                  imageSrc={view.imageSrc}
                  imageAlt={view.imageAlt}
                  href={`/diaspora/${view.slug}`}
                  isExample={view.isExample}
                  exampleBadge={t("exampleBadge")}
                />
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
