"use client";
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter, Link } from '@/i18n/routing';
import { sendGAEvent } from '@next/third-parties/google';
import { DONATE_MONTHLY_COPY } from "@/lib/donateMonthlyCopy";

export default function SuccessPage({ showStagedCopy = false }: { showStagedCopy?: boolean }) {
    const searchParams = useSearchParams();
    const sessionId = searchParams.get('session_id');
    const router = useRouter();
    const [showConfetti, setShowConfetti] = useState(false);
    const [particles, setParticles] = useState<Array<{ top: string; left: string; animationDelay: string; transform: string }>>([]);

    useEffect(() => {
        if (!sessionId) {
            router.replace('/donate');
            return;
        }
        
        const handle = requestAnimationFrame(() => {
            const items = Array.from({ length: 20 }, () => ({
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                transform: `scale(${Math.random() * 2})`,
            }));
            setParticles(items);
            setShowConfetti(true);
        });

        return () => cancelAnimationFrame(handle);
    }, [sessionId, router]);

    // GA4 purchase: sent once per verified, paid Stripe session. The amount comes from Stripe
    // through /api/checkout-session, never from the URL. The stored key stops a refresh,
    // a back button visit, or a second tab from counting the same donation twice. GA4 also
    // de-duplicates purchase events that share a transaction_id.
    useEffect(() => {
        if (!sessionId) return;
        const storageKey = 'alef_ga_purchase_' + sessionId;
        try {
            if (window.localStorage.getItem(storageKey) === '1') return;
        } catch {
            // Storage can be blocked. GA4 still de-duplicates by transaction_id.
        }

        const controller = new AbortController();
        fetch('/api/checkout-session?session_id=' + encodeURIComponent(sessionId), {
            signal: controller.signal,
            cache: 'no-store',
        })
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (!data || !data.paid) return;
                try {
                    if (window.localStorage.getItem(storageKey) === '1') return;
                    window.localStorage.setItem(storageKey, '1');
                } catch {
                    // Continue without the local guard.
                }
                sendGAEvent('event', 'purchase', {
                    transaction_id: sessionId,
                    value: data.value,
                    currency: data.currency,
                    items: [{
                        item_id: 'donation_' + data.donationType,
                        item_name: 'Donation',
                        price: data.value,
                        quantity: 1,
                    }],
                });
            })
            .catch(() => {
                // Network errors and aborted requests are ignored. The donor's page is unaffected.
            });

        return () => controller.abort();
    }, [sessionId]);

    if (!sessionId) {
        return null;
    }

    return (
        <main className="min-h-screen bg-background flex items-center justify-center px-6 relative overflow-hidden">
            
            {/* Background Decoration */}
            <div className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue rounded-full blur-[100px]"></div>
            </div>

            <div className="max-w-xl w-full relative z-10">
                <div className="bg-foreground/5 border border-foreground/10 backdrop-blur-md rounded-3xl p-10 md:p-16 text-center space-y-8 shadow-2xl">
                    
                    {/* Success Icon Animation */}
                    <div className="relative inline-flex items-center justify-center w-24 h-24 mb-4">
                        <div className={`absolute inset-0 bg-green-500/20 rounded-full animate-ping ${showConfetti ? 'opacity-100' : 'opacity-0'}`}></div>
                        <div className="relative bg-green-500 rounded-full p-6 shadow-[0_0_20px_rgba(34,197,94,0.4)]">
                            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
                            </svg>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h1 className="font-bebas text-5xl md:text-7xl text-foreground leading-none">
                            THANK YOU!
                        </h1>
                        <p className="font-oswald text-lg text-foreground/60 tracking-wide uppercase">
                            Your donation has been received.
                        </p>
                    </div>

                    <div className="bg-background/50 rounded-xl p-6 border border-foreground/5 text-sm font-oswald text-foreground/50 uppercase tracking-widest">
                        <p>Transaction ID</p>
                        <p className="text-foreground mt-1 font-sans normal-case opacity-80 break-all">
                            {sessionId}
                        </p>
                    </div>

                    <p className="text-foreground/70 font-light leading-relaxed">
                        A receipt has been sent to your email address. Your support is vital to our mission for a sovereign Lebanon.
                    </p>

                    {showStagedCopy ? (
                        <div className="space-y-3 text-left">
                            <p className="font-oswald text-sm text-foreground/70 leading-relaxed">{DONATE_MONTHLY_COPY.S72}</p>
                            <p className="font-oswald text-sm text-foreground/70 leading-relaxed">{DONATE_MONTHLY_COPY.S73}</p>
                            <p className="font-oswald text-sm text-foreground/70 leading-relaxed">{DONATE_MONTHLY_COPY.S74}</p>
                        </div>
                    ) : null}

                    <div className="pt-4">
                        <Link 
                            href="/" 
                            className="inline-block w-full md:w-auto px-10 py-4 bg-red hover:bg-[#c4151c] text-white font-oswald font-bold tracking-widest uppercase transition-all shadow-lg hover:shadow-red-500/20 rounded-sm"
                        >
                            Return Home
                        </Link>
                    </div>
                </div>
            </div>

            {/* Simple CSS Confetti Dots (Optional visual flair) */}
            {showConfetti && (
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    {particles.map((style, i) => (
                        <div 
                            key={i}
                            className="absolute w-2 h-2 bg-red/40 rounded-full animate-pulse"
                            style={style}
                        />
                    ))}
                </div>
            )}
        </main>
    );
}