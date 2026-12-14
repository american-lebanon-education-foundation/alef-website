import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { COPY } from "@/lib/stateConfirm/copy";
import { enterConfirmStatePage } from "@/lib/stateConfirm/pageGate";
import { isStateConfirmPageEnabled } from "@/lib/stateConfirm/flag";
import { createStateConfirmStore } from "@/lib/stateConfirm/store";
import { readTokenParam } from "@/lib/stateConfirm/tokens";
import { ConfirmStateForm } from "./ConfirmStateForm";
import { PrivacyLink } from "./PrivacyLink";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string | string[] }>;
};

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: COPY.title,
    robots: {
      index: false,
      follow: false,
      nocache: true,
      googleBot: { index: false, follow: false },
    },
    other: {
      referrer: "no-referrer",
    },
  };
}

function PlainMessage({ message }: { message: string }) {
  return (
    <div className="mt-8">
      <p className="font-oswald text-base leading-relaxed">{message}</p>
      <div className="mt-6">
        <PrivacyLink />
      </div>
    </div>
  );
}

export default async function ConfirmStatePage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  enterConfirmStatePage({
    enabled: isStateConfirmPageEnabled(),
    locale,
    notFound,
  });

  const query = await searchParams;
  const token = readTokenParam(query.token);
  let body = <PlainMessage message={COPY.tokenRejected} />;

  if (token) {
    const status = await createStateConfirmStore().lookup(token);
    if (status === "missing" || status === "used") {
      body = <PlainMessage message={COPY.tokenRejected} />;
    } else {
      body = <ConfirmStateForm token={token} />;
    }
  }

  return (
    <main className="min-h-dvh bg-background px-4 py-12 text-foreground sm:px-6 sm:py-16">
      <div className="mx-auto w-full max-w-md">
        <p className="font-bebas text-4xl leading-none tracking-wide text-red">ALEF</p>
        <h1 className="mt-4 font-oswald text-3xl font-medium leading-tight sm:text-4xl">{COPY.title}</h1>
        {body}
      </div>
    </main>
  );
}
