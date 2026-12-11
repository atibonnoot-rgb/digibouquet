"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Logo } from "@/components/Logo";
import { BouquetPreview } from "@/components/BouquetPreview";
import {
  SAMPLE_GARDEN_BOUQUETS,
  buildUpiPaymentUrl,
  calculateBouquetTotal,
  decodeCompactBouquet,
  loadBouquetById,
  type BouquetData,
} from "@/lib/bouquet";
import { saveLocalOrder, type BouquetOrder } from "@/lib/orders";

function BouquetViewInner() {
  const params = useParams<{ id?: string }>();
  const searchParams = useSearchParams();
  const [bouquet, setBouquet] = useState<BouquetData | null>(null);
  const [copied, setCopied] = useState(false);
  const [finalizing, setFinalizing] = useState(false);
  const [finalized, setFinalized] = useState(false);

  useEffect(() => {
    document.title = "someone made you a bouquet — Vision Florist";

    const compact = searchParams.get("s");
    if (compact) {
      const decoded = decodeCompactBouquet(compact);
      if (decoded) {
        setBouquet(decoded);
        return;
      }
    }

    const id = params?.id ?? searchParams.get("id") ?? undefined;
    const encoded = searchParams.get("d");
    if (encoded) {
      try {
        const json = decodeURIComponent(escape(atob(decodeURIComponent(encoded))));
        const parsed = JSON.parse(json) as BouquetData;
        setBouquet(parsed);
        return;
      } catch {
        // fallback to localStorage
      }
    }

    if (id) {
      const saved = loadBouquetById(id);
      if (saved) {
        setBouquet(saved);
        return;
      }
      const sample = SAMPLE_GARDEN_BOUQUETS.find((b) => b.id === id);
      if (sample) {
        setBouquet(sample);
        return;
      }
    }

    setBouquet(SAMPLE_GARDEN_BOUQUETS[0]);
  }, [params?.id, searchParams]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleFinalizeBouquet = () => {
    if (!bouquet || finalizing || finalized) return;
    setFinalizing(true);

    const order: BouquetOrder = {
      orderId:
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      bouquet,
      submittedAt: new Date().toISOString(),
    };

    saveLocalOrder(order);

    // Send to Supabase/admin with keepalive so it completes even as the UPI app opens
    fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order),
      keepalive: true,
    }).catch(() => {
      // localStorage already saved as fallback
    });

    setFinalizing(false);
    setFinalized(true);

    // Launch UPI app synchronously inside user click gesture so mobile browsers never block it
    const totalAmount = calculateBouquetTotal(bouquet);
    window.location.href = buildUpiPaymentUrl(totalAmount);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "someone made you a bouquet — Vision Florist",
          text: "A bouquet only you could dream up ! ✨",
          url: window.location.href,
        });
        return;
      } catch {
        // user cancelled or unavailable
      }
    }
    await handleCopyLink();
  };

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-10 text-center">
      <Logo className="mb-6" />

      <h2 className="text-sm sm:text-base uppercase tracking-[0.12em] mb-6">
        A bouquet only you could dream up ! ✨
      </h2>

      {bouquet && (
        <div
          className={`w-full max-w-[540px] animate-bouquet-enter overflow-visible ${
            bouquet.card &&
            (bouquet.card.dear?.trim() ||
              bouquet.card.message?.trim() ||
              bouquet.card.sincerely?.trim())
              ? "mb-16"
              : "mb-8"
          }`}
        >
          <BouquetPreview
            mode={bouquet.mode}
            flowers={bouquet.flowers}
            bush={bouquet.bush}
            fillerId={bouquet.fillerId}
            wrapId={bouquet.wrapId}
            card={bouquet.card}
            showHalo
          />
        </div>
      )}

      {bouquet && (
        <div className="mb-4 animate-soft-pop">
          <p className="text-sm sm:text-base font-semibold uppercase tracking-[0.14em] text-black">
            TOTAL: ₹{calculateBouquetTotal(bouquet)}
          </p>
        </div>
      )}

      <div className="flex flex-col items-center gap-3 mb-10">
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleFinalizeBouquet}
            disabled={finalizing || finalized}
            className={`py-3 px-6 text-xs uppercase tracking-[0.12em] border border-black active:scale-[0.97] transition-all duration-200 cursor-pointer ${
              finalized
                ? "bg-[#2C5E3B] text-white border-[#2C5E3B]"
                : "bg-black text-white hover:bg-neutral-800"
            }`}
          >
            {finalizing
              ? "FINALIZING..."
              : finalized
              ? "FINALIZED ✓"
              : "FINALIZE BOUQUET"}
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="bg-transparent text-black py-3 px-6 text-xs uppercase tracking-[0.12em] border border-black hover:bg-black hover:text-white active:scale-[0.97] transition-all duration-200 cursor-pointer"
          >
            {copied ? "LINK COPIED!" : "SHARE"}
          </button>
        </div>

        {finalized && (
          <p className="text-[11px] uppercase tracking-[0.1em] text-[#2C5E3B] animate-soft-pop">
            Your bouquet order has been sent to Vision Florist!
          </p>
        )}
      </div>

      <footer className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => {
            window.location.replace("/");
          }}
          className="inline-block border border-black bg-transparent text-black py-3 px-6 text-xs uppercase tracking-[0.12em] hover:bg-black hover:text-white active:scale-[0.97] transition-all duration-200 cursor-pointer"
        >
          Make another
        </button>
      </footer>
    </main>
  );
}

export function BouquetViewClient() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center text-xs uppercase tracking-[0.12em]">
          LOADING BOUQUET...
        </main>
      }
    >
      <BouquetViewInner />
    </Suspense>
  );
}
