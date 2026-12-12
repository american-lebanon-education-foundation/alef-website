import { buildNy174bDisclosure } from "@/lib/donateConfig";

// New York Executive Law Section 174-b disclosure for the donation block. Renders nothing
// until counsel and Ziad have approved it and the settings in lib/donateConfig.ts are
// filled in. The legal wording stays in English on every language page until counsel
// decides otherwise. Bold, 14 pixel type is larger than the ten point minimum.
export default function NyCharityDisclosure() {
    const text = buildNy174bDisclosure();
    if (!text) return null;
    return (
        <aside
            lang="en"
            dir="ltr"
            aria-label="New York charitable solicitation disclosure"
            className="max-w-2xl mx-auto w-full rounded-xl border border-foreground/10 bg-foreground/5 px-5 py-4 text-left"
        >
            <p className="font-oswald text-sm font-bold leading-relaxed text-foreground/80">{text}</p>
        </aside>
    );
}
