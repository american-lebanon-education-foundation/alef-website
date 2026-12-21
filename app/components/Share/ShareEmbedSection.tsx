import { getTranslations } from "next-intl/server";
import ShareEmbed, { type ShareEmbedProps } from "./ShareEmbed";

type ShareEmbedSectionProps = Omit<ShareEmbedProps, "title"> & {
  title?: string;
  locale: string;
  padded?: boolean;
};

function metadataKeyFromPath(path: string): string {
  const segments = path.split("/").filter(Boolean);
  return segments.length > 0 ? segments.join("-") : "home";
}

export default async function ShareEmbedSection({
  locale,
  path,
  title,
  description,
  padded = true,
  ...rest
}: ShareEmbedSectionProps) {
  let resolvedTitle = title?.trim() || "";
  let resolvedDescription = description?.trim() || "";

  if (!resolvedTitle || !resolvedDescription) {
    try {
      const t = await getTranslations({ locale, namespace: "Metadata" });
      const pageKey = metadataKeyFromPath(path);
      if (!resolvedTitle) {
        resolvedTitle = t.has(`pages.${pageKey}.title`) ? t(`pages.${pageKey}.title`) : t("defaultTitle");
      }
      if (!resolvedDescription) {
        resolvedDescription = t.has(`pages.${pageKey}.description`)
          ? t(`pages.${pageKey}.description`)
          : t("defaultDescription");
      }
    } catch {
      resolvedTitle = resolvedTitle || "American Lebanon Education Foundation (ALEF)";
      resolvedDescription =
        resolvedDescription ||
        "Educating communities and advancing sovereignty, transparency, and civic engagement for Lebanon.";
    }
  }

  const block = (
    <ShareEmbed
      path={path}
      title={resolvedTitle}
      description={resolvedDescription}
      {...rest}
    />
  );

  if (!padded) return block;

  return <div className="w-full max-w-[1100px] mx-auto px-4 md:px-8 lg:px-12 pb-16">{block}</div>;
}
