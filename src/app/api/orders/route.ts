import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import type { BouquetOrder } from "@/lib/orders";
import { getSupabaseClient } from "@/lib/supabase";

const ORDERS_FILE =
  process.env.VERCEL === "1"
    ? "/tmp/vision-florist-orders.json"
    : path.join(process.cwd(), ".orders.json");

interface SupabaseOrderRow {
  order_id: string;
  bouquet: BouquetOrder["bouquet"];
  submitted_at: string;
}

function readLocalFileOrders(): BouquetOrder[] {
  try {
    if (!fs.existsSync(ORDERS_FILE)) return [];
    const raw = fs.readFileSync(ORDERS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalFileOrders(orders: BouquetOrder[]): void {
  try {
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf8");
  } catch {
    // ignore write failures in restricted environments
  }
}

export async function GET() {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("bouquet_orders")
      .select("order_id, bouquet, submitted_at")
      .order("submitted_at", { ascending: false });

    if (!error && data) {
      const orders: BouquetOrder[] = (data as SupabaseOrderRow[]).map((row) => ({
        orderId: row.order_id,
        bouquet: row.bouquet,
        submittedAt: row.submitted_at,
      }));
      return NextResponse.json({ orders, source: "supabase" });
    }
  }

  const orders = readLocalFileOrders();
  return NextResponse.json({ orders, source: "local" });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<BouquetOrder>;
    const hasFlowers = Array.isArray(body?.bouquet?.flowers);
    const hasCollectionImage = Boolean(body?.bouquet?.collectionImage);
    if (!body?.bouquet || (!hasFlowers && !hasCollectionImage)) {
      return NextResponse.json({ error: "Invalid order payload" }, { status: 400 });
    }

    const order: BouquetOrder = {
      orderId:
        body.orderId ||
        (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`),
      bouquet: body.bouquet,
      submittedAt: body.submittedAt || new Date().toISOString(),
    };

    const supabase = getSupabaseClient();
    if (supabase) {
      const { error } = await supabase.from("bouquet_orders").upsert(
        {
          order_id: order.orderId,
          bouquet: order.bouquet,
          submitted_at: order.submittedAt,
        },
        { onConflict: "order_id" }
      );

      if (error) {
        return NextResponse.json(
          { error: `Supabase error: ${error.message}` },
          { status: 500 }
        );
      }
      return NextResponse.json({ order, source: "supabase" }, { status: 201 });
    }

    const existing = readLocalFileOrders().filter(
      (o) => o.orderId !== order.orderId
    );
    writeLocalFileOrders([order, ...existing]);
    return NextResponse.json({ order, source: "local" }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save order" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing order id" }, { status: 400 });
  }

  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase
      .from("bouquet_orders")
      .delete()
      .eq("order_id", id);

    if (error) {
      return NextResponse.json(
        { error: `Supabase delete error: ${error.message}` },
        { status: 500 }
      );
    }
    return NextResponse.json({ ok: true, removedId: id, source: "supabase" });
  }

  const existing = readLocalFileOrders();
  writeLocalFileOrders(existing.filter((o) => o.orderId !== id));
  return NextResponse.json({ ok: true, removedId: id, source: "local" });
}
