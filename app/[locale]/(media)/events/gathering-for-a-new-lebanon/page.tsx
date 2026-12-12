"use client";

import SkeletonImage from "@/app/components/CommonCom/SkeletonImage";
import { Calendar, MapPin, Clock, Mic, X, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";

const EVENT_1_GALLERY_IMAGES = Array.from(
    { length: 27 },
    (_, i) => `/events/Event_1/Event_1_Img_${i + 1}.jpg`
);

export default function GatheringForNewLebanonPage() {
    const t = useTranslations("EventsPage");
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const currentGalleryIndex = selectedImage ? EVENT_1_GALLERY_IMAGES.indexOf(selectedImage) : -1;
    const isGalleryImage = currentGalleryIndex !== -1;

    const handlePrevImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!isGalleryImage) return;
        const prevIndex = (currentGalleryIndex - 1 + EVENT_1_GALLERY_IMAGES.length) % EVENT_1_GALLERY_IMAGES.length;
        setSelectedImage(EVENT_1_GALLERY_IMAGES[prevIndex]);
    };

    const handleNextImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!isGalleryImage) return;
        const nextIndex = (currentGalleryIndex + 1) % EVENT_1_GALLERY_IMAGES.length;
        setSelectedImage(EVENT_1_GALLERY_IMAGES[nextIndex]);
    };

    const eventSchema = {
        "@context": "https://schema.org",
        "@type": "Event",
        "name": t("hero.titlePart1") + " " + t("hero.titlePart2"),
        "startDate": "2026-04-14T18:00:00-04:00",
        "endDate": "2026-04-14T22:00:00-04:00",
        "eventStatus": "https://schema.org/EventScheduled",
        "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
        "location": {
            "@type": "Place",
            "name": t("hero.venueName") || "Yara Restaurant",
            "address": {
                "@type": "PostalAddress",
                "streetAddress": "319 East 53rd Street",
                "addressLocality": "New York",
                "addressRegion": "NY",
                "postalCode": "10022",
                "addressCountry": "US"
            }
        },
        "image": [
            "https://www.usalef.org/events/Event_1/Event_Image.jpg"
        ],
        "description": t("hero.descriptionPart1") + " " + t("hero.descriptionPart2"),
        "organizer": {
            "@type": "Organization",
            "name": "American Lebanon Education Foundation (ALEF)",
            "url": "https://www.usalef.org"
        },
        "performer": [
            {
                "@type": "Person",
                "name": t("gathering.speaker")
            },
            {
                "@type": "Person",
                "name": t("speakers.list.camille.name")
            },
            {
                "@type": "Person",
                "name": t("speakers.list.bruce.name")
            },
            {
                "@type": "Person",
                "name": t("speakers.list.amir.name")
            }
        ],
        "isAccessibleForFree": false,
        "offers": {
            "@type": "Offer",
            "url": "https://www.usalef.org/events/gathering-for-a-new-lebanon",
            "price": "150",
            "priceCurrency": "USD",
            "availability": "https://schema.org/SoldOut",
            "validFrom": "2026-03-01T00:00:00-05:00"
        }
    };

    return (
        <main className="min-h-screen bg-background pt-32 pb-24 px-6 md:px-12 lg:px-24 flex flex-col items-center">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(eventSchema) }}
            />
            {/* EVENT HERO (Full-bleed Background matching Event 2) */}
            <div className="w-full max-w-7xl mx-auto mb-20">
                <div className="w-full bg-blue text-white relative overflow-hidden border border-white/15 rounded-xl shadow-2xl transition-all group">
                    {/* Full Card Background Image with Smooth Gradient Overlay */}
                    <div className="absolute inset-0 z-0 bg-blue overflow-hidden pointer-events-none">
                        <div className="w-full h-full relative transform transition-transform duration-1000 ease-out group-hover:scale-105">
                            <Image
                                src="/events/Event_1/Event_Image.jpg"
                                alt="ALEF Event"
                                fill
                                className="object-cover object-center opacity-45 transition-opacity duration-700"
                                priority
                            />
                        </div>
                        <div className="absolute inset-0 bg-linear-to-r from-blue via-blue/85 to-blue/25 pointer-events-none" />
                    </div>

                    {/* Content Side over Background */}
                    <div className="relative z-10 px-6 py-10 sm:px-10 sm:py-12 md:p-16 flex flex-col items-start space-y-6 md:space-y-7 max-w-4xl w-full">
                        {/* Title & Description */}
                        <div>
                            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bebas text-white tracking-wide leading-none">
                                {t("hero.titlePart1")} <span className="text-red">{t("hero.titlePart2")}</span>
                            </h1>
                            <p className="font-oswald text-white/85 text-sm sm:text-base md:text-lg leading-relaxed mt-3 max-w-2xl">
                                {t("hero.descriptionPart1")} <span className="text-white font-medium">{t("hero.descriptionPart2")}</span>.
                            </p>
                        </div>

                        {/* Logistics Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl pt-2">
                            <div className="flex items-start gap-3.5 bg-white/5 border border-white/10 p-4 rounded-sm">
                                <Calendar className="w-5 h-5 text-white shrink-0 mt-0.5 opacity-80" />
                                <div>
                                    <span className="block font-bebas text-xl text-white leading-tight">{t("hero.date")}</span>
                                    <span className="block font-oswald text-xs text-white/60 uppercase tracking-widest mt-0.5">{t("hero.calendarNote")}</span>
                                </div>
                            </div>

                            <div className="flex items-start gap-3.5 bg-white/5 border border-white/10 p-4 rounded-sm">
                                <Clock className="w-5 h-5 text-white shrink-0 mt-0.5 opacity-80" />
                                <div>
                                    <span className="block font-bebas text-xl text-white leading-tight">{t("hero.reception")}</span>
                                    <span className="block font-bebas text-xl text-white leading-tight">{t("hero.dinner")}</span>
                                </div>
                            </div>

                            <div className="flex items-start gap-3.5 bg-white/5 border border-white/10 p-4 rounded-sm sm:col-span-2">
                                <MapPin className="w-5 h-5 text-white shrink-0 mt-0.5 opacity-80" />
                                <div>
                                    <span className="block font-bebas text-xl text-white leading-tight">{t("hero.venueName")}</span>
                                    <span className="block font-oswald text-xs text-white/70 tracking-wider uppercase mt-0.5">{t("hero.venueAddress")}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* EVENT MESSAGE */}
            <div className="w-full max-w-5xl mx-auto mb-24 px-4">
                <div className="bg-blue border border-white/10 p-8 md:p-12 lg:p-16 rounded-sm shadow-2xl relative">
                    <h3 className="font-bebas text-3xl md:text-5xl text-white mb-10 tracking-widest text-center leading-tight">
                        {t("gathering.orgName")} <br />
                        <span className="text-red">{t("gathering.dinnerTitle")}</span> <br />
                        <span className="text-white/50 mr-2">~</span> <span className="text-white">{t("gathering.speaker")}</span>
                    </h3>

                    <div className="space-y-6 font-oswald text-white/70 text-lg md:text-xl leading-relaxed text-justify md:text-left">
                        <p>{t("gathering.p1")}</p>
                        <p>{t("gathering.p2")}</p>
                        <p>{t("gathering.p3")}</p>
                        <p>{t("gathering.p4")}</p>

                        <div className="border-l-4 border-red pl-5 py-3 mt-8 bg-red/5 rounded-r-sm">
                            <p className="text-white tracking-wide text-xl font-medium">{t("gathering.cta")}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* FEATURED SPEAKERS SECTION */}
            <div className="w-full max-w-6xl mx-auto mb-24 reveal-anim">
                <div className="text-center mb-12">
                    <h3 className="font-bebas text-4xl lg:text-5xl text-foreground mb-4 uppercase">{t("gathering.featuredSpeakers")}</h3>
                    <div className="flex items-center justify-center gap-4 text-foreground/60 font-oswald text-sm uppercase tracking-widest">
                        <span className="h-px w-12 bg-foreground/20"></span>
                        <span>{t("gathering.eventRoster")}</span>
                        <span className="h-px w-12 bg-foreground/20"></span>
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    <div className="md:col-span-2 bg-blue border border-white/10 p-8 rounded-sm shadow-xl relative flex flex-col items-center text-center">
                        <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-red shadow-lg shadow-red/20 mb-6">
                            <Image src="/events/Event_1/Camille_Chamoun.jpeg" alt="Camille Chamoun" width={96} height={96} className="w-full h-full object-cover object-top" />
                        </div>
                        <h4 className="font-bebas text-3xl text-white mb-2">{t("speakers.list.camille.name")}</h4>
                        <div className="text-red font-oswald uppercase tracking-widest text-sm mb-4">{t("speakers.list.camille.title")}</div>
                        <p className="font-oswald text-white/70 text-lg leading-relaxed grow">{t("speakers.list.camille.desc")}</p>
                    </div>

                    <div className="bg-blue border border-white/10 p-8 rounded-sm shadow-xl relative flex flex-col items-center text-center">
                        <div className="w-16 h-16 bg-red rounded-full flex items-center justify-center text-white mb-6">
                            <Mic className="w-8 h-8" />
                        </div>
                        <h4 className="font-bebas text-3xl text-white mb-2">{t("speakers.list.bruce.name")}</h4>
                        <div className="text-red font-oswald uppercase tracking-widest text-sm mb-4">{t("speakers.list.bruce.title")}</div>
                        <p className="font-oswald text-white/70 text-lg leading-relaxed grow">{t("speakers.list.bruce.desc")}</p>
                    </div>

                    <div className="bg-blue border border-white/10 p-8 rounded-sm shadow-xl relative flex flex-col items-center text-center">
                        <div className="w-16 h-16 bg-red rounded-full flex items-center justify-center text-white mb-6">
                            <Mic className="w-8 h-8" />
                        </div>
                        <h4 className="font-bebas text-3xl text-white mb-2">{t("speakers.list.amir.name")}</h4>
                        <div className="text-red font-oswald uppercase tracking-widest text-sm mb-4">{t("speakers.list.amir.title")}</div>
                        <p className="font-oswald text-white/70 text-lg leading-relaxed grow">{t("speakers.list.amir.desc")}</p>
                    </div>
                </div>
            </div>


            {/* EVENT VIDEO */}
            <div id="media" className="w-full max-w-5xl mx-auto mb-24 px-4 text-center">
                <h4 className="font-bebas text-3xl md:text-4xl text-foreground mb-8 uppercase">{t("gathering.eventVideo")}</h4>
                <div className="relative overflow-hidden border border-foreground/10 bg-black aspect-video flex-col justify-center text-center shadow-2xl">
                    <video
                        className="w-full h-full object-cover"
                        controls
                        preload="metadata"
                        poster="/events/Event_1/Event_Image.jpg"
                        src="https://www.dropbox.com/scl/fi/wveuqjjib4wkeywopt9sk/ALEF-Inaugural-Dinner.mp4?rlkey=6sfjvhx3s58ht2hcv044emyrd&e=1&st=z028hcou&bmus=1&raw=1"
                    >
                        Your browser does not support the video tag.
                    </video>
                </div>
            </div>

            {/* PHOTOS GRID */}
            <div className="w-full max-w-7xl mx-auto mb-24 px-4">
                <h4 className="font-bebas text-3xl md:text-4xl text-foreground mb-8 uppercase text-center">{t("gathering.photoGallery")}</h4>
                <div className="grid grid-cols-2 gap-4 auto-rows-[250px] md:auto-rows-[350px] grid-flow-dense">
                    {[...Array(27)].map((_, i) => {
                        let spanClasses = "col-span-1 row-span-1";
                        // Creates repeating patterns:
                        // 1. Right large, left stack
                        // 2. Left large, right stack
                        // 3. Normal 2x2
                        if (i % 8 === 1) {
                            spanClasses = "col-span-1 row-span-2";
                        } else if (i % 8 === 3) {
                            spanClasses = "col-span-1 row-span-2";
                        }

                        const imgSrc = `/events/Event_1/Event_1_Img_${i + 1}.jpg`;
                        return (
                            <div 
                                key={i} 
                                className={`relative overflow-hidden bg-black shadow-lg cursor-pointer group ${spanClasses}`}
                                onClick={() => setSelectedImage(imgSrc)}
                            >
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors z-10 duration-300 pointer-events-none"></div>
                                <SkeletonImage
                                    src={imgSrc}
                                    alt={`Event Photo ${i + 1}`}
                                    width={800}
                                    height={800}
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* BACK TO EVENTS BUTTON */}
            <div className="flex justify-center mt-12 relative z-10 w-full">
                <Link href="/events">
                    <button className="group relative bg-transparent border border-foreground/70 text-foreground px-12 py-4 text-sm font-bold tracking-[0.2em] uppercase font-oswald overflow-hidden transition-all hover:border-foreground/50 isolate cursor-pointer">
                        <span className="relative z-10 group-hover:text-background transition-colors duration-300">{t("gathering.backToEvents")}</span>
                        <div className="absolute inset-0 bg-foreground transform scale-y-0 origin-top group-hover:scale-y-100 group-hover:origin-bottom transition-transform duration-500 ease-out -z-10"></div>
                    </button>
                </Link>
            </div>

            {/* FULL SCREEN IMAGE MODAL */}
            {selectedImage && (
                <div 
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm p-4 md:p-12 cursor-pointer" 
                    onClick={() => setSelectedImage(null)}
                    style={{ animation: 'modalFadeIn 0.3s ease-out forwards' }}
                >
                    <style>{`
                        @keyframes modalFadeIn {
                            from { opacity: 0; }
                            to { opacity: 1; }
                        }
                        @keyframes modalImageZoom {
                            from { opacity: 0; transform: scale(0.9); }
                            to { opacity: 1; transform: scale(1); }
                        }
                    `}</style>
                    <button
                        onClick={(e) => { e.stopPropagation(); setSelectedImage(null); }}
                        className="absolute top-4 right-4 md:top-8 md:right-8 z-50 bg-black/60 hover:bg-red text-white p-3 rounded-full transition-all shadow-lg border border-white/20 cursor-pointer"
                        aria-label="Close modal"
                    >
                        <X className="w-6 h-6" />
                    </button>
                    {isGalleryImage && (
                        <>
                            <button
                                className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-50 p-3 bg-black/60 hover:bg-red text-white rounded-full transition-all shadow-lg border border-white/20 cursor-pointer"
                                onClick={handlePrevImage}
                                aria-label="Previous image"
                            >
                                <ChevronLeft className="w-6 h-6" />
                            </button>
                            <button
                                className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-50 p-3 bg-black/60 hover:bg-red text-white rounded-full transition-all shadow-lg border border-white/20 cursor-pointer"
                                onClick={handleNextImage}
                                aria-label="Next image"
                            >
                                <ChevronRight className="w-6 h-6" />
                            </button>
                        </>
                    )}
                    <div 
                        className="relative w-full max-w-7xl h-full flex items-center justify-center" 
                        onClick={(e) => e.stopPropagation()}
                        style={{ animation: 'modalImageZoom 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards' }}
                    >
                        <Image
                            src={selectedImage}
                            alt="Full screen event photo"
                            fill
                            className="object-contain"
                            sizes="100vw"
                            priority
                        />
                    </div>
                </div>
            )}

        </main>
    );
}
