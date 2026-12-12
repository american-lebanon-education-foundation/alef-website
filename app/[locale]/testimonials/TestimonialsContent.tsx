import AnimatedTitle from "@/app/components/CommonCom/AnimatedTitle";
import { Link } from "@/i18n/routing";
import { TESTIMONIALS, TESTIMONIALS_COPY } from "@/lib/testimonials";

// DRAFT FOR ZIAD'S APPROVAL: the visible wording comes from lib/testimonials.ts.
export default function TestimonialsContent() {
    const copy = TESTIMONIALS_COPY;
    return (
        <div className="bg-theme-black min-h-screen flex flex-col relative overflow-hidden">
            <main className="relative z-10 grow pt-32 pb-24 px-4 md:px-8 lg:px-12 max-w-5xl mx-auto w-full text-center">
                <AnimatedTitle
                    text={copy.title}
                    className="text-6xl md:text-9xl font-bebas text-theme-white mb-6 justify-center flex"
                />
                <div className="h-1 w-32 bg-red-600 mx-auto mb-8"></div>
                <p className="font-oswald text-lg md:text-2xl text-theme-white/70 tracking-wide max-w-3xl mx-auto mb-16">
                    {copy.description}
                </p>

                {TESTIMONIALS.length > 0 && (
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16 text-left">
                        {TESTIMONIALS.map((item) => (
                            <li key={item.name + item.quote.slice(0, 24)} className="border border-white/10 bg-white/5 rounded-sm p-8">
                                <blockquote className="font-oswald text-lg text-theme-white/80 leading-relaxed">
                                    {item.quote}
                                </blockquote>
                                <p className="mt-6 font-bebas text-2xl tracking-wide text-theme-white">{item.name}</p>
                                {item.role && (
                                    <p className="font-oswald text-sm tracking-widest uppercase text-theme-white/50">{item.role}</p>
                                )}
                            </li>
                        ))}
                    </ul>
                )}

                <section className="border border-white/10 bg-white/5 rounded-sm p-10 max-w-3xl mx-auto">
                    <h2 className="font-bebas text-3xl md:text-4xl tracking-wide text-theme-white mb-4">{copy.inviteTitle}</h2>
                    <p className="font-oswald text-lg text-theme-white/70 leading-relaxed mb-8">{copy.inviteBody}</p>
                    <Link
                        href="/contact"
                        className="inline-block px-10 py-4 bg-red hover:bg-[#c4151c] text-white font-oswald font-bold tracking-widest uppercase transition-all rounded-sm"
                    >
                        {copy.inviteButton}
                    </Link>
                </section>
            </main>
        </div>
    );
}
