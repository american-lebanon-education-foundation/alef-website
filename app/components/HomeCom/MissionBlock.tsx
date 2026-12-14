import AnimatedTitle from "../CommonCom/AnimatedTitle";
import { Link } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";

// English only. Other languages skip this block until a native translation exists.
const MISSION_HEADING = "Our Mission";
const MISSION_BODY =
    "The American Lebanon Education Foundation (ALEF) is an independent, non-partisan nonprofit. Our mission is to advocate for political, economic, and security reforms and to support Lebanon's sovereignty. We do this through independent research, public briefings for policymakers and civil society, outreach to the Lebanese diaspora, and open educational forums.";
const NONPROFIT_LINE =
    "ALEF is a registered 501(c)(3) nonprofit organization. EIN: 41-3957218. 445 Park Avenue, New York, NY 10022.";

export default function MissionBlock() {
    const locale = useLocale();
    const t = useTranslations("AlefProfilePage");

    if (locale !== "en") return null;

    return (
        <section className="relative py-12 md:py-24">
            <div className="w-full px-6 md:px-12 lg:px-24 mb-12">
                <div className="flex flex-col items-center justify-center gap-6 text-center max-w-4xl mx-auto">
                    <AnimatedTitle
                        as="h2"
                        text={MISSION_HEADING}
                        className="text-4xl md:text-6xl font-bold font-bebas text-foreground uppercase leading-none"
                    />
                    <p className="font-oswald text-base md:text-lg text-foreground/70 leading-relaxed">
                        {MISSION_BODY}
                    </p>
                </div>
            </div>

            <div className="px-6 md:px-12 lg:px-24 w-full">
                <div className="relative bg-blue border border-white/10 p-6 md:p-10 rounded-2xl md:rounded-3xl overflow-hidden shadow-xl max-w-[1400px] mx-auto">
                    <div className="absolute top-0 right-0 w-24 h-24 md:w-40 md:h-40 bg-white/5 rounded-bl-[60px] md:rounded-bl-[100px]"></div>
                    <div className="relative z-10">
                        <div className="mb-6 md:mb-8 text-center sm:text-left">
                            <h3 className="font-bebas text-2xl md:text-4xl text-white tracking-wide uppercase">
                                {t("whatWeDo.title")}
                            </h3>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                            {[0, 1, 2, 3].map((idx) => (
                                <div
                                    key={idx}
                                    className="p-5 md:p-6 bg-white/5 border border-white/10 rounded-xl md:rounded-2xl flex flex-col items-center sm:items-start text-center sm:text-left gap-4"
                                >
                                    <div className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-lg bg-linear-to-br from-red to-red/60 font-bebas text-xl md:text-2xl text-white shrink-0 shadow-md shadow-red/20">
                                        0{idx + 1}
                                    </div>
                                    <div>
                                        <h4 className="font-bebas text-xl md:text-2xl mb-2 text-white leading-tight">
                                            {t(`whatWeDo.items.${idx}.title`)}
                                        </h4>
                                        <p className="font-oswald text-sm text-white/70 leading-relaxed">
                                            {t(`whatWeDo.items.${idx}.desc`)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <p className="font-oswald text-sm md:text-base text-foreground/70 leading-relaxed text-center max-w-3xl mx-auto mt-10">
                    {NONPROFIT_LINE}
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
                    <Link
                        href="/alef-profile"
                        className="group relative bg-transparent border border-foreground/70 text-foreground px-8 py-3.5 text-sm font-bold tracking-[0.2em] uppercase font-oswald overflow-hidden transition-all hover:border-foreground isolate"
                    >
                        <span className="relative z-10 group-hover:text-background transition-colors duration-300">
                            About ALEF
                        </span>
                        <span className="absolute inset-0 bg-foreground transform scale-y-0 origin-top group-hover:scale-y-100 group-hover:origin-bottom transition-transform duration-500 ease-out -z-10" />
                    </Link>
                    <Link
                        href="/donate"
                        className="relative overflow-hidden bg-red text-white px-8 py-3.5 font-oswald font-bold tracking-[0.15em] uppercase text-sm transition-all hover:bg-[#c4151c] min-w-[200px] text-center"
                    >
                        Donate
                    </Link>
                </div>
            </div>
        </section>
    );
}
