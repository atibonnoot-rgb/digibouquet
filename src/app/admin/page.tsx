"use client";

import { useCallback, useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { BouquetPreview } from "@/components/BouquetPreview";
import { calculateBouquetTotal } from "@/lib/bouquet";
import {
  getOrderDetails,
  loadLocalOrders,
  removeLocalOrder,
  type BouquetOrder,
} from "@/lib/orders";
import { getSupabaseClient } from "@/lib/supabase";

interface RealtimeOrderRow {
  order_id: string;
  bouquet: BouquetOrder["bouquet"];
  submitted_at: string;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<BouquetOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [realtimeLive, setRealtimeLive] = useState(false);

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
          setOrders(remote);
          setLoading(false);
          return;
        }
        const local = loadLocalOrders();
        const mergedMap = new Map<string, BouquetOrder>();
        for (const o of [...remote, ...local]) {
          if (!mergedMap.has(o.orderId)) {
            mergedMap.set(o.orderId, o);
          }
        }
        setOrders(
          Array.from(mergedMap.values()).sort((a, b) =>
            b.submittedAt.localeCompare(a.submittedAt)
          )
        );
        setLoading(false);
        return;
      }
    } catch {
      // fallback to localStorage below
    }

    setOrders(loadLocalOrders());
    setLoading(false);
  }, []);

  useEffect(() => {
    document.title = "Admin Orders — Vision Florist";
    fetchOrders();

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
              setOrders((prev) => {
                const rest = prev.filter((o) => o.orderId !== incoming.orderId);
                return [incoming, ...rest];
              });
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
  }, [fetchOrders]);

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

        <button
          type="button"
          onClick={fetchOrders}
          className="rounded-full border border-black px-3.5 py-1.5 text-[10px] uppercase tracking-[0.1em] hover:bg-black hover:text-white active:scale-95 transition-all duration-200 cursor-pointer"
        >
          REFRESH
        </button>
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
