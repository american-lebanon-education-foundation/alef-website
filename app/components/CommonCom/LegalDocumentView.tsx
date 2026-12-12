import AnimatedTitle from "@/app/components/CommonCom/AnimatedTitle";
import type { LegalDocument } from "@/lib/legalContent";

// Shared layout for /privacy and /sms-terms. It follows the same spacing, colors, and
// fonts as the FAQ page. Server component, no client JavaScript.

// Legal Review's text marks bold phrases with double asterisks. This renders them as bold.
function renderInline(text: string) {
    return text.split("**").map((part, i) =>
        i % 2 === 1 ? <strong key={i} className="font-semibold text-foreground">{part}</strong> : part
    );
}

export default function LegalDocumentView({ doc }: { doc: LegalDocument }) {
    return (
        <div className="bg-background min-h-screen flex flex-col relative overflow-hidden">
            <main className="grow pt-32 pb-24 px-4 md:px-8 lg:px-12 max-w-4xl mx-auto w-full z-10 relative">
                <div className="mb-16 text-center">
                    <AnimatedTitle
                        text={doc.title}
                        className="text-5xl mb-4 md:text-7xl font-bold font-bebas text-foreground uppercase leading-none justify-center flex"
                    />
                    {doc.lastUpdated && (
                        <p className="font-oswald text-sm tracking-widest uppercase text-foreground/60">
                            {doc.lastUpdated}
                        </p>
                    )}
                </div>

                {doc.intro.map((text, i) => (
                    <p key={i} className="font-oswald text-lg text-foreground/80 leading-relaxed mb-6">
                        {renderInline(text)}
                    </p>
                ))}

                <nav aria-label={doc.title} className="mb-12">
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
                        {doc.sections.map((section) => (
                            <li key={section.id}>
                                <a
                                    href={`#${section.id}`}
                                    className="font-oswald text-sm tracking-wide uppercase text-foreground/60 hover:text-red transition-colors"
                                >
                                    {section.heading}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>

                {doc.sections.map((section) => (
                    <section key={section.id} id={section.id} className="mb-10 scroll-mt-32">
                        <h2 className="font-bebas text-3xl md:text-4xl tracking-wide text-foreground mb-4">
                            {section.heading}
                        </h2>
                        {section.blocks.map((block, i) =>
                            block.type === "p" ? (
                                <p key={i} className="font-oswald text-lg text-foreground/80 leading-relaxed mb-4 whitespace-pre-line">
                                    {renderInline(block.text)}
                                </p>
                            ) : (
                                <ul key={i} className="list-disc ps-6 space-y-2 mb-4 font-oswald text-lg text-foreground/80 leading-relaxed">
                                    {block.items.map((item, j) => (
                                        <li key={j}>{renderInline(item)}</li>
                                    ))}
                                </ul>
                            )
                        )}
                    </section>
                ))}
            </main>
        </div>
    );
}
