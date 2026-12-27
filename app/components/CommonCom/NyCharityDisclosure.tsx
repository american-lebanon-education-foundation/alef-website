"use client";

import { useTranslations } from "next-intl";
import { NY_CHARITIES_BUREAU_URL } from "@/lib/donateConfig";

// New York Executive Law Section 174-b disclosure for /donate. Shown in every locale
// through DonatePage.nyDisclosure. The Charities Bureau URL, phone number, and
// street address stay in their official English form.
export default function NyCharityDisclosure() {
    const t = useTranslations("DonatePage.nyDisclosure");
    return (
        <aside
            aria-label={t("ariaLabel")}
            className="max-w-3xl mx-auto w-full rounded-xl border border-foreground/10 bg-foreground/5 px-5 py-4 text-center sm:text-left"
        >
            <p className="font-oswald text-sm font-bold leading-relaxed text-foreground/80">
                {t.rich("text", {
                    address: (chunks) => (
                        <span dir="ltr" className="inline-block">
                            {chunks}
                        </span>
                    ),
                    phone: (chunks) => (
                        <span dir="ltr" className="inline-block">
                            {chunks}
                        </span>
                    ),
                    link: (chunks) => (
                        <a
                            href={NY_CHARITIES_BUREAU_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            dir="ltr"
                            className="font-bold underline underline-offset-2 text-foreground hover:text-red"
                        >
                            {chunks}
                        </a>
                    ),
                })}
            </p>
        </aside>
    );
}
