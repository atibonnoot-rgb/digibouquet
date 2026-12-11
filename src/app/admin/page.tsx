"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import { BouquetPreview } from "@/components/BouquetPreview";
import { calculateBouquetTotal } from "@/lib/bouquet";
import {
  loadLocalCustomCollection,
  removeLocalCustomCollectionItem,
  saveLocalCustomCollectionItem,
  type CollectionBouquet,
} from "@/lib/collection";
import {
  getOrderDetails,
  loadLocalOrders,
  removeLocalOrder,
  type BouquetOrder,
} from "@/lib/orders";
import { getSupabaseClient } from "@/lib/supabase";

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1200;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas unavailable"));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.88));
      };
      img.onerror = () => reject(new Error("Invalid image"));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

interface RealtimeOrderRow {
  order_id: string;
  bouquet: BouquetOrder["bouquet"];
  submitted_at: string;
}

function playOrderChime(audioCtxRef: React.MutableRefObject<AudioContext | null>) {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.65);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.68);
    });
  } catch {
    // ignore audio restrictions before user gesture
  }
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<BouquetOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [realtimeLive, setRealtimeLive] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [notifBanner, setNotifBanner] = useState<string | null>(null);
  const [notifPermission, setNotifPermission] = useState<string>("default");

  const audioCtxRef = useRef<AudioContext | null>(null);
  const knownOrderIdsRef = useRef<Set<string>>(new Set());
  const initialLoadDoneRef = useRef(false);

  const triggerNewOrderAlert = useCallback(
    (incoming: BouquetOrder) => {
      const customer = incoming.bouquet.customerDetails?.customerName;
      const delivery = incoming.bouquet.customerDetails?.deliveryWhen;
      const summary = customer
        ? `New order from ${customer}${delivery ? ` (${delivery})` : ""}`
        : incoming.bouquet.collectionImage
          ? "New Readymade Bouquet order received!"
          : "New Custom Bouquet order received!";

      setNotifBanner(summary);

      if (soundEnabled) {
        playOrderChime(audioCtxRef);
      }

      if (
        typeof window !== "undefined" &&
        "Notification" in window &&
        Notification.permission === "granted"
      ) {
        try {
          new Notification("New Order — Vision Florist", {
            body: summary,
          });
        } catch {
          // ignore notification errors on unsupported mobile browsers
        }
      }
    },
    [soundEnabled]
  );

  const applyFetchedOrders = useCallback(
    (list: BouquetOrder[]) => {
      if (!initialLoadDoneRef.current) {
        knownOrderIdsRef.current = new Set(list.map((o) => o.orderId));
        initialLoadDoneRef.current = true;
      } else {
        const newlyArrived = list.filter(
          (o) => !knownOrderIdsRef.current.has(o.orderId)
        );
        for (const o of newlyArrived) {
          knownOrderIdsRef.current.add(o.orderId);
        }
        if (newlyArrived.length > 0) {
          triggerNewOrderAlert(newlyArrived[0]);
        }
      }
      setOrders(list);
      setLoading(false);
    },
    [triggerNewOrderAlert]
  );

  const [customItems, setCustomItems] = useState<CollectionBouquet[]>([]);
  const [selectedPreviewUrl, setSelectedPreviewUrl] = useState<string | null>(null);
  const [uploadingCollection, setUploadingCollection] = useState(false);
  const [collectionStatus, setCollectionStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const fetchCustomCollection = useCallback(async () => {
    const local = loadLocalCustomCollection();
    try {
      const res = await fetch("/api/collection", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { items?: CollectionBouquet[] };
        const remote = Array.isArray(data.items) ? data.items : [];
        const merged = new Map<string, CollectionBouquet>();
        for (const item of [...remote, ...local]) {
          if (!merged.has(item.id)) merged.set(item.id, item);
        }
        setCustomItems(Array.from(merged.values()));
        return;
      }
    } catch {
      // fallback to localStorage
    }
    setCustomItems(local);
  }, []);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          orders?: BouquetOrder[];
          source?: string;
        };
        const remote = Array.isArray(data.orders) ? data.orders : [];
        if (data.source === "supabase") {
          applyFetchedOrders(remote);
          return;
        }
        const local = loadLocalOrders();
        const mergedMap = new Map<string, BouquetOrder>();
        for (const o of [...remote, ...local]) {
          if (!mergedMap.has(o.orderId)) {
            mergedMap.set(o.orderId, o);
          }
        }
        applyFetchedOrders(
          Array.from(mergedMap.values()).sort((a, b) =>
            b.submittedAt.localeCompare(a.submittedAt)
          )
        );
        return;
      }
    } catch {
      // fallback to localStorage below
    }

    applyFetchedOrders(loadLocalOrders());
  }, [applyFetchedOrders]);

  useEffect(() => {
    document.title = "Admin Orders — Vision Florist";
    if (typeof window !== "undefined" && "Notification" in window) {
      setNotifPermission(Notification.permission);
    }
    fetchOrders();
    fetchCustomCollection();

    // Instant Realtime updates from Supabase (0ms polling delay)
    const supabase = getSupabaseClient();
    const channel = supabase
      ? supabase
          .channel("bouquet-orders-live")
          .on(
            "postgres_changes",
            { event: "INSERT", schema: "public", table: "bouquet_orders" },
            (payload) => {
              const row = payload.new as RealtimeOrderRow;
              if (!row?.order_id || !row?.bouquet) return;
              const incoming: BouquetOrder = {
                orderId: row.order_id,
                bouquet: row.bouquet,
                submittedAt: row.submitted_at,
              };
              const isBrandNew = !knownOrderIdsRef.current.has(incoming.orderId);
              knownOrderIdsRef.current.add(incoming.orderId);
              setOrders((prev) => {
                const rest = prev.filter((o) => o.orderId !== incoming.orderId);
                return [incoming, ...rest];
              });
              if (isBrandNew) {
                triggerNewOrderAlert(incoming);
              }
            }
          )
          .on(
            "postgres_changes",
            { event: "DELETE", schema: "public", table: "bouquet_orders" },
            (payload) => {
              const oldRow = payload.old as Partial<RealtimeOrderRow>;
              if (!oldRow?.order_id) return;
              setOrders((prev) =>
                prev.filter((o) => o.orderId !== oldRow.order_id)
              );
            }
          )
          .subscribe((status) => {
            setRealtimeLive(status === "SUBSCRIBED");
          })
      : null;

    // Periodic background resync every 15s for 100% reliability on mobile networks
    const interval = setInterval(fetchOrders, 15000);

    return () => {
      clearInterval(interval);
      if (channel && supabase) {
        supabase.removeChannel(channel);
      }
    };
  }, [fetchOrders, fetchCustomCollection, triggerNewOrderAlert]);

  const handleEnableAlerts = async () => {
    const nextSound = !soundEnabled;
    if (nextSound || soundEnabled) {
      playOrderChime(audioCtxRef);
    }
    setSoundEnabled(true);

    if (typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "default") {
        try {
          const perm = await Notification.requestPermission();
          setNotifPermission(perm);
        } catch {
          // ignore
        }
      } else {
        setNotifPermission(Notification.permission);
      }
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCollectionStatus(null);
    try {
      const compressed = await compressImageToDataUrl(file);
      setSelectedPreviewUrl(compressed);
    } catch {
      setCollectionStatus("Could not read that image file.");
    }
  };

  const handlePostToCollection = async () => {
    if (!selectedPreviewUrl || uploadingCollection) return;
    setUploadingCollection(true);
    setCollectionStatus(null);

    const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const fallbackItem: CollectionBouquet = {
      id,
      image: selectedPreviewUrl,
      alt: "Readymade Bouquet",
      createdAt: new Date().toISOString(),
      isCustom: true,
    };

    try {
      const res = await fetch("/api/collection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, imageDataUrl: selectedPreviewUrl }),
      });

      if (res.ok) {
        const data = (await res.json()) as { item?: CollectionBouquet };
        const savedItem = data.item ?? fallbackItem;
        saveLocalCustomCollectionItem(savedItem);
        setCustomItems((prev) => [savedItem, ...prev.filter((i) => i.id !== savedItem.id)]);
      } else {
        saveLocalCustomCollectionItem(fallbackItem);
        setCustomItems((prev) => [fallbackItem, ...prev]);
      }

      setSelectedPreviewUrl(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setCollectionStatus("Posted to Explore Our Collection ✓");
    } catch {
      saveLocalCustomCollectionItem(fallbackItem);
      setCustomItems((prev) => [fallbackItem, ...prev]);
      setSelectedPreviewUrl(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setCollectionStatus("Posted to Explore Our Collection ✓");
    } finally {
      setUploadingCollection(false);
    }
  };

  const handleRemoveCustomCollection = async (id: string) => {
    removeLocalCustomCollectionItem(id);
    setCustomItems((prev) => prev.filter((i) => i.id !== id));
    try {
      await fetch(`/api/collection?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    } catch {
      // already removed locally
    }
  };

  const handleMarkCompleted = async (orderId: string) => {
    setRemovingId(orderId);
    removeLocalOrder(orderId);
    setOrders((prev) => prev.filter((o) => o.orderId !== orderId));

    try {
      await fetch(`/api/orders?id=${encodeURIComponent(orderId)}`, {
        method: "DELETE",
      });
    } catch {
      // already removed optimistically
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-8 sm:py-10">
      <Logo className="mb-6" />

      {/* Add to Explore Our Collection Section */}
      <section className="w-full max-w-md border border-black bg-[#FDFCF5] rounded-xl p-4 sm:p-5 mb-8 shadow-sm">
        <h2 className="text-xs sm:text-sm uppercase tracking-[0.14em] font-semibold">
          ADD TO EXPLORE COLLECTION
        </h2>
        <p className="text-[11px] text-neutral-600 mt-1 mb-4">
          Upload a bouquet photo to post it directly on the Explore Our Collection page.
        </p>

        <div className="flex flex-col gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="block w-full text-[11px] file:mr-3 file:py-2 file:px-3.5 file:border file:border-black file:bg-white file:text-black file:text-[10px] file:uppercase file:tracking-[0.1em] hover:file:bg-black hover:file:text-white file:cursor-pointer cursor-pointer"
          />

          {selectedPreviewUrl && (
            <div className="w-full aspect-[4/5] max-w-[180px] mx-auto bg-[#F3F2E7] border border-black/15 overflow-hidden rounded-lg">
              <img
                src={selectedPreviewUrl}
                alt="Selected bouquet preview"
                className="block w-full h-full object-cover object-center"
              />
            </div>
          )}

          <button
            type="button"
            onClick={handlePostToCollection}
            disabled={!selectedPreviewUrl || uploadingCollection}
            className="w-full bg-black text-[#F5F5DC] py-3 px-4 text-xs uppercase tracking-[0.12em] border border-black hover:bg-neutral-800 disabled:opacity-40 transition-colors cursor-pointer"
          >
            {uploadingCollection ? "POSTING..." : "POST TO COLLECTION"}
          </button>

          {collectionStatus && (
            <p className="text-[11px] uppercase tracking-[0.1em] text-[#2C5E3B] text-center">
              {collectionStatus}
            </p>
          )}
        </div>

        {customItems.length > 0 && (
          <div className="mt-4 pt-3 border-t border-black/10">
            <p className="text-[10px] uppercase tracking-[0.1em] text-neutral-500 mb-2">
              UPLOADED IN COLLECTION ({customItems.length})
            </p>
            <div className="grid grid-cols-4 gap-2">
              {customItems.map((item) => (
                <div
                  key={item.id}
                  className="relative aspect-[4/5] border border-black/20 rounded overflow-hidden bg-white"
                >
                  <img
                    src={item.image}
                    alt={item.alt}
                    className="block w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveCustomCollection(item.id)}
                    title="Remove from collection"
                    aria-label="Remove from collection"
                    className="absolute top-1 right-1 w-5 h-5 bg-black/80 text-white text-[10px] flex items-center justify-center rounded-full hover:bg-black cursor-pointer"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {notifBanner && (
        <div
          role="status"
          aria-live="polite"
          className="w-full max-w-md mb-5 flex items-center justify-between gap-3 border border-[#2C5E3B] bg-[#E8F3EB] text-[#1E462B] rounded-xl px-4 py-3 text-xs animate-soft-pop"
        >
          <span className="font-semibold uppercase tracking-[0.08em]">
            🔔 {notifBanner}
          </span>
          <button
            type="button"
            onClick={() => setNotifBanner(null)}
            aria-label="Dismiss notification"
            className="text-sm font-bold px-1.5 hover:opacity-70 cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      <div className="w-full max-w-md flex items-center justify-between border-b border-black/20 pb-3 mb-6">
        <div className="text-left">
          <div className="flex items-center gap-2">
            <h1 className="text-sm sm:text-base uppercase tracking-[0.14em] font-semibold">
              PLACED ORDERS
            </h1>
            {realtimeLive && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#2C5E3B]/40 bg-[#E8F3EB] px-2 py-0.5 text-[9px] uppercase tracking-[0.08em] text-[#2C5E3B]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2C5E3B] animate-pulse" />
                LIVE
              </span>
            )}
          </div>
          <p className="text-[11px] text-neutral-600 mt-0.5">
            {orders.length} active {orders.length === 1 ? "order" : "orders"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleEnableAlerts}
            title="Test chime and enable browser notifications"
            className="rounded-full border border-black px-3 py-1.5 text-[10px] uppercase tracking-[0.08em] hover:bg-black hover:text-white active:scale-95 transition-all duration-200 cursor-pointer"
          >
            {notifPermission === "granted" ? "🔔 ALERTS ON" : "🔔 ENABLE CHIME"}
          </button>
          <button
            type="button"
            onClick={fetchOrders}
            className="rounded-full border border-black px-3.5 py-1.5 text-[10px] uppercase tracking-[0.1em] hover:bg-black hover:text-white active:scale-95 transition-all duration-200 cursor-pointer"
          >
            REFRESH
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-xs uppercase tracking-[0.12em] text-neutral-600 mt-8">
          LOADING ORDERS...
        </p>
      ) : orders.length === 0 ? (
        <div className="w-full max-w-md border border-black/20 bg-white/50 rounded-xl p-8 text-center animate-step-enter">
          <p className="text-xs uppercase tracking-[0.12em] text-neutral-700">
            No pending orders right now.
          </p>
          <p className="text-[11px] text-neutral-500 mt-2">
            Orders appear here instantly when a customer clicks Finalize Bouquet.
          </p>
        </div>
      ) : (
        <div className="w-full max-w-md flex flex-col gap-6 animate-step-enter">
          {orders.map((order) => {
            if (order.bouquet.collectionImage) {
              return (
                <article
                  key={order.orderId}
                  className="relative w-full border border-black bg-[#FDFCF5] rounded-xl p-4 sm:p-5 shadow-sm transition-all duration-200 animate-soft-pop"
                >
                  {/* Top-right corner: Completed checkmark button */}
                  <button
                    type="button"
                    onClick={() => handleMarkCompleted(order.orderId)}
                    disabled={removingId === order.orderId}
                    title="Mark completed & remove order"
                    aria-label="Mark completed and remove order"
                    className="absolute top-3.5 right-3.5 z-20 w-9 h-9 border border-black bg-white hover:bg-black hover:text-white active:scale-90 flex items-center justify-center text-base font-bold transition-all duration-150 cursor-pointer"
                  >
                    ✓
                  </button>

                  <div className="w-full aspect-[4/5] bg-[#F3F2E7] overflow-hidden rounded-lg border border-black/10">
                    <img
                      src={order.bouquet.collectionImage}
                      alt="Ordered bouquet"
                      className="block w-full h-full object-cover object-center"
                    />
                  </div>

                  {order.bouquet.customerDetails && (
                    <div className="mt-4 flex flex-col gap-2 text-left text-xs border-t border-black/10 pt-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[10px] uppercase tracking-[0.12em] text-neutral-500">
                          DELIVERY
                        </span>
                        <span className="font-medium text-right">
                          {order.bouquet.customerDetails.deliveryWhen}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3 pt-1.5 border-t border-black/10">
                        <span className="text-[10px] uppercase tracking-[0.12em] text-neutral-500">
                          CUSTOMER NAME
                        </span>
                        <span className="font-medium text-right">
                          {order.bouquet.customerDetails.customerName}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3 pt-1.5 border-t border-black/10">
                        <span className="text-[10px] uppercase tracking-[0.12em] text-neutral-500">
                          PHONE NUMBER
                        </span>
                        <span className="font-medium text-right">
                          {order.bouquet.customerDetails.customerPhone}
                        </span>
                      </div>
                    </div>
                  )}
                </article>
              );
            }

            const { flowers, filler, wrap } = getOrderDetails(order.bouquet);
            const hasCard = Boolean(
              order.bouquet.card &&
                (order.bouquet.card.dear?.trim() ||
                  order.bouquet.card.message?.trim() ||
                  order.bouquet.card.sincerely?.trim())
            );

            return (
              <article
                key={order.orderId}
                className="relative w-full border border-black bg-[#FDFCF5] rounded-xl p-4 sm:p-5 shadow-sm transition-all duration-200 animate-soft-pop"
              >
                {/* Top-right corner: Completed checkmark button */}
                <button
                  type="button"
                  onClick={() => handleMarkCompleted(order.orderId)}
                  disabled={removingId === order.orderId}
                  title="Mark completed & remove order"
                  aria-label="Mark completed and remove order"
                  className="absolute top-3.5 right-3.5 z-20 w-9 h-9 border border-black bg-white hover:bg-black hover:text-white active:scale-90 flex items-center justify-center text-base font-bold transition-all duration-150 cursor-pointer"
                >
                  ✓
                </button>

                {/* Bouquet Preview */}
                <div className="flex justify-center pt-1 pb-3 border-b border-black/10">
                  <BouquetPreview
                    mode={order.bouquet.mode}
                    flowers={order.bouquet.flowers}
                    bush={order.bouquet.bush}
                    fillerId={order.bouquet.fillerId}
                    wrapId={order.bouquet.wrapId}
                    compact
                  />
                </div>

                {/* Order Breakdown: Flowers, Wrap Colour, Filler */}
                <div className="mt-4 flex flex-col gap-3 text-left text-xs">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-neutral-500 mb-1">
                      NAMES OF FLOWERS
                    </p>
                    <ul className="flex flex-col gap-1">
                      {flowers.map((f) => (
                        <li
                          key={f.key}
                          className="flex items-center gap-2 text-xs text-black"
                        >
                          <span className="font-semibold">{f.count}x</span>
                          <span>{f.name}</span>
                          {f.hasColorOptions && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-black/20 bg-white px-2 py-0.5 text-[10px] uppercase tracking-[0.06em]">
                              {!f.isSizeOption && (
                                <span
                                  style={{ backgroundColor: f.colorHex }}
                                  className="w-2.5 h-2.5 rounded-full border border-black/30 inline-block"
                                />
                              )}
                              {f.isSizeOption ? `Size: ${f.colorLabel}` : f.colorLabel}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-black/10">
                    <span className="text-[10px] uppercase tracking-[0.12em] text-neutral-500">
                      COLOUR OF WRAP
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-xs">
                      <span
                        style={{ backgroundColor: wrap.swatchHex }}
                        className="w-3 h-3 rounded-full border border-black/30 inline-block"
                      />
                      {wrap.name}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-black/10">
                    <span className="text-[10px] uppercase tracking-[0.12em] text-neutral-500">
                      FILLER USED
                    </span>
                    <span className="font-medium text-xs">{filler.name}</span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-black/10">
                    <span className="text-[10px] uppercase tracking-[0.12em] text-neutral-500">
                      WRAPPING PAPER
                    </span>
                    <span className="font-medium text-xs">
                      ₹{order.bouquet.wrapPrice ?? 0}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-black/10">
                    <span className="text-[10px] uppercase tracking-[0.12em] text-neutral-500">
                      FINAL PRICE
                    </span>
                    <span className="font-semibold text-sm text-black">
                      ₹{calculateBouquetTotal(order.bouquet)}
                    </span>
                  </div>

                  {hasCard && (
                    <div className="pt-2 border-t border-black/10 text-[11px] text-neutral-700 bg-white/70 p-2.5 rounded border border-black/10">
                      <p className="text-[10px] uppercase tracking-[0.1em] text-neutral-500 mb-1">
                        CARD MESSAGE
                      </p>
                      {order.bouquet.card.dear && (
                        <p>Dear {order.bouquet.card.dear}</p>
                      )}
                      {order.bouquet.card.message && (
                        <p className="mt-0.5 whitespace-pre-wrap">
                          {order.bouquet.card.message}
                        </p>
                      )}
                      {order.bouquet.card.sincerely && (
                        <p className="mt-0.5 text-right">
                          — {order.bouquet.card.sincerely}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
