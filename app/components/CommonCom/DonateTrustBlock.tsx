import { useTranslations } from "next-intl";
import { ShieldCheck } from "lucide-react";
import { ORG_ADDRESS, ORG_EIN } from "@/lib/donateConfig";

// Compact trust block shown right under the frequency toggle on /donate, in all four
// languages. The EIN and address are fixed facts, so they are not translated. The wording
// comes from the DonatePage.trust messages.
export default function DonateTrustBlock() {
    const t = useTranslations("DonatePage.trust");
    return (
        <div className="max-w-3xl mx-auto w-full rounded-xl border border-foreground/10 bg-foreground/5 px-4 py-4 text-center">
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 font-oswald text-sm text-foreground/80">
                <span className="inline-flex items-center gap-2 font-semibold text-foreground">
                    <ShieldCheck className="w-4 h-4 text-red shrink-0" aria-hidden="true" />
                    {t("status")}
                </span>
                <span>
                    {t("einLabel")}: <span dir="ltr" className="font-semibold text-foreground">{ORG_EIN}</span>
                </span>
                <span dir="ltr">{ORG_ADDRESS}</span>
            </div>
            <p className="mt-2 font-oswald text-sm text-foreground/70 leading-relaxed">{t("deductible")}</p>
        </div>
    );
}
