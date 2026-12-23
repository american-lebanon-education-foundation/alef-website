import AnimatedTitle from "@/app/components/CommonCom/AnimatedTitle";
import MediaFeed from "@/app/components/Media/MediaFeed";
import SubmitMedia from "@/app/components/Media/SubmitMedia";
import { client } from "@/sanity/lib/client";
import { getTranslations, getLocale } from "next-intl/server";

export default async function ShortsPage() {
    const locale = await getLocale();
    const query = `*[_type == "short"] | order(publishedAt desc) {
        _id,
        "title": coalesce(title[$locale], title.en, title),
        "slug": slug.current,
        videoUrl,
        platform,
        thumbnail,
        publishedAt
    }`;

    // Fetch data server-side
    const shorts = await client.fetch(query, { locale });
    const t = await getTranslations("ShortsPage");

    return (
        <main className="min-h-screen w-full bg-background pt-32 pb-20 px-4 md:px-8 relative overflow-hidden">
            <div className="fixed inset-0 pointer-events-none opacity-[0.03]"
                style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, #ffffff 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
            </div>

            <div className="max-w-7xl mx-auto flex flex-col items-center relative z-10">

                {/* Header Section */}
                <div className="text-center mb-16">
                    <div className="flex items-center justify-center gap-2 text-foreground/60 font-oswald text-xs tracking-[0.3em] mb-4">
                        <span className="w-1.5 h-1.5 bg-red rounded-full"></span>
                        {t("subtitle")}
                    </div>

                    <AnimatedTitle
                        text={t("title")}
                        className="text-5xl mb-4 md:text-7xl lg:text-8xl font-bold font-bebas text-foreground uppercase leading-none"
                    />
                </div>

                <div className="w-full">
                    <MediaFeed items={shorts || []} type="short" />
                </div>
                
                <div className="w-full">
                    <SubmitMedia type="short" />
                </div>

            </div>
        </main>
    );
}