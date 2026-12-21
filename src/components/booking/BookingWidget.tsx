"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Beer, Coins, Lock, AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import { Confetti } from "@/components/ui/Confetti";
import { Modal } from "@/components/ui/Modal";
import { BookingConfirmation } from "@/components/booking/BookingConfirmation";
import { RaidModal } from "@/components/booking/RaidModal";
import { ESCORT_FEE, RaidError, type RaidReport } from "@/lib/raid";
import { FINE_PRINT, WAIVED_FEES, disclosureFee } from "@/lib/parody";
import { useBookBunker } from "@/lib/hooks/useBookBunker";
import { useSoundEffects } from "@/lib/hooks/useSoundEffects";
import { cn } from "@/lib/utils";

interface BookingWidgetProps {
    bunkerId: string;
    price: number;
    priceBtc?: number;
    bunkerName?: string;
    maxCapacity?: number;
    available?: boolean;
}

const MAX_NIGHTS = 30;

function AnimatedPrice({ value, currency }: { value: number; currency: string }) {
    const [displayValue, setDisplayValue] = useState(value);
    const [isAnimating, setIsAnimating] = useState(false);

    useEffect(() => {
        if (value !== displayValue) {
            setIsAnimating(true);
            const timeout = setTimeout(() => {
                setDisplayValue(value);
                setIsAnimating(false);
            }, 150);
            return () => clearTimeout(timeout);
        }
    }, [value, displayValue]);

    const formatted = currency === "CAPS"
        ? displayValue.toLocaleString()
        : displayValue.toFixed(4);

    return (
        <span className={cn(
            "transition-all duration-150 tabular-nums font-mono",
            isAnimating && "opacity-50 scale-95"
        )}>
            {formatted}
        </span>
    );
}

