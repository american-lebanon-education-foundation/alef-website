import type { ReactNode } from "react";
import AnimatedTitle from "@/app/components/CommonCom/AnimatedTitle";
import type { LegalBlock, LegalDocument } from "@/lib/legalContent";

// Shared layout for /privacy, /terms, and /sms-terms. It follows the same spacing, colors, and
// fonts as the FAQ page. Server component, no client JavaScript.
//
// Bold phrases are marked with double asterisks. A labeled link is stored as
// [label](https://...). Only https addresses become links. All other text is rendered as text.

const LABELED_LINK_SOURCE = "\\[([^\\]]+)\\]\\((https:\\/\\/[^\\s)]+)\\)";

function renderLinks(text: string, keyPrefix: string): ReactNode[] {
    const pattern = new RegExp(LABELED_LINK_SOURCE, "g");
    const nodes: ReactNode[] = [];
    let last = 0;
    let count = 0;
    for (const match of text.matchAll(pattern)) {
        const index = match.index ?? 0;
        if (index > last) nodes.push(text.slice(last, index));
        nodes.push(
            <a
                key={`${keyPrefix}-a${count}`}
                href={match[2]}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-red transition-colors"
            >
                {match[1]}
            </a>
        );
        count += 1;
        last = index + match[0].length;
    }
    if (last < text.length) nodes.push(text.slice(last));
    return nodes;
}

function renderInline(text: string): ReactNode[] {
    const nodes: ReactNode[] = [];
    text.split("**").forEach((part, i) => {
        const linked = renderLinks(part, String(i));
        if (i % 2 === 1) {
            nodes.push(
                <strong key={`b${i}`} className="font-semibold text-foreground">
                    {linked}
                </strong>
            );
        } else {
            nodes.push(...linked);
        }
    });
    return nodes;
}

function renderBlock(block: LegalBlock, index: number) {
    if (block.type === "p") {
        return (
            <p key={index} className="font-oswald text-lg text-foreground/80 leading-relaxed mb-4 whitespace-pre-line">
                {renderInline(block.text)}
            </p>
        );
    }
    if (block.type === "quote") {
        return (
            <blockquote key={index} className="border-s-4 border-foreground/30 ps-6 my-4">
                <p className="font-oswald text-lg text-foreground/80 leading-relaxed">
                    {renderInline(block.text)}
                </p>
            </blockquote>
        );
    }
    return (
        <ul key={index} className="list-disc ps-6 space-y-2 mb-4 font-oswald text-lg text-foreground/80 leading-relaxed">
            {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>{renderInline(item)}</li>
            ))}
        </ul>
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
                        {section.blocks.map((block, i) => renderBlock(block, i))}
                    </section>
                ))}
            </main>
        </div>
    );
}
