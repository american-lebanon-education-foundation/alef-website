"use client";

import React, { useEffect, useRef, useState, FormEvent } from 'react';
import AnimatedTitle from "@/app/components/CommonCom/AnimatedTitle";
import { Send, CalendarDays } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { sendGAEvent } from '@next/third-parties/google';
import { LEAD_FORM, trackGenerateLead } from '@/lib/analytics';

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";
const TURNSTILE_SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

function contactNowMs(): number {
    if (typeof performance !== "undefined" && typeof performance.now === "function") {
        return performance.now();
    }
    return Date.now();
}

type TurnstileApi = {
    render: (element: HTMLElement, options: Record<string, unknown>) => string;
    reset: (widgetId?: string) => void;
    remove: (widgetId?: string) => void;
};

declare global {
    interface Window {
        turnstile?: TurnstileApi;
    }
}

export default function ContactPage() {
    const t = useTranslations('ContactPage');
    const locale = useLocale();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        organization: '',
        subject: '',
        message: '',
        hpContactRef: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [turnstileToken, setTurnstileToken] = useState("");
    const mountedAtRef = useRef(contactNowMs());
    const turnstileContainerRef = useRef<HTMLDivElement | null>(null);
    const turnstileWidgetIdRef = useRef<string | null>(null);

    const resetTurnstile = () => {
        if (turnstileWidgetIdRef.current && window.turnstile) {
            window.turnstile.reset(turnstileWidgetIdRef.current);
        }
        setTurnstileToken("");
    };

    useEffect(() => {
        mountedAtRef.current = contactNowMs();
    }, []);

    useEffect(() => {
        if (!TURNSTILE_SITE_KEY) return;

        let cancelled = false;

        const renderWidget = () => {
            if (cancelled || !turnstileContainerRef.current || !window.turnstile) return;
            if (turnstileWidgetIdRef.current) {
                window.turnstile.remove(turnstileWidgetIdRef.current);
                turnstileWidgetIdRef.current = null;
            }
            turnstileWidgetIdRef.current = window.turnstile.render(turnstileContainerRef.current, {
                sitekey: TURNSTILE_SITE_KEY,
                callback: (token: string) => setTurnstileToken(token),
                "expired-callback": () => setTurnstileToken(""),
                "error-callback": () => setTurnstileToken(""),
            });
        };

        const existing = document.querySelector(`script[src="${TURNSTILE_SCRIPT_SRC}"]`);
        if (window.turnstile) {
            renderWidget();
        } else if (existing) {
            existing.addEventListener("load", renderWidget);
        } else {
            const script = document.createElement("script");
            script.src = TURNSTILE_SCRIPT_SRC;
            script.async = true;
            script.defer = true;
            script.addEventListener("load", renderWidget);
            document.body.appendChild(script);
        }

        return () => {
            cancelled = true;
            if (turnstileWidgetIdRef.current && window.turnstile) {
                window.turnstile.remove(turnstileWidgetIdRef.current);
                turnstileWidgetIdRef.current = null;
            }
        };
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (TURNSTILE_SITE_KEY && !turnstileToken) {
            alert("Please complete the verification challenge.");
            return;
        }
        setIsSubmitting(true);

        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    formElapsedMs: Math.round(contactNowMs() - mountedAtRef.current),
                    ...(TURNSTILE_SITE_KEY ? { turnstileToken } : {}),
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                setIsSubmitting(false);
                resetTurnstile();
                alert(`Error: ${data.error}`);
                return;
            }

            // Success!
            setIsSubmitting(false);
            setIsSubmitted(true);
            sendGAEvent('event', 'contact_form_submission', {
                event_category: 'engagement',
                subject: formData.subject
            });
            trackGenerateLead(LEAD_FORM.contact);
            setFormData({ name: '', email: '', organization: '', subject: '', message: '', hpContactRef: '' });
            mountedAtRef.current = contactNowMs();
            resetTurnstile();
            setTimeout(() => setIsSubmitted(false), 3000);

        } catch (error) {
            console.error(error);
            setIsSubmitting(false);
            resetTurnstile();
            alert("Something went wrong.");
        }
    };

    return (
        <div className="bg-background min-h-screen relative overflow-hidden">

            <main className="relative z-10 px-6 md:px-12 lg:px-24 py-24 md:py-32">
                <div className="max-w-[1400px] mx-auto">

                    {/* Header */}
                    <div className="text-center mb-16 md:mb-24">
                        <div className="flex items-center justify-center gap-2 text-foreground/60 font-oswald text-xs tracking-widest mb-6">
                            <span className="w-2 h-2 bg-red rounded-full inline-block"></span>
                            {t('subtitle')}
                        </div>
                        <AnimatedTitle
                            text={t('title')}
                            className="text-5xl mb-4 md:text-7xl lg:text-8xl font-bold font-bebas text-foreground uppercase leading-none"
                        />
                        <p className="font-oswald text-lg md:text-xl text-foreground/60 max-w-2xl mx-auto leading-relaxed">
                            {t('description')}
                        </p>
                        {/* English only. Other languages keep the existing page until a native translation exists. */}
                        {locale === "en" && (
                            <p className="font-oswald text-lg md:text-xl text-foreground/60 max-w-2xl mx-auto leading-relaxed mt-8">
                                Contact ALEF. American Lebanon Education Foundation, 445 Park Avenue, New York, NY 10022. Email{" "}
                                <a href="mailto:contact@usalef.org" className="text-foreground underline underline-offset-2 hover:text-red">
                                    contact@usalef.org
                                </a>
                                . Phone{" "}
                                <a href="tel:+12129702533" dir="ltr" className="text-foreground underline underline-offset-2 hover:text-red">
                                    +1 (212) 970-ALEF
                                </a>
                                . Use the form for general questions, media requests, partnership opportunities, volunteering, or donation support.
                            </p>
                        )}
                    </div>

                    {/* Main Content Centered */}
                    <div className="max-w-4xl mx-auto space-y-16">
                        {/* Contact Form Container */}
                        <div className="bg-blue rounded-xl shadow-2xl overflow-hidden relative border border-white/5">
                            <div className="p-8 md:p-16 relative z-10">
                                <div className="mb-12 text-center">
                                    <h3 className="font-bebas text-3xl md:text-5xl text-white tracking-wider mb-3">
                                        {t('form.title')}
                                    </h3>
                                    <div className="w-16 h-1 bg-red mx-auto mb-6"></div>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-12">
                                    <div className="sr-only pointer-events-none" aria-hidden="true">
                                        <input
                                            type="text"
                                            name="hpContactRef"
                                            id="hpContactRef"
                                            value={formData.hpContactRef}
                                            onChange={handleChange}
                                            tabIndex={-1}
                                            autoComplete="new-password"
                                            aria-hidden="true"
                                            aria-label="Leave blank"
                                        />
                                    </div>

                                    {/* Name & Email Row */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                        <div className="group relative">
                                            <input
                                                type="text"
                                                name="name"
                                                id="name"
                                                value={formData.name}
                                                onChange={handleChange}
                                                required
                                                className="peer w-full bg-transparent border-b border-white/20 py-4 font-oswald text-white text-lg placeholder-transparent focus:outline-none focus:border-red transition-all duration-300"
                                                placeholder={t('form.namePlaceholder')}
                                            />
                                            <label
                                                htmlFor="name"
                                                className="absolute left-0 top-4 font-oswald text-sm tracking-widest text-white/50 transition-all duration-300 peer-focus:-top-6 peer-focus:text-xs peer-focus:text-red peer-[:not(:placeholder-shown)]:-top-6 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-red"
                                            >
                                                {t('form.nameLabel')}
                                            </label>
                                        </div>

                                        <div className="group relative">
                                            <input
                                                type="email"
                                                name="email"
                                                id="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                required
                                                className="peer w-full bg-transparent border-b border-white/20 py-4 font-oswald text-white text-lg placeholder-transparent focus:outline-none focus:border-red transition-all duration-300"
                                                placeholder={t('form.emailPlaceholder')}
                                            />
                                            <label
                                                htmlFor="email"
                                                className="absolute left-0 top-4 font-oswald text-sm tracking-widest text-white/50 transition-all duration-300 peer-focus:-top-6 peer-focus:text-xs peer-focus:text-red peer-[:not(:placeholder-shown)]:-top-6 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-red"
                                            >
                                                {t('form.emailLabel')}
                                            </label>
                                        </div>
                                    </div>

                                    {/* Organization & Subject */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                        <div className="group relative">
                                            <input
                                                type="text"
                                                name="organization"
                                                id="organization"
                                                value={formData.organization}
                                                onChange={handleChange}
                                                className="peer w-full bg-transparent border-b border-white/20 py-4 font-oswald text-white text-lg placeholder-transparent focus:outline-none focus:border-red transition-all duration-300"
                                                placeholder={t('form.orgPlaceholder')}
                                            />
                                            <label
                                                htmlFor="organization"
                                                className="absolute left-0 top-4 font-oswald text-sm tracking-widest text-white/50 transition-all duration-300 peer-focus:-top-6 peer-focus:text-xs peer-focus:text-red peer-[:not(:placeholder-shown)]:-top-6 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-red"
                                            >
                                                {t('form.orgLabel')}
                                            </label>
                                        </div>

                                        <div className="group relative">
                                            <select
                                                name="subject"
                                                id="subject"
                                                value={formData.subject}
                                                onChange={handleChange}
                                                required
                                                className="peer w-full bg-transparent border-b border-white/20 py-4 font-oswald text-white text-lg focus:outline-none focus:border-red transition-all duration-300 appearance-none cursor-pointer"
                                            >
                                                <option value="" disabled hidden></option>
                                                <option value="general" className="bg-blue text-white">{t('form.subjects.general')}</option>
                                                <option value="media" className="bg-blue text-white">{t('form.subjects.media')}</option>
                                                <option value="partnership" className="bg-blue text-white">{t('form.subjects.partnership')}</option>
                                                <option value="volunteer" className="bg-blue text-white">{t('form.subjects.volunteer')}</option>
                                                <option value="donation" className="bg-blue text-white">{t('form.subjects.donation')}</option>
                                                <option value="other" className="bg-blue text-white">{t('form.subjects.other')}</option>
                                            </select>
                                            <label
                                                htmlFor="subject"
                                                className={`absolute left-0 font-oswald text-sm tracking-widest transition-all duration-300 pointer-events-none ${formData.subject ? '-top-6 text-xs text-red' : 'top-4 text-white/50'}`}
                                            >
                                                {t('form.subjectLabel')}
                                            </label>
                                            <div className="absolute right-0 top-4 pointer-events-none text-white/40">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Message */}
                                    <div className="group relative">
                                        <textarea
                                            name="message"
                                            id="message"
                                            value={formData.message}
                                            onChange={handleChange}
                                            required
                                            rows={4}
                                            className="peer w-full bg-transparent border-b border-white/20 py-4 font-oswald text-white text-lg placeholder-transparent focus:outline-none focus:border-red transition-all duration-300 resize-none"
                                            placeholder={t('form.messagePlaceholder')}
                                        />
                                        <label
                                            htmlFor="message"
                                            className="absolute left-0 top-4 font-oswald text-sm tracking-widest text-white/50 transition-all duration-300 peer-focus:-top-6 peer-focus:text-xs peer-focus:text-red peer-[:not(:placeholder-shown)]:-top-6 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-red"
                                        >
                                            {t('form.messageLabel')}
                                        </label>
                                    </div>

                                    {TURNSTILE_SITE_KEY ? (
                                        <div className="flex justify-center">
                                            <div ref={turnstileContainerRef} />
                                        </div>
                                    ) : null}

                                    {/* Submit Button */}
                                    <div className="pt-4 flex justify-center">
                                        <button
                                            type="submit"
                                            disabled={isSubmitting || isSubmitted}
                                            className={`group relative bg-transparent border text-white px-12 py-4 text-sm font-bold tracking-[0.2em] uppercase font-oswald overflow-hidden transition-all isolate cursor-pointer ${isSubmitted
                                                ? 'border-green-500 text-green-500 hover:border-green-500'
                                                : 'border-white/30 hover:border-white/50'
                                                }`}
                                        >
                                            <span className="relative z-10 flex items-center gap-3 group-hover:text-blue transition-colors duration-300">
                                                {isSubmitting ? (
                                                    <>
                                                        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                                        {t('form.sending')}
                                                    </>
                                                ) : isSubmitted ? (
                                                    <>
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                                        {t('form.sent')}
                                                    </>
                                                ) : (
                                                    <>
                                                        {t('form.submit')} <Send className="w-4 h-4" />
                                                    </>
                                                )}
                                            </span>
                                            {!isSubmitted && (
                                                <div className="absolute inset-0 bg-white transform scale-y-0 origin-top group-hover:scale-y-100 group-hover:origin-bottom transition-transform duration-500 ease-out -z-10"></div>
                                            )}
                                        </button>
                                    </div>

                                </form>
                            </div>
                        </div>

                        {/* -------------------- CALENDLY SEPARATOR -------------------- */}
                        <div className="flex items-center justify-center gap-8 py-8 opacity-60">
                            <span className="w-1/3 h-px bg-linear-to-r from-transparent via-white to-transparent"></span>
                            <div className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center bg-white/5">
                                <CalendarDays className="w-5 h-5 text-white/70" />
                            </div>
                            <span className="w-1/3 h-px bg-linear-to-r from-transparent via-white to-transparent"></span>
                        </div>

                        {/* -------------------- GHL SCHEDULE CTA -------------------- */}
                        <div className="relative group perspective-1000 mb-24 px-4 sm:px-0">
                            <div className="w-full relative z-10 bg-blue rounded-xl shadow-[0_0_50px_rgba(0,0,0,0.3)] border border-white/10 overflow-hidden group-hover:shadow-[0_0_60px_rgba(227,27,35,0.1)] transition-all duration-500">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-red/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
                                <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none"></div>

                                <div className="py-16 px-8 text-center relative z-10">
                                    <h3 className="font-bebas text-4xl md:text-6xl text-white tracking-widest drop-shadow-md mb-4">
                                        {t('scheduleConsultationTitle') || "Schedule a Consultation"}
                                    </h3>
                                    <p className="text-white/70 font-oswald text-lg md:text-xl tracking-wide max-w-2xl mx-auto mb-10">
                                        {t('scheduleConsultationSubtitle') || "Choose a time that works best for you with ALEF"}
                                    </p>

                                    <a
                                        href="https://api.leadconnectorhq.com/widget/booking/eDa7KmJCoCGqISPuONxY"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={() => sendGAEvent('event', 'book_meeting_click', { source: 'contact_page' })}
                                        className="inline-flex items-center gap-3 bg-red hover:bg-[#b0151b] text-white px-10 py-5 text-lg font-bold tracking-[0.2em] uppercase font-oswald transition-all shadow-lg hover:shadow-[0_0_25px_rgba(227,27,35,0.4)] relative overflow-hidden group/btn"
                                    >
                                        <span className="relative z-10">{t('scheduleConsultationButton') || "BOOK A MEETING"}</span>
                                        <CalendarDays className="w-5 h-5 relative z-10" />
                                        <div className="absolute inset-0 bg-white/20 transform translate-y-full group-hover/btn:translate-y-0 transition-transform duration-300 ease-out z-0"></div>
                                    </a>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </main>
        </div>
    );
}
