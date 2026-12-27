"use client";


import { useEffect, useState, type MouseEvent } from "react";
import { Skeleton } from "../CommonCom/SkeletonImage";
import { useTranslations } from "next-intl";
import Image from "next/image";

export default function Hero() {
    const t = useTranslations('Hero');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isModalVideoLoaded, setIsModalVideoLoaded] = useState(false);

    const scrollToJoin = (e: MouseEvent) => {
        e.preventDefault();
        const joinSection = document.getElementById('join-us');
        if (joinSection) {
            joinSection.scrollIntoView({ behavior: 'smooth' });
        }
    };

    // Lock body scroll when modal is open: use class toggle to avoid forced reflow
    useEffect(() => {
        if (isModalOpen) {
            document.body.classList.add('overflow-hidden');
        } else {
            document.body.classList.remove('overflow-hidden');
        }
        return () => {
            document.body.classList.remove('overflow-hidden');
            setIsModalVideoLoaded(false); // Reset modal video loading state on close
        };
    }, [isModalOpen]);

    return (
        <section className="relative flex flex-col bg-[#08142b] text-white">
            {/* Unobstructed 16:9 title card. Navbar is fixed, so pad below it. */}
            <div className="w-full px-4 sm:px-6 md:px-8 pt-20 md:pt-24 pb-6 md:pb-8">
                <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    aria-label={t('watchVideo')}
                    className="relative mx-auto block aspect-video w-full max-w-6xl cursor-pointer overflow-hidden bg-[#08142b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                    <Image
                        src="/home/hero-poster-v3.webp"
                        alt="America Stands With Lebanon"
                        width={1920}
                        height={1080}
                        priority
                        sizes="(max-width: 1152px) 100vw, 1152px"
                        className="h-full w-full object-contain"
                    />
                </button>
            </div>

            {/* CTAs and semantic H1 sit fully below the title card */}
            <div className="w-full bg-[#08142b] px-6 pb-14 pt-4 md:px-12 md:pb-20 md:pt-6 lg:px-24">
                <div className="hero-content mx-auto flex w-full max-w-4xl flex-col items-center text-center">
                    <div className="flex w-full flex-col items-center justify-center gap-5 sm:flex-row sm:flex-wrap">
                        <button onClick={scrollToJoin} className="group bg-red hover:bg-[#c4151c] px-8 py-3 text-sm font-semibold transition-all shadow-lg shadow-red-900/30 flex items-center justify-center gap-3 w-full sm:w-auto uppercase tracking-widest rounded-none font-oswald cursor-pointer text-white">
                            {t('joinUs')}
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </button>

                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="relative overflow-hidden group border border-white px-8 py-3 text-sm font-medium transition-all backdrop-blur-sm w-full sm:w-auto justify-center uppercase tracking-widest rounded-none font-oswald flex items-center gap-3 hover:text-black text-white isolate cursor-pointer"
                        >
                            <span className="absolute inset-0 bg-white transition-transform duration-500 ease-out origin-top scale-y-0 group-hover:origin-bottom group-hover:scale-y-100 -z-10" />
                            <span className="relative z-10 flex items-center gap-3 cursor-pointer">
                                {t('watchVideo')}
                                <PlayCircleIcon className="w-5 h-5" />
                            </span>
                        </button>
                    </div>

                    <h1
                        className="mt-10 text-4xl font-bold uppercase tracking-wide font-bebas md:mt-12 md:text-8xl"
                        dangerouslySetInnerHTML={{ __html: t.raw('title') }}
                    />

                    <p className="mt-3 text-base leading-relaxed font-oswald md:text-2xl">
                        {t('subtitle')} <br />
                        <span>{t('tagline')}</span>
                    </p>
                </div>
            </div>

            {/* Video Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/95 backdrop-blur-xl p-4 sm:p-8 animate-in fade-in duration-300">
                    <button
                        onClick={() => setIsModalOpen(false)}
                        className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors p-2 z-10"
                    >
                        <CloseIcon className="w-8 h-8" />
                    </button>

                    <div
                        className="relative w-full max-w-6xl aspect-video rounded-xl overflow-hidden border border-white/10 shadow-2xl bg-black"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {!isModalVideoLoaded && <Skeleton className="absolute inset-0 w-full h-full z-20" />}
                        <video
                            className={`w-full h-full object-contain transition-opacity duration-500 ${isModalVideoLoaded ? 'opacity-100' : 'opacity-0'}`}
                            controls
                            autoPlay
                            playsInline
                            poster="/home/hero-detailed-poster-v3.webp"
                            onLoadedData={() => setIsModalVideoLoaded(true)}
                        >
                            <source src="/home/hero-detailed-video-v2.mp4" type="video/mp4" />
                            Your browser does not support the video tag.
                        </video>
                    </div>

                    {/* Backdrop click to close */}
                    <div className="absolute inset-0 -z-10" onClick={() => setIsModalOpen(false)} />
                </div>
            )}
        </section>
    );
}

function ArrowRight({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
        </svg>
    );
}

function PlayCircleIcon({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <circle cx="12" cy="12" r="10" />
            <polygon points="10 8 16 12 10 16 10 8" fill="currentColor" stroke="none" />
            <polygon points="10 8 16 12 10 16 10 8" stroke="currentColor" fill="none" />
        </svg>
    );
}

function CloseIcon({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
    );
}
