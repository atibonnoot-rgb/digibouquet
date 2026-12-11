"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import {
  COLLECTION_BOUQUETS,
  loadLocalCustomCollection,
  type CollectionBouquet,
} from "@/lib/collection";
import { saveLocalOrder, type BouquetOrder } from "@/lib/orders";

export default function CollectionPage() {
  const [customBouquets, setCustomBouquets] = useState<CollectionBouquet[]>([]);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [orderedIds, setOrderedIds] = useState<Record<string, boolean>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const local = loadLocalCustomCollection();
    if (local.length > 0) {
      setCustomBouquets(local);
    }

    fetch("/api/collection", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items?: CollectionBouquet[] } | null) => {
        if (!active || !data?.items) return;
        const merged = new Map<string, CollectionBouquet>();
        for (const item of [...data.items, ...local]) {
          if (!merged.has(item.id)) {
            merged.set(item.id, item);
          }
        }
        setCustomBouquets(Array.from(merged.values()));
      })
      .catch(() => {
        // fallback to local items already loaded
      });

    return () => {
      active = false;
    };
  }, []);

  const allBouquets = [...customBouquets, ...COLLECTION_BOUQUETS];

  const handleOrderNow = async (item: CollectionBouquet) => {
    if (submittingId === item.id) return;
    setSubmittingId(item.id);
    setErrorMsg(null);

    const now = new Date().toISOString();
    const orderId =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const order: BouquetOrder = {
      orderId,
      bouquet: {
        id: orderId,
        mode: "color",
        flowers: [],
        bush: 0,
        card: { dear: "", message: "", sincerely: "" },
        createdAt: now,
        collectionImage: item.image,
      },
      submittedAt: now,
    };

    saveLocalOrder(order);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order),
      });

      if (!res.ok) {
        throw new Error("Failed to send order");
      }

      setOrderedIds((prev) => ({ ...prev, [item.id]: true }));
    } catch {
      setErrorMsg("Could not send order right now. Saved locally.");
      setOrderedIds((prev) => ({ ...prev, [item.id]: true }));
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center px-4 sm:px-6 py-8 sm:py-10">
      <div className="w-full max-w-5xl flex flex-col items-center">
        <Link href="/" aria-label="Vision Florist Home">
          <Logo className="mb-3" />
        </Link>

        <p className="text-xs sm:text-sm uppercase tracking-[0.14em] text-neutral-800 mb-2 text-center">
          EXPLORE OUR COLLECTION
        </p>
        <p className="text-[11px] uppercase tracking-[0.12em] text-neutral-500 mb-6 text-center">
          READYMADE BOUQUETS
        </p>

        <div className="w-full flex items-center justify-between border-y border-black/15 py-3 mb-8">
          <Link
            href="/"
            className="text-[11px] uppercase tracking-[0.12em] underline underline-offset-4 hover:opacity-70 transition-opacity"
          >
            ← BACK HOME
          </Link>
          <span className="text-[11px] uppercase tracking-[0.12em] text-neutral-600">
            {allBouquets.length} BOUQUETS
          </span>
        </div>

        {errorMsg && (
          <p className="mb-6 text-xs uppercase tracking-[0.1em] text-red-700 border border-red-300 bg-red-50 px-4 py-2">
            {errorMsg}
          </p>
        )}

        <section
          aria-label="Readymade bouquet collection"
          className="w-full grid gap-6"
          style={{
            gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
          }}
        >
          {allBouquets.map((item, idx) => {
            const isSubmitting = submittingId === item.id;
            const isOrdered = Boolean(orderedIds[item.id]);

            return (
              <article
                key={item.id}
                className="flex flex-col border border-black bg-[#FDFCF5] p-3 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="w-full aspect-[4/5] bg-[#F3F2E7] overflow-hidden border border-black/10">
                  <img
                    src={item.image}
                    alt={item.alt}
                    loading={idx < 4 ? "eager" : "lazy"}
                    className="block w-full h-full object-cover object-center"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => handleOrderNow(item)}
                  disabled={isSubmitting}
                  className={`mt-3 w-full py-3 px-4 text-xs uppercase tracking-[0.12em] border border-black transition-colors cursor-pointer ${
                    isOrdered
                      ? "bg-[#2C5E3B] text-[#F5F5DC] border-[#2C5E3B]"
                      : "bg-black text-[#F5F5DC] hover:bg-neutral-800"
                  } disabled:opacity-60`}
                >
                  {isSubmitting
                    ? "SENDING..."
                    : isOrdered
                      ? "ORDER SENT ✓"
                      : "ORDER NOW"}
                </button>
              </article>
            );
          })}
        </section>
      </div>
    </main>
  );
}
