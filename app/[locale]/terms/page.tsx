import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import LegalDocumentView from "@/app/components/CommonCom/LegalDocumentView";
import { LEGAL_PAGES_LIVE, TERMS_OF_USE } from "@/lib/legalContent";

// Draft, awaiting written approval. This page returns a 404 until LEGAL_PAGES_LIVE is true
// (see lib/legalContent.ts: approval flag set and every bracket slot filled).

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { locale } = await params;
    const canonical = `https://www.usalef.org${locale === "en" ? "" : "/" + locale}/terms`;
    return {
        title: TERMS_OF_USE.title,
        description: TERMS_OF_USE.description,
        alternates: { canonical },
        robots: LEGAL_PAGES_LIVE ? { index: true, follow: true } : { index: false, follow: false },
    };
}

export default async function TermsPage({ params }: PageProps) {
    const { locale } = await params;
    setRequestLocale(locale);
    if (!LEGAL_PAGES_LIVE) notFound();
    return <LegalDocumentView doc={TERMS_OF_USE} />;
}
