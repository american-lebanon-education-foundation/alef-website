"use client";

import { useState } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import { sendGAEvent } from "@next/third-parties/google";
import { useTranslations } from "next-intl";
import { auth } from "@/lib/firebase";
import {
    DONATE_MONTHLY_COPY,
    FAQ_ITEMS,
    MONTHLY_LEVELS,
    ONE_TIME_LEVELS,
    OTHER_AMOUNT_LABEL,
    STAGED_MONTHLY_PRESELECT,
} from "@/lib/donateMonthlyCopy";

type GiftFrequency = "monthly" | "once";

// TODO: pull request 8 adds lib/analytics.ts for begin_checkout. Call that helper after it lands. Do not copy it here.
function reportBeginCheckout(amount: number, frequency: GiftFrequency) {
    sendGAEvent("event", "begin_checkout", {
        value: amount,
        currency: "USD",
        items: [{
            item_id: `donation_${frequency}`,
            item_name: `Donation ${frequency}`,
            price: amount,
            quantity: 1,
        }],
    });
}

export default function DonateMonthlyLayout() {
    const t = useTranslations("DonatePage");
    const [user] = useAuthState(auth);
    const [frequency, setFrequency] = useState<GiftFrequency>("monthly");
    const [selectedAmount, setSelectedAmount] = useState<number | null>(STAGED_MONTHLY_PRESELECT);
    const [customAmount, setCustomAmount] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const chooseFrequency = (next: GiftFrequency) => {
        setFrequency(next);
        setCustomAmount("");
        setSelectedAmount(next === "monthly" ? STAGED_MONTHLY_PRESELECT : null);
    };

    const checkout = async () => {
        const custom = customAmount.trim() ? Number.parseFloat(customAmount) : null;
        const amount = custom && Number.isFinite(custom) ? custom : selectedAmount;
        if (!amount || amount < 1) {
            alert(t("alerts.validAmount"));
            return;
        }
        setIsLoading(true);
        const donationType = frequency === "monthly" ? "monthly" : "one-time";
        reportBeginCheckout(amount, frequency);
        try {
            const response = await fetch("/api/checkout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    amount,
                    donationType,
                    ...(user && { userId: user.uid, userEmail: user.email }),
                }),
            });
            const { url, error } = await response.json();
            if (error) {
                alert(t("alerts.paymentError") + error);
                setIsLoading(false);
                return;
            }
            if (url) window.location.href = url;
        } catch (error) {
            console.error("Network error:", error);
            alert(t("alerts.connectError"));
            setIsLoading(false);
        }
    };

    const levels = frequency === "monthly" ? MONTHLY_LEVELS : ONE_TIME_LEVELS;

    return (
        <main className="min-h-screen bg-background pt-32 pb-24 px-6 md:px-12 lg:px-24">
            <div className="max-w-6xl mx-auto space-y-12">
                <div className="text-center space-y-6">
                    <p className="font-oswald text-red tracking-[0.2em] uppercase text-sm font-bold">{DONATE_MONTHLY_COPY.S01}</p>
                    <h1 className="text-4xl md:text-6xl lg:text-7xl font-bebas text-foreground leading-none">{DONATE_MONTHLY_COPY.S02}</h1>
                    <p className="font-oswald text-foreground/70 text-lg md:text-xl max-w-3xl mx-auto leading-relaxed">{DONATE_MONTHLY_COPY.S03}</p>
                </div>

                <p className="max-w-4xl mx-auto text-center font-oswald text-sm text-foreground/80 leading-relaxed">{DONATE_MONTHLY_COPY.S04}</p>

                <div className="flex flex-col items-center gap-3">
                    <div role="radiogroup" aria-label={DONATE_MONTHLY_COPY.S01} className="grid grid-cols-2 w-full max-w-md bg-foreground/5 p-1 rounded-full border border-foreground/10">
                        {(["monthly", "once"] as const).map((option) => (
                            <button
                                key={option}
                                type="button"
                                role="radio"
                                aria-checked={frequency === option}
                                onClick={() => chooseFrequency(option)}
                                className={`px-4 py-3 rounded-full font-oswald text-sm tracking-wider uppercase ${frequency === option ? "bg-red text-white" : "text-foreground/70"}`}
                            >
                                {option === "monthly" ? DONATE_MONTHLY_COPY.S05 : DONATE_MONTHLY_COPY.S06}
                            </button>
                        ))}
                    </div>
                    <p className="font-oswald text-sm text-foreground/60 text-center">{DONATE_MONTHLY_COPY.S07}</p>
                </div>

                <section className="space-y-6">
                    {frequency === "monthly" ? (
                        <h2 className="font-bebas text-3xl md:text-4xl text-center text-foreground">{DONATE_MONTHLY_COPY.S10}</h2>
                    ) : null}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {levels.map((level) => {
                            const active = customAmount.trim() === "" && selectedAmount === level.amount;
                            return (
                                <button
                                    key={level.amountLabel}
                                    type="button"
                                    onClick={() => {
                                        setSelectedAmount(level.amount);
                                        setCustomAmount("");
                                    }}
                                    className={`text-left p-6 rounded-xl border ${active ? "border-red bg-red/10" : "border-foreground/10 bg-foreground/5"}`}
                                >
                                    {"name" in level ? <p className="font-oswald text-xs tracking-widest uppercase text-foreground/50">{level.name}</p> : null}
                                    <p className="font-bebas text-5xl text-foreground">{level.amountLabel}</p>
                                    <p className="font-oswald text-sm text-foreground/70 mt-3">{level.impact}</p>
                                    {"benefit" in level ? <p className="font-oswald text-sm text-foreground/50 mt-3">{level.benefit}</p> : null}
                                </button>
                            );
                        })}
                    </div>

                    <div className="max-w-2xl mx-auto space-y-3">
                        <label className="font-oswald text-xs tracking-widest uppercase text-foreground/50" htmlFor="staged-other-amount">{OTHER_AMOUNT_LABEL}</label>
                        <input
                            id="staged-other-amount"
                            type="number"
                            min="1"
                            step="0.01"
                            value={customAmount}
                            onChange={(event) => setCustomAmount(event.target.value)}
                            placeholder={frequency === "monthly" ? DONATE_MONTHLY_COPY.S17 : OTHER_AMOUNT_LABEL}
                            className="w-full bg-background border border-foreground/10 px-4 py-4 font-oswald text-lg outline-none focus:border-red"
                        />
                        {frequency === "monthly" ? (
                            <>
                                <p className="font-oswald text-sm text-foreground/60">{DONATE_MONTHLY_COPY.S35}</p>
                                <p className="font-oswald text-sm text-foreground/60">{DONATE_MONTHLY_COPY.S18}</p>
                                <p className="font-oswald text-sm text-foreground/70">{DONATE_MONTHLY_COPY.S19}</p>
                            </>
                        ) : (
                            <>
                                <p className="font-oswald text-sm text-foreground/60">{DONATE_MONTHLY_COPY.S35}</p>
                                <button type="button" onClick={() => chooseFrequency("monthly")} className="font-oswald text-sm text-red underline text-left">
                                    {DONATE_MONTHLY_COPY.S36}
                                </button>
                            </>
                        )}
                    </div>
                </section>

                <div className="max-w-2xl mx-auto space-y-4 text-center">
                    <button
                        type="button"
                        onClick={checkout}
                        disabled={isLoading}
                        className="w-full md:w-auto px-12 py-4 bg-red hover:bg-[#c4151c] text-white font-oswald font-bold tracking-widest uppercase disabled:opacity-50"
                    >
                        {isLoading ? t("buttons.processing") : frequency === "monthly" ? DONATE_MONTHLY_COPY.S20 : DONATE_MONTHLY_COPY.S21}
                    </button>
                    <p className="font-oswald text-sm text-foreground/70">{DONATE_MONTHLY_COPY.S22}</p>
                    <p className="font-oswald text-sm text-foreground/70">{DONATE_MONTHLY_COPY.S23}</p>
                </div>

                <section className="max-w-3xl mx-auto space-y-3">
                    <h2 className="font-bebas text-3xl text-foreground">{DONATE_MONTHLY_COPY.S40}</h2>
                    <p className="font-oswald text-sm text-foreground/70">{DONATE_MONTHLY_COPY.S41}</p>
                    <p className="font-oswald text-sm text-foreground/70">{DONATE_MONTHLY_COPY.S42}</p>
                    <p className="font-oswald text-sm text-foreground/70">{DONATE_MONTHLY_COPY.S43}</p>
                    <p className="font-oswald text-sm text-foreground/70">{DONATE_MONTHLY_COPY.S44}</p>
                    <p className="font-oswald text-sm text-foreground/70">{DONATE_MONTHLY_COPY.S45}</p>
                </section>

                <section className="max-w-3xl mx-auto space-y-3">
                    {FAQ_ITEMS.map((item) => (
                        <details key={item.question} className="border border-foreground/10 rounded-xl px-4 py-3">
                            <summary className="font-oswald text-foreground cursor-pointer">{item.question}</summary>
                            <p className="font-oswald text-sm text-foreground/70 mt-3 leading-relaxed">{item.answer}</p>
                        </details>
                    ))}
                </section>
            </div>
        </main>
    );
}
