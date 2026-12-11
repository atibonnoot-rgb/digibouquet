"use client";

import { useEffect, useRef, useState } from "react";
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
  const [activeBouquet, setActiveBouquet] = useState<CollectionBouquet | null>(
    null
  );
  const [deliveryWhen, setDeliveryWhen] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [orderedIds, setOrderedIds] = useState<Record<string, boolean>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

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

  const openOrderModal = (item: CollectionBouquet) => {
    setErrorMsg(null);
    setActiveBouquet(item);
    dialogRef.current?.showModal();
  };

  const closeOrderModal = () => {
    dialogRef.current?.close();
    setActiveBouquet(null);
  };

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBouquet || submitting) return;

    const trimmedDelivery = deliveryWhen.trim();
    const trimmedName = customerName.trim();
    const trimmedPhone = customerPhone.trim();
    if (!trimmedDelivery || !trimmedName || !trimmedPhone) return;

    setSubmitting(true);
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
        collectionImage: activeBouquet.image,
        customerDetails: {
          deliveryWhen: trimmedDelivery,
          customerName: trimmedName,
          customerPhone: trimmedPhone,
        },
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

      setOrderedIds((prev) => ({ ...prev, [activeBouquet.id]: true }));
      setDeliveryWhen("");
      setCustomerName("");
      setCustomerPhone("");
      closeOrderModal();
    } catch {
      setErrorMsg("Could not reach server; order saved locally.");
      setOrderedIds((prev) => ({ ...prev, [activeBouquet.id]: true }));
      closeOrderModal();
    } finally {
      setSubmitting(false);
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
                  onClick={() => openOrderModal(item)}
                  className={`mt-3 w-full py-3 px-4 text-xs uppercase tracking-[0.12em] border border-black transition-colors cursor-pointer ${
                    isOrdered
                      ? "bg-[#2C5E3B] text-[#F5F5DC] border-[#2C5E3B]"
                      : "bg-black text-[#F5F5DC] hover:bg-neutral-800"
                  }`}
                >
                  {isOrdered ? "ORDER SENT ✓" : "ORDER NOW"}
                </button>
              </article>
            );
          })}
        </section>
      </div>

      {/* Order Details Modal */}
      <dialog
        ref={dialogRef}
        onCancel={(e) => {
          e.preventDefault();
          closeOrderModal();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md border border-black bg-[#FDFCF5] p-5 sm:p-6 text-black shadow-xl backdrop:bg-black/50"
      >
        <div className="flex items-center justify-between border-b border-black/15 pb-3 mb-4">
          <h2 className="text-xs sm:text-sm uppercase tracking-[0.14em] font-semibold">
            ORDER DETAILS
          </h2>
          <button
            type="button"
            onClick={closeOrderModal}
            aria-label="Close order details"
            className="w-7 h-7 border border-black/30 flex items-center justify-center text-sm hover:bg-black hover:text-white transition-colors cursor-pointer"
          >
            ×
          </button>
        </div>

        {activeBouquet && (
          <form onSubmit={handleConfirmOrder} className="flex flex-col gap-3.5">
            <div className="w-28 aspect-[4/5] mx-auto bg-[#F3F2E7] border border-black/15 overflow-hidden">
              <img
                src={activeBouquet.image}
                alt={activeBouquet.alt}
                className="block w-full h-full object-cover object-center"
              />
            </div>

            <label className="flex flex-col gap-1 text-left">
              <span className="text-[10px] uppercase tracking-[0.12em] text-neutral-700">
                WHEN DO YOU WANT IT DELIVERED? *
              </span>
              <input
                type="text"
                required
                value={deliveryWhen}
                onChange={(e) => setDeliveryWhen(e.target.value)}
                placeholder="e.g. Today 6:00 PM or Dec 14 morning"
                className="w-full border border-black bg-white px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-black"
              />
            </label>

            <label className="flex flex-col gap-1 text-left">
              <span className="text-[10px] uppercase tracking-[0.12em] text-neutral-700">
                CUSTOMER NAME *
              </span>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your full name"
                className="w-full border border-black bg-white px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-black"
              />
            </label>

            <label className="flex flex-col gap-1 text-left">
              <span className="text-[10px] uppercase tracking-[0.12em] text-neutral-700">
                PHONE NUMBER *
              </span>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Your contact number"
                className="w-full border border-black bg-white px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-black"
              />
            </label>

            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={closeOrderModal}
                className="flex-1 py-3 px-4 text-xs uppercase tracking-[0.12em] border border-black bg-transparent text-black hover:bg-black/5 transition-colors cursor-pointer"
              >
                CANCEL
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-3 px-4 text-xs uppercase tracking-[0.12em] border border-black bg-black text-[#F5F5DC] hover:bg-neutral-800 disabled:opacity-50 transition-colors cursor-pointer"
              >
                {submitting ? "SENDING..." : "CONFIRM ORDER"}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </main>
  );
}
