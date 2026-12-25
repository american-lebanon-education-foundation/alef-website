"use client";

import { useState, useMemo, useCallback } from "react";
import SkeletonImage from "@/app/components/CommonCom/SkeletonImage";
import { Star } from 'lucide-react';
import FilterBar from "@/app/components/CommonCom/FilterBar";
import { urlFor } from '@/sanity/lib/image';
import { useTranslations, useLocale } from "next-intl";
import { SanityImageSource } from "@sanity/image-url/lib/types/types";

type LocalizedField = string | Record<string, string> | null;

interface Author {
    _id: string;
    name?: LocalizedField;
    discloseName?: boolean;
    category?: 'officer' | 'director' | 'advisor' | 'developmentDirector' | 'blogAuthor';
    position?: LocalizedField;
    description?: LocalizedField;
    bio?: LocalizedField;
    image?: SanityImageSource;
}

interface ExpertsFeedProps {
    initialActivists: Author[];
}

export default function ExpertsFeed({ initialActivists }: ExpertsFeedProps) {
    const t = useTranslations('ExpertsCornerPage');
    const locale = useLocale();
    const [searchQuery, setSearchQuery] = useState("");
    const [categoryFilter, setCategoryFilter] = useState<"All" | "Officers" | "Directors" | "Expert Advisors" | "Development Directors">("All");

    const categoryLabels: Record<string, string> = {
        "All": t('filters.all'),
        "Officers": t('filters.officers'),
        "Directors": t('filters.directors'),
        "Expert Advisors": t('filters.advisors'),
        "Development Directors": t('filters.developmentDirectors')
    };

    const getString = useCallback((val: string | Record<string, string> | null | undefined) => {
        if (!val) return "";
        if (typeof val === 'string') return val;
        // Prioritize current locale, then fallback to English or others
        return val[locale] || val.en || val.ar || val.fr || val.es || val.pt || "";
    }, [locale]);

    const filteredActivists = useMemo(() => {
        return initialActivists.filter(a => {
            const name = getString(a.name);
            const position = getString(a.position);
            const description = getString(a.description);
            const bio = getString(a.bio);

            const matchesSearch = name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                position.toLowerCase().includes(searchQuery.toLowerCase()) ||
                description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                bio.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesSearch;
        });
    }, [initialActivists, searchQuery, getString]);

    const officers = filteredActivists.filter(a => a.category === 'officer');
    const directors = filteredActivists.filter(a => a.category === 'director');
    const advisors = filteredActivists.filter(a => a.category === 'advisor');
    const developmentDirectors = filteredActivists.filter(a => a.category === 'developmentDirector');

    const showOfficers = (categoryFilter === "All" || categoryFilter === "Officers") && officers.length > 0;
    const showDirectors = (categoryFilter === "All" || categoryFilter === "Directors") && directors.length > 0;
    const showAdvisors = (categoryFilter === "All" || categoryFilter === "Expert Advisors") && advisors.length > 0;
    const showDevelopmentDirectors = (categoryFilter === "All" || categoryFilter === "Development Directors") && developmentDirectors.length > 0;
    const firstPortraitId = [
        ...(showOfficers ? officers : []),
        ...(showDirectors ? directors : []),
        ...(showAdvisors ? advisors : []),
        ...(showDevelopmentDirectors ? developmentDirectors : []),
    ].find((person) => person.image)?._id;

    const highlightText = (text: string, query: string) => {
        if (!query || !text) return text;

        const parts = text.split(new RegExp(`(${query})`, "gi"));
        return parts.map((part, index) =>
            part.toLowerCase() === query.toLowerCase() ? (
                <span key={index} className="bg-red/70 text-white rounded px-0.5">
                    {part}
                </span>
            ) : (
                part
            )
        );
    };

    const handleTabChange = (label: string) => {
        const key = Object.keys(categoryLabels).find(k => categoryLabels[k] === label);
        if (key) setCategoryFilter(key as "All" | "Officers" | "Directors" | "Expert Advisors" | "Development Directors");
    };

    return (
        <>
            {/* Filters Row */}
            <FilterBar
                tabs={Object.values(categoryLabels)}
                activeTab={categoryLabels[categoryFilter]}
                onTabChange={handleTabChange}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                searchPlaceholder={t('filters.searchPlaceholder')}
            />

            {/* Section 1: ALEF Officers */}
            {showOfficers && (
                <section className="mb-24">
                    <div className="flex items-center gap-4 mb-10">
                        <span className="h-px bg-foreground/30 w-12"></span>
                        <h2 className="text-3xl font-bebas text-foreground tracking-wide">{t('sections.officers')}</h2>
                        <span className="h-px bg-foreground/30 grow"></span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {officers.map((officer: Author) => (
                            <div key={officer._id} className="bg-blue border border-light-blue p-6 rounded-sm transition-transform duration-300 group">
                                <div className="w-full aspect-4/5 bg-black/30 mb-6 rounded-sm relative overflow-hidden flex items-center justify-center bg-linear-to-b from-white/5 to-transparent">
                                    {officer.image ? (
                                        <SkeletonImage
                                            src={urlFor(officer.image).width(400).height(500).url()}
                                            alt={officer.discloseName === true ? (getString(officer.name) || 'Officer') : 'Officer'}
                                            fill
                                            sizes="(max-width: 768px) 100vw, 25vw"
                                            className="object-cover"
                                            priority={officer._id === firstPortraitId}
                                        />
                                    ) : (
                                        <SkeletonImage
                                            src="/home/default-avatar.svg"
                                            alt="Default Avatar"
                                            fill
                                            className="object-contain p-12 opacity-20"
                                        />
                                    )}
                                </div>
                                <h3 className="text-2xl font-bebas text-white mb-2 transition-colors">
                                    {officer.discloseName === true ? (
                                        highlightText(getString(officer.name) || "", searchQuery)
                                    ) : (
                                        <Star className="w-6 h-6 fill-white inline-block" />
                                    )}
                                </h3>
                                {officer.position && (
                                    <p className="font-oswald text-white/70 text-sm tracking-wide uppercase">
                                        {highlightText(getString(officer.position), searchQuery)}
                                    </p>
                                )}
                                {getString(officer.bio) && (
                                    <p className="font-oswald text-white/80 text-sm leading-relaxed mt-3">
                                        {highlightText(getString(officer.bio), searchQuery)}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Section 2: ALEF Directors */}
            {showDirectors && (
                <section className="mb-24">
                    <div className="flex items-center gap-4 mb-10">
                        <span className="h-px bg-foreground/30 w-12"></span>
                        <h2 className="text-3xl font-bebas text-foreground tracking-wide">{t('sections.directors')}</h2>
                        <span className="h-px bg-foreground/30 grow"></span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {directors.map((director: Author) => (
                            <div key={director._id} className="bg-blue border border-light-blue p-6 rounded-sm transition-colors duration-300 flex flex-col items-center text-center h-full">
                                <div className="w-full aspect-4/5 bg-black/30 mb-6 rounded-sm relative overflow-hidden flex items-center justify-center bg-linear-to-b from-white/5 to-transparent shrink-0">
                                    {director.image ? (
                                        <SkeletonImage
                                            src={urlFor(director.image).width(400).height(500).url()}
                                            alt={director.discloseName === true ? (getString(director.name) || 'Director') : 'Director'}
                                            fill
                                            sizes="(max-width: 768px) 100vw, 25vw"
                                            className="object-cover"
                                            priority={director._id === firstPortraitId}
                                        />
                                    ) : (
                                        <SkeletonImage
                                            src="/home/default-avatar.svg"
                                            alt="Default Avatar"
                                            fill
                                            className="object-contain p-12 opacity-20"
                                        />
                                    )}
                                </div>
                                <h3 className="text-lg font-bebas text-white mb-3 tracking-wide">
                                    {director.discloseName === true ? (
                                        highlightText(getString(director.name) || "", searchQuery)
                                    ) : (
                                        <Star className="w-6 h-6 fill-white inline-block" />
                                    )}
                                </h3>
                                <p className="font-oswald text-white/70 text-sm leading-relaxed">
                                    {highlightText(getString(director.description) || getString(director.position) || "", searchQuery)}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Section 3: ALEF Expert Advisors */}
            {showAdvisors && (
                <section className="mb-24">
                    <div className="flex items-center gap-4 mb-10">
                        <span className="h-px bg-foreground/30 w-12"></span>
                        <h2 className="text-3xl font-bebas text-foreground tracking-wide">{t('sections.advisors')}</h2>
                        <span className="h-px bg-foreground/30 grow"></span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {advisors.map((advisor: Author) => (
                            <div key={advisor._id} className="bg-blue border border-light-blue p-6 rounded-sm transition-colors duration-300 flex flex-col items-center text-center h-full">
                                <div className="w-full aspect-4/5 bg-black/30 mb-6 rounded-sm relative overflow-hidden flex items-center justify-center bg-linear-to-b from-white/5 to-transparent shrink-0">
                                    {advisor.image ? (
                                        <SkeletonImage
                                            src={urlFor(advisor.image).width(400).height(500).url()}
                                            alt={advisor.discloseName === true ? (getString(advisor.name) || 'Advisor') : 'Advisor'}
                                            fill
                                            sizes="(max-width: 768px) 100vw, 25vw"
                                            className="object-cover"
                                            priority={advisor._id === firstPortraitId}
                                        />
                                    ) : (
                                        <SkeletonImage
                                            src="/home/default-avatar.svg"
                                            alt="Default Avatar"
                                            fill
                                            className="object-contain p-12 opacity-20"
                                        />
                                    )}
                                </div>
                                <h3 className="text-lg font-bebas text-white mb-3 tracking-wide">
                                    {advisor.discloseName === true ? (
                                        highlightText(getString(advisor.name) || "", searchQuery)
                                    ) : (
                                        <Star className="w-6 h-6 fill-white inline-block" />
                                    )}
                                </h3>
                                <p className="font-oswald text-white/70 text-sm leading-relaxed">
                                    {highlightText(getString(advisor.description) || getString(advisor.position) || "", searchQuery)}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Section 4: ALEF Development Directors */}
            {showDevelopmentDirectors && (
                <section className="mb-24">
                    <div className="flex items-center gap-4 mb-10">
                        <span className="h-px bg-foreground/30 w-12"></span>
                        <h2 className="text-3xl font-bebas text-foreground tracking-wide">{t('sections.developmentDirectors')}</h2>
                        <span className="h-px bg-foreground/30 grow"></span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {developmentDirectors.map((devDirector: Author) => (
                            <div key={devDirector._id} className="bg-blue border border-light-blue p-6 rounded-sm transition-colors duration-300 flex flex-col items-center text-center h-full">
                                <div className="w-full aspect-4/5 bg-black/30 mb-6 rounded-sm relative overflow-hidden flex items-center justify-center bg-linear-to-b from-white/5 to-transparent shrink-0">
                                    {devDirector.image ? (
                                        <SkeletonImage
                                            src={urlFor(devDirector.image).width(400).height(500).url()}
                                            alt={devDirector.discloseName === true ? (getString(devDirector.name) || 'Development Director') : 'Development Director'}
                                            fill
                                            sizes="(max-width: 768px) 100vw, 25vw"
                                            className="object-cover"
                                            priority={devDirector._id === firstPortraitId}
                                        />
                                    ) : (
                                        <SkeletonImage
                                            src="/home/default-avatar.svg"
                                            alt="Default Avatar"
                                            fill
                                            className="object-contain p-12 opacity-20"
                                        />
                                    )}
                                </div>
                                <h3 className="text-lg font-bebas text-white mb-3 tracking-wide">
                                    {devDirector.discloseName === true ? (
                                        highlightText(getString(devDirector.name) || "", searchQuery)
                                    ) : (
                                        <Star className="w-6 h-6 fill-white inline-block" />
                                    )}
                                </h3>
                                <p className="font-oswald text-white/70 text-sm leading-relaxed">
                                    {highlightText(getString(devDirector.description) || getString(devDirector.position) || "", searchQuery)}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* No Results Message */}
            {filteredActivists.length === 0 && (
                <div className="col-span-full text-center py-20 bg-blue/50 rounded-lg border border-white/5">
                    <div className="flex flex-col items-center gap-4">
                        <p className="text-foreground/60 text-xl font-oswald tracking-widest uppercase">
                            {t('filters.noResults')} &quot;{searchQuery}&quot;
                        </p>
                        <button
                            onClick={() => {
                                setCategoryFilter("All");
                                setSearchQuery("");
                            }}
                            className="text-red font-oswald text-sm underline underline-offset-4 hover:text-white transition-colors"
                        >
                            {t('filters.clear')}
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}