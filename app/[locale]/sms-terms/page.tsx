import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import LegalDocumentView from "@/app/components/CommonCom/LegalDocumentView";
import { SMS_TERMS, SMS_TERMS_PAGE_LIVE } from "@/lib/legalContent";

// Stays unpublished while this document still has a square bracket slot.

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { locale } = await params;
    const canonical = `https://www.usalef.org${locale === "en" ? "" : "/" + locale}/sms-terms`;
    return {
        title: SMS_TERMS.title,
        description: SMS_TERMS.description,
        alternates: { canonical },
        robots: SMS_TERMS_PAGE_LIVE ? { index: true, follow: true } : { index: false, follow: false },
    };
}

export default async function SmsTermsPage({ params }: PageProps) {
    const { locale } = await params;
    setRequestLocale(locale);
    if (!SMS_TERMS_PAGE_LIVE) notFound();
    return <LegalDocumentView doc={SMS_TERMS} />;
}
