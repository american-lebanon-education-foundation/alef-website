"use client";

import { useState } from "react";
import { useLocale } from "next-intl";

import { Play, Instagram, Facebook, Video } from "lucide-react";
import { urlFor } from "@/sanity/lib/image";
import { sendGAEvent } from '@next/third-parties/google';
import type { SanityImageSource } from "@sanity/image-url/lib/types/types";

const getAspectRatio = (type: "video" | "short" | "podcast" | "webinar") => {
    return type === "short" ? "aspect-[9/16]" : "aspect-video";
};

import SkeletonImage, { Skeleton } from "../CommonCom/SkeletonImage";
import ShareEmbed from "../Share/ShareEmbed";

// ... (keep your existing getEmbedUrl function here) ...
const getEmbedUrl = (url: string, platform?: string) => {
    if (!url) return "";
    if (url.includes("youtube.com") || url.includes("youtu.be")) {
        let id = "";
        if (url.includes("shorts/")) id = url.split("shorts/")[1].split("?")[0];
        else if (url.includes("live/")) id = url.split("live/")[1].split("?")[0];
        else if (url.includes("youtu.be/")) id = url.split("youtu.be/")[1].split("?")[0];
        else if (url.includes("v=")) id = url.split("v=")[1].split("&")[0];
        return `https://www.youtube.com/embed/${id}?autoplay=1`;
    }
    if (platform === 'facebook' || url.includes('facebook.com')) {
        if (url.includes('plugins/video.php')) return url;
        const encodedHref = encodeURIComponent(url);
        return `https://www.facebook.com/plugins/video.php?href=${encodedHref}&show_text=false&width=450&height=800&autoplay=true`;
    }
    if (platform === 'instagram' || url.includes('instagram.com')) {
        if (url.includes('/embed')) return url;
        let cleanUrl = url.split('?')[0];
        if (!cleanUrl.endsWith('/')) cleanUrl += '/';
        return `${cleanUrl}embed/`;
    }
    return url;
};

const isHostedMediaUrl = (url: string, platform?: string) => {
    if (!url) return false;
    if (url.includes("youtube.com") || url.includes("youtu.be")) return true;
    if (platform === "facebook" || url.includes("facebook.com")) return true;
    if (platform === "instagram" || url.includes("instagram.com")) return true;
    return false;
};

const getUrlHostLabel = (url: string) => {
    try {
        return new URL(url).hostname.replace(/^www\./, "");
    } catch {
        return "external site";
    }
};

const getThumbnailAlt = (thumbnail: SanityImageSource | undefined, fallback: string) => {
    if (thumbnail && typeof thumbnail === "object" && "alt" in thumbnail) {
        const alt = (thumbnail as { alt?: unknown }).alt;
        if (typeof alt === "string" && alt.trim()) return alt.trim();
    }
    return fallback;
};

const EXTERNAL_LINK_CLASS =
    "text-sm text-white/80 underline underline-offset-4 hover:text-white transition-colors break-words";

interface PodcastEpisode {
    title: string;
    url: string;
}

interface VideoCardProps {
    title: string | React.ReactNode;
    shareTitle?: string;
    shareDescription?: string;
    shareSlug?: string;
    videoUrl: string;
    thumbnail?: SanityImageSource;
    publishedAt: string;
    platform?: string;
    type: "video" | "short" | "podcast" | "webinar";
    transcriptUrl?: string;
    itemIndex?: number;
    description?: string;
    credit?: string;
    embedUrl?: string;
    publisherUrl?: string;
    publisherName?: string;
    episodes?: PodcastEpisode[];
}

const LISTING_PATH: Record<VideoCardProps["type"], string> = {
    video: "/videos",
    short: "/shorts",
    podcast: "/podcasts",
    webinar: "/webinars",
};

