import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import LegalDocumentView from "@/app/components/CommonCom/LegalDocumentView";
import { termsOfUseForLocale } from "@/lib/legalLocale";
import { TERMS_PAGE_LIVE } from "@/lib/legalContent";

// Published when this document is approved and has no square bracket slot.
// SMS Terms slots do not gate this page.

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { locale } = await params;
    const doc = termsOfUseForLocale(locale);
    const canonical = `https://www.usalef.org${locale === "en" ? "" : "/" + locale}/terms`;
    return {
        title: doc.title,
        description: doc.description,
        alternates: { canonical },
        robots: TERMS_PAGE_LIVE ? { index: true, follow: true } : { index: false, follow: false },
    };
}

export default async function TermsPage({ params }: PageProps) {
    const { locale } = await params;
    setRequestLocale(locale);
    if (!TERMS_PAGE_LIVE) notFound();
    return <LegalDocumentView doc={termsOfUseForLocale(locale)} />;
}
