import CardDetailsClient from "./CardDetailsClient";
import { CARD_DATA } from "@/app/[locale]/(research-and-news)/house-of-cards/card-data";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import BreadcrumbJsonLd from "@/app/components/SEO/BreadcrumbJsonLd";
import { absoluteAssetUrl, buildBreadcrumbs, languageAlternates, localizedUrl, openGraphImages, SITE_NAME } from "@/lib/seo";
import ShareEmbedSection from "@/app/components/Share/ShareEmbedSection";

// Prerender every dossier in every locale (the locale comes from the parent layout).
export function generateStaticParams() {
    return CARD_DATA.map((card) => ({ id: card.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string; locale: string }> }): Promise<Metadata> {
    const { id, locale } = await params;
    const cardRef = CARD_DATA.find((c) => c.id === id);

    if (!cardRef) {
        return {};
    }

    const t = await getTranslations({ locale, namespace: 'HouseOfCardsPage' });
    const name = t(`cards.${id}.name`);
    const role = t(`cards.${id}.role`);
    const summary = t(`cards.${id}.summary`);

    const pagePath = `/house-of-cards/${id}`;
    const canonical = localizedUrl(locale, pagePath);

    const title = `${name}: ${role} | House of Cards`;
    const imageUrl = absoluteAssetUrl(cardRef.image);
    const description = summary || `Read the dossier of ${name} (${role}) in the House of Cards database.`;

    return {
        title,
        description,
        alternates: {
            canonical,
            languages: languageAlternates(pagePath),
        },
        openGraph: {
            type: "profile",
            url: canonical,
            siteName: SITE_NAME,
            title,
            description,
            images: openGraphImages(imageUrl, name),
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: [imageUrl]
        }
    };
}

export default async function CardDetailsPage({ params }: { params: Promise<{ id: string; locale: string }> }) {
    const { id, locale } = await params;
    setRequestLocale(locale);

    if (!CARD_DATA.some((c) => c.id === id)) {
        notFound();
    }

    const t = await getTranslations({ locale, namespace: 'HouseOfCardsPage' });
    const breadcrumbs = await buildBreadcrumbs(locale, `/house-of-cards/${id}`, t(`cards.${id}.name`));

    return (
        <>
            <BreadcrumbJsonLd locale={locale} items={breadcrumbs} />
            <CardDetailsClient params={params} />
            <ShareEmbedSection
                locale={locale}
                path={`/house-of-cards/${id}`}
                title={t(`cards.${id}.name`)}
                description={t(`cards.${id}.summary`)}
                imageUrl={CARD_DATA.find((card) => card.id === id)?.image}
                embedPath={`/embed/card/${id}`}
            />
        </>
    );
}