export default function VideoCard({
    title,
    shareTitle,
    shareDescription,
    shareSlug,
    videoUrl,
    thumbnail,
    publishedAt,
    platform,
    type,
    transcriptUrl,
    itemIndex,
    description,
    credit,
    embedUrl,
    publisherUrl,
    publisherName,
    episodes,
}: VideoCardProps) {
    const locale = useLocale();
    const [isPlaying, setIsPlaying] = useState(false);
    const [isIframeLoading, setIsIframeLoading] = useState(true);

    const titleText = typeof title === "string" ? title : "Untitled";
    const featuredEpisodes = (episodes || []).filter((episode) => episode?.title && episode?.url);
    const isPartnerPodcast =
        type === "podcast" &&
        (!isHostedMediaUrl(videoUrl, platform) ||
            Boolean(embedUrl) ||
            Boolean(credit) ||
            featuredEpisodes.length > 0);

    // 1. Try to get Sanity Image
    let posterUrl = thumbnail ? urlFor(thumbnail).url() : null;

    // 2. Fallback: Try to generate YouTube thumbnail if Sanity image is missing
    if (!posterUrl && (videoUrl.includes("youtube") || videoUrl.includes("youtu.be"))) {
        let videoId = "";
        if (videoUrl.includes("shorts/")) videoId = videoUrl.split("shorts/")[1].split("?")[0];
        else if (videoUrl.includes("live/")) videoId = videoUrl.split("live/")[1].split("?")[0];
        else if (videoUrl.includes("youtu.be/")) videoId = videoUrl.split("youtu.be/")[1].split("?")[0];
        else if (videoUrl.includes("v=")) videoId = videoUrl.split("v=")[1].split("&")[0];

        if (videoId) posterUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
    }

    // 3. Helper to render a fallback icon if NO image is found
    const getPlatformIcon = () => {
        const p = platform?.toLowerCase() || "";
        if (p.includes("facebook")) return <Facebook className="w-12 h-12 text-white/20" />;
        if (p.includes("instagram")) return <Instagram className="w-12 h-12 text-white/20" />;
        return <Video className="w-12 h-12 text-white/20" />;
    }

    const containerClasses = `bg-blue border border-white/10 rounded-lg overflow-hidden hover:border-red/30 transition-all duration-300 flex flex-col h-full ${type === 'short' ? 'max-w-[320px] mx-auto w-full' : ''}`;
    const coverAlt = getThumbnailAlt(thumbnail, typeof title === "string" ? title : "Podcast cover");
    const listenHost = getUrlHostLabel(videoUrl);
    const publisherLabel = publisherName || credit || (publisherUrl ? getUrlHostLabel(publisherUrl) : "");
    const showPublisherLink = Boolean(publisherUrl && publisherUrl !== videoUrl);
    const descriptionText = typeof description === "string" ? description.trim() : "";

    const partnerArtwork = posterUrl ? (
        <SkeletonImage
            src={posterUrl}
            alt={coverAlt}
            fill
            className="object-contain"
            unoptimized
        />
    ) : (
        <div className="absolute inset-0 flex items-center justify-center">
            <div className="scale-150 opacity-50">{getPlatformIcon()}</div>
        </div>
    );

    return (
        <div className={containerClasses}>
            {isPartnerPodcast ? (
                <div className={`relative w-full ${getAspectRatio(type)} overflow-hidden bg-[#08142b]`}>
                    {embedUrl ? (
                        !isPlaying ? (
                            <button
                                onClick={() => {
                                    setIsPlaying(true);
                                    sendGAEvent('event', 'video_play', {
                                        video_title: titleText,
                                        video_type: type,
                                        video_platform: platform || 'embed'
                                    });
                                }}
                                className="absolute inset-0 w-full h-full group/play cursor-pointer z-10 flex flex-col items-center justify-center"
                                aria-label={`Load player for ${titleText}`}
                            >
                                {partnerArtwork}
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="w-12 h-12 bg-red/90 rounded-full flex items-center justify-center group-hover/play:scale-110 transition-transform shadow-lg shadow-red/20 backdrop-blur-sm">
                                        <Play className="w-5 h-5 text-white fill-white ml-1" />
                                    </div>
                                </div>
                            </button>
                        ) : (
                            <>
                                {isIframeLoading && <Skeleton className="absolute inset-0 w-full h-full z-20" />}
                                <iframe
                                    src={embedUrl}
                                    title={typeof title === "string" ? title : "Podcast player"}
                                    loading="lazy"
                                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                                    allowFullScreen
                                    className={`absolute inset-0 w-full h-full transition-opacity duration-500 ${isIframeLoading ? 'opacity-0' : 'opacity-100'}`}
                                    onLoad={() => setIsIframeLoading(false)}
                                />
                            </>
                        )
                    ) : (
                        <a
                            href={videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="absolute inset-0 w-full h-full"
                            aria-label={`Open ${titleText} on ${listenHost}`}
                        >
                            {partnerArtwork}
                        </a>
                    )}
                </div>
            ) : (
                <div className={`relative w-full ${getAspectRatio(type)} overflow-hidden`}>
                    {!isPlaying ? (
                        <button
                            onClick={() => {
                                setIsPlaying(true);
                                sendGAEvent('event', 'video_play', {
                                    video_title: typeof title === 'string' ? title : 'Untitled',
                                    video_type: type,
                                    video_platform: platform || 'direct'
                                });
                            }}
                            className="absolute inset-0 w-full h-full group/play cursor-pointer z-10 flex flex-col items-center justify-center"
                            aria-label="Play Video"
                        >
                            {posterUrl ? (
                                <SkeletonImage
                                    src={posterUrl}
                                    alt={typeof title === 'string' ? title : "Video Thumbnail"}
                                    fill
                                    className="object-cover opacity-80 group-hover/play:opacity-100 transition-opacity"
                                    unoptimized
                                />
                            ) : (
                                // --- CLEAN FALLBACK (No Image Found) ---
                                <div className="absolute inset-0 bg-linear-to-b from-white/5 to-transparent flex items-center justify-center">
                                    {/* Large background icon watermark */}
                                    <div className="scale-150 opacity-50">{getPlatformIcon()}</div>
                                </div>
                            )}

                            {/* Play Button Overlay */}
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-12 h-12 bg-red/90 rounded-full flex items-center justify-center group-hover/play:scale-110 transition-transform shadow-lg shadow-red/20 backdrop-blur-sm">
                                    <Play className="w-5 h-5 text-white fill-white ml-1" />
                                </div>
                            </div>
                        </button>
                    ) : (
                        <>
                            {isIframeLoading && <Skeleton className="absolute inset-0 w-full h-full z-20" />}
                            <iframe
                                src={getEmbedUrl(videoUrl, platform)}
                                title={typeof title === 'string' ? title : "Video Player"}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                                className={`absolute inset-0 w-full h-full transition-opacity duration-500 ${isIframeLoading ? 'opacity-0' : 'opacity-100'}`}
                                onLoad={() => setIsIframeLoading(false)}
                            />
                        </>
                    )}
                </div>
            )}

            <div className="p-5 flex flex-col grow relative bg-blue">
                <div className="flex items-center justify-between mb-3">
                    <span className="px-2 py-1 bg-linear-to-br from-red to-red/60 border border-white/10 shadow-xs rounded text-[10px] text-white font-oswald tracking-widest uppercase font-bold">
                        {itemIndex ? `${type} #${itemIndex}` : type}
                    </span>
                    <span className="text-[10px] text-white/40 font-oswald uppercase tracking-widest">
                        {new Date(publishedAt).toLocaleDateString(locale, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })}
                    </span>
                </div>
                <h3 className="text-xl font-bebas text-white leading-tight transition-colors line-clamp-3">
                    {title}
                </h3>
                {isPartnerPodcast ? (
                    <div className="mt-3 flex flex-col gap-2.5">
                        {descriptionText ? (
                            <p className="text-sm text-white/70 leading-relaxed line-clamp-4">
                                {descriptionText}
                            </p>
                        ) : null}
                        {credit ? (
                            publisherUrl ? (
                                <a
                                    href={publisherUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`${EXTERNAL_LINK_CLASS} font-oswald tracking-wide uppercase text-xs text-white/60`}
                                >
                                    {credit}
                                </a>
                            ) : (
                                <p className="font-oswald tracking-wide uppercase text-xs text-white/60">
                                    {credit}
                                </p>
                            )
                        ) : null}
                        <a
                            href={videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={EXTERNAL_LINK_CLASS}
                        >
                            Listen on {listenHost}
                        </a>
                        {showPublisherLink && publisherUrl ? (
                            <a
                                href={publisherUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={EXTERNAL_LINK_CLASS}
                            >
                                {publisherLabel}
                            </a>
                        ) : null}
                        {featuredEpisodes.length > 0 ? (
                            <ul className="mt-1 flex flex-col gap-1.5">
                                {featuredEpisodes.map((episode) => (
                                    <li key={`${episode.url}-${episode.title}`}>
                                        <a
                                            href={episode.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={EXTERNAL_LINK_CLASS}
                                        >
                                            {episode.title}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        ) : null}
                    </div>
                ) : null}
                {transcriptUrl && (
                    <a 
                        href={transcriptUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="mt-6 w-full relative z-20"
                    >
                        <button className="w-full group relative bg-transparent border border-white/70 text-white py-3 text-sm font-bold tracking-[0.2em] uppercase font-oswald overflow-hidden transition-all hover:border-white isolate cursor-pointer">
                            <span className="relative z-10 group-hover:text-black transition-colors duration-300">
                                READ TRANSCRIPT
                            </span>
                            <div className="absolute inset-0 bg-white transform scale-y-0 origin-top group-hover:scale-y-100 group-hover:origin-bottom transition-transform duration-500 ease-out -z-10"></div>
                        </button>
                    </a>
                )}
                {shareSlug ? (
                    <div className="mt-5">
                        <ShareEmbed
                            variant="compact"
                            tone="onDark"
                            path={LISTING_PATH[type]}
                            hash={shareSlug}
                            title={shareTitle || (typeof title === "string" ? title : type)}
                            description={shareDescription}
                            embedPath={`/embed/${type}/${shareSlug}`}
                        />
                    </div>
                ) : null}
            </div>
        </div>
    );
}
