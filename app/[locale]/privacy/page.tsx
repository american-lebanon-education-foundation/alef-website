import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import LegalDocumentView from "@/app/components/CommonCom/LegalDocumentView";
import { PRIVACY_PAGE_LIVE, PRIVACY_POLICY } from "@/lib/legalContent";

// Published when this document is approved and has no square bracket slot.
// SMS Terms slots do not gate this page.

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { locale } = await params;
    const canonical = `https://www.usalef.org${locale === "en" ? "" : "/" + locale}/privacy`;
    return {
        title: PRIVACY_POLICY.title,
        description: PRIVACY_POLICY.description,
        alternates: { canonical },
        robots: PRIVACY_PAGE_LIVE ? { index: true, follow: true } : { index: false, follow: false },
    };
}

export default async function PrivacyPage({ params }: PageProps) {
    const { locale } = await params;
    setRequestLocale(locale);
    if (!PRIVACY_PAGE_LIVE) notFound();
    return <LegalDocumentView doc={PRIVACY_POLICY} />;
}