export function BookingWidget({
    bunkerId,
    price,
    priceBtc,
    bunkerName = "Unknown Bunker",
    maxCapacity = 50,
    available = true,
}: BookingWidgetProps) {
    const [currency, setCurrency] = useState<"CAPS" | "BTC">("CAPS");
    const [guests, setGuests] = useState(2);
    const [nights, setNights] = useState(3);
    const [showConfetti, setShowConfetti] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [confirmationNumber, setConfirmationNumber] = useState("");
    const [showBreakdown, setShowBreakdown] = useState(false);
    const [breakdownLooks, setBreakdownLooks] = useState(0);
    const [finePrintDepth, setFinePrintDepth] = useState(0);
    const [isHovered, setIsHovered] = useState(false);
    const [raid, setRaid] = useState<RaidReport | null>(null);

    const bookBunker = useBookBunker();
    const { playSuccess, playError, playClick } = useSoundEffects();

    const btcPrice = priceBtc ?? price / 10000;
    const displayPrice = currency === "CAPS" ? price : btcPrice;

    const total = displayPrice * nights;
    const oxygenTax = currency === "CAPS" ? Math.floor(total * 0.15) : Number((total * 0.15).toFixed(4));
    const protectionFee = currency === "CAPS" ? Math.floor(total * 0.10) : Number((total * 0.10).toFixed(4));
    const readingFeeCaps = disclosureFee(breakdownLooks);
    const readingFee = currency === "CAPS" ? readingFeeCaps : Number((readingFeeCaps / 10000).toFixed(4));
    const finalTotal = currency === "CAPS"
        ? total + oxygenTax + protectionFee + readingFee
        : Number((total + oxygenTax + protectionFee + readingFee).toFixed(4));

    const escortFee = currency === "CAPS" ? ESCORT_FEE : Number((ESCORT_FEE / 10000).toFixed(4));

    const submitBooking = (total: number) => {
        bookBunker.mutate(
            { bunkerId, bunkerName, guests, nights, total, currency },
            {
                onSuccess: (data) => {
                    setConfirmationNumber(data.booking.confirmationNumber);
                    setShowConfetti(true);
                    setShowConfirmation(true);
                    playSuccess();
                },
                onError: (error) => {
                    playError();
                    if (error instanceof RaidError) setRaid(error.raid);
                },
            }
        );
    };

    const handleBooking = () => {
        if (guests < 1) {
            toast.error("At least 1 survivor required!");
            playError();
            return;
        }
        if (nights < 1) {
            toast.error("Minimum 1 night stay required!");
            playError();
            return;
        }

        playClick();
        submitBooking(finalTotal);
    };

    const retryWithEscort = () => {
        setRaid(null);
        playClick();
        submitBooking(Number((finalTotal + escortFee).toFixed(4)));
    };

    return (
        <>
            <Confetti isActive={showConfetti} onComplete={() => setShowConfetti(false)} />
            <Modal isOpen={showConfirmation} onClose={() => { setShowConfirmation(false); setShowConfetti(false); }} size="md">
                <BookingConfirmation
                    confirmationNumber={confirmationNumber}
                    bunkerName={bunkerName}
                    nights={nights}
                    guests={guests}
                    total={finalTotal}
                    currency={currency}
                    onClose={() => { setShowConfirmation(false); setShowConfetti(false); }}
                />
            </Modal>

            <RaidModal
                raid={raid}
                escortFee={`${escortFee} ${currency}`}
                onRetry={retryWithEscort}
                onClose={() => setRaid(null)}
            />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className={cn(
                    "relative folio-card p-5 sm:p-6 lg:sticky lg:top-24",
                    !available && "border-dashed"
                )}
            >
                {/* Header */}
                <div className="flex items-center gap-2 mb-6 pb-4 border-b border-border">
                    <Lock className="h-4 w-4" />
                    <span className="folio-label font-bold">SECURE YOUR HAVEN</span>
                </div>

                {/* Price Display */}
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <div className="flex items-baseline gap-1">
                            <span className="folio-display text-5xl">
                                <AnimatedPrice value={displayPrice} currency={currency} />
                            </span>
                            <span className="text-lg font-bold font-mono">{currency}</span>
                        </div>
                        <span className="text-xs text-muted-foreground font-mono">/ night</span>
                    </div>
                    <div className="flex gap-1 bg-[var(--vellum)] p-1 border border-[var(--soot)]" role="group" aria-label="Price currency">
                        <button
                            type="button"
                            onClick={() => setCurrency("CAPS")}
                            aria-label="Show prices in Bottle caps"
                            aria-pressed={currency === "CAPS"}
                            className={cn(
                                "flex h-11 w-11 items-center justify-center transition-colors",
                                currency === "CAPS"
                                    ? "bg-[var(--soot)] text-[var(--geiger)]"
                                    : "text-muted-foreground hover:text-foreground hover:bg-foreground/5"
                            )}
                        >
                            <Beer className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setCurrency("BTC")}
                            aria-label="Show prices in Bitcoin"
                            aria-pressed={currency === "BTC"}
                            className={cn(
                                "flex h-11 w-11 items-center justify-center transition-colors",
                                currency === "BTC"
                                    ? "bg-[var(--soot)] text-[var(--geiger)]"
                                    : "text-muted-foreground hover:text-foreground hover:bg-foreground/5"
                            )}
                        >
                            <Coins className="h-4 w-4" aria-hidden="true" />
                        </button>
                    </div>
                </div>

                {/* Booking Inputs */}
                <div className="space-y-3 mb-6">
                    {/* Arrival / Extraction */}
                    <div className="grid grid-cols-2 gap-2">
                        <div className="border border-[var(--soot)] bg-[var(--vellum)] p-3">
                            <div className="folio-label text-muted-foreground mb-1">ARRIVAL DATE</div>
                            <div className="text-sm font-bold text-foreground">When ready</div>
                        </div>
                        <div className="border border-[var(--soot)] bg-[var(--vellum)] p-3">
                            <div className="folio-label text-muted-foreground mb-1">EXTRACTION</div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-foreground font-mono">{nights} {nights === 1 ? "night" : "nights"}</span>
                                <div className="flex gap-1">
                                    <button
                                        type="button"
                                        aria-label="Decrease nights"
                                        onClick={() => setNights(Math.max(1, nights - 1))}
                                        className="h-9 w-9 border border-[var(--soot)] hover:bg-[var(--soot)] hover:text-[var(--geiger)] flex items-center justify-center transition-all active:scale-95"
                                    >
                                        -
                                    </button>
                                    <button
                                        type="button"
                                        aria-label="Increase nights"
                                        onClick={() => setNights(Math.min(MAX_NIGHTS, nights + 1))}
                                        className="h-9 w-9 border border-[var(--soot)] hover:bg-[var(--soot)] hover:text-[var(--geiger)] flex items-center justify-center transition-all active:scale-95"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Survivors */}
                    <div className="border border-[var(--soot)] bg-[var(--vellum)] p-3">
                        <div className="flex justify-between items-center">
                            <div>
                                <div className="folio-label text-muted-foreground mb-1">SURVIVORS IN PARTY</div>
                                <div className="text-sm font-bold text-foreground font-mono">{guests} humans</div>
                            </div>
                            <div className="flex gap-1">
                                <button
                                    type="button"
                                    aria-label="Decrease guests"
                                    onClick={() => setGuests(Math.max(1, guests - 1))}
                                    className="h-9 w-9 border border-[var(--soot)] hover:bg-[var(--soot)] hover:text-[var(--geiger)] flex items-center justify-center transition-all active:scale-95"
                                >
                                    -
                                </button>
                                <button
                                    type="button"
                                    aria-label="Increase guests"
                                    onClick={() => setGuests(Math.min(maxCapacity, guests + 1))}
                                    className={cn(
                                        "h-9 w-9 border border-[var(--soot)] flex items-center justify-center transition-all active:scale-95",
                                        guests >= maxCapacity
                                            ? "border-accent/50 text-accent cursor-not-allowed"
                                            : "hover:bg-[var(--soot)] hover:text-[var(--geiger)]"
                                    )}
                                    disabled={guests >= maxCapacity}
                                >
                                    +
                                </button>
                            </div>
                        </div>
                        {guests >= maxCapacity && (
                            <div className="mt-2 flex items-center gap-1 text-xs text-accent">
                                <AlertTriangle className="h-3 w-3" />
                                <span>MAX CAPACITY REACHED</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Price Breakdown Toggle */}
                <button
                    type="button"
                    onClick={() => {
                        if (!showBreakdown) setBreakdownLooks((n) => n + 1);
                        setShowBreakdown(!showBreakdown);
                    }}
                    className="w-full flex items-center justify-between py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                    <span className="folio-label font-bold">VIEW MISSION COSTS</span>
                    {showBreakdown ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>

                <AnimatePresence>
                    {showBreakdown && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                        >
                            <div className="space-y-2 py-3 border-y border-border text-sm">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Bunker × {nights} {nights === 1 ? "night" : "nights"}</span>
                                    <span className="font-mono"><AnimatedPrice value={total} currency={currency} /> {currency}</span>
                                </div>
                                <div className="flex justify-between text-[var(--oxide)]">
                                    <span>Oxygen Tax (15%)</span>
                                    <span className="font-mono">{currency === "CAPS" ? oxygenTax : oxygenTax.toFixed(4)} {currency}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Protection Fee (10%)</span>
                                    <span className="font-mono">{currency === "CAPS" ? protectionFee : protectionFee.toFixed(4)} {currency}</span>
                                </div>
                                {WAIVED_FEES.map((fee) => (
                                    <div key={fee.label} className="flex justify-between gap-3">
                                        <span className="text-muted-foreground">
                                            {fee.label}
                                            <span className="block text-xs italic">{fee.note}</span>
                                        </span>
                                        <span className="font-mono shrink-0 line-through decoration-[var(--oxide)]">0 {currency}</span>
                                    </div>
                                ))}
                                <div className="flex justify-between gap-3">
                                    <span className="text-muted-foreground">
                                        Fee for Reading the Fees
                                        <span className="block text-xs italic">
                                            {breakdownLooks <= 1 ? "First look is free. We are not monsters." : `Look #${breakdownLooks}. You keep coming back.`}
                                        </span>
                                    </span>
                                    <span className="font-mono shrink-0">{currency === "CAPS" ? readingFee : readingFee.toFixed(4)} {currency}</span>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Total */}
                <div className="flex justify-between items-center py-4 border-t border-border mt-2">
                    <span className="font-bold text-lg">TOTAL</span>
                    <span className="text-2xl font-black text-primary text-glow font-mono">
                        <AnimatedPrice value={finalTotal} currency={currency} /> {currency}
                    </span>
                </div>

                <div className="mb-3 text-xs text-muted-foreground">
                    <button
                        type="button"
                        className="underline decoration-dotted underline-offset-2 hover:text-foreground"
                        aria-expanded={finePrintDepth > 0}
                        onClick={() => setFinePrintDepth((d) => Math.min(d + 1, FINE_PRINT.length))}
                    >
                        No hidden fees*
                    </button>
                    {FINE_PRINT.slice(0, finePrintDepth).map((line, i) => (
                        <p key={line} className="mt-1" style={{ fontSize: `${Math.max(0.75 - i * 0.06, 0.5)}rem` }}>
                            {line}
                        </p>
                    ))}
                </div>

                <p className="text-sm text-muted-foreground mb-3" role="note">
                    Demo simulation only. No payment is collected and no real shelter is reserved.
                </p>

                {/* CTA Button */}
                <Button
                    size="xl"
                    variant="default"
                    className={cn(
                        "w-full h-14 text-lg tracking-widest rounded-none",
                        !available && "opacity-50 cursor-not-allowed"
                    )}
                    onClick={handleBooking}
                    disabled={bookBunker.isPending || !available}
                >
                    <span>
                        {!available ? "UNAVAILABLE" : bookBunker.isPending ? "PROCESSING..." : "SIMULATE BOOKING"}
                    </span>
                </Button>

                {/* Disclaimer */}
                <p className="text-xs text-center text-muted-foreground mt-4 font-mono">
                    {!available
                        ? "This shelter is currently occupied or off-market."
                        : "Fictional prices and confirmation codes. No charges apply."}
                </p>

            </motion.div>
        </>
    );
}
