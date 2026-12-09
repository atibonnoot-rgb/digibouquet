import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import type { BouquetOrder } from "@/lib/orders";

const ORDERS_FILE =
  process.env.VERCEL === "1"
    ? "/tmp/vision-florist-orders.json"
    : path.join(process.cwd(), ".orders.json");

function readOrders(): BouquetOrder[] {
  try {
    if (!fs.existsSync(ORDERS_FILE)) return [];
    const raw = fs.readFileSync(ORDERS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeOrders(orders: BouquetOrder[]): void {
  try {
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf8");
  } catch {
    // ignore write failures in restricted environments
  }
}

export async function GET() {
  const orders = readOrders();
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<BouquetOrder>;
    if (!body?.bouquet || !Array.isArray(body.bouquet.flowers)) {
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

    const existing = readOrders().filter((o) => o.orderId !== order.orderId);
    const updated = [order, ...existing];
    writeOrders(updated);

    return NextResponse.json({ order }, { status: 201 });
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

  const existing = readOrders();
  const updated = existing.filter((o) => o.orderId !== id);
  writeOrders(updated);

  return NextResponse.json({ ok: true, removedId: id });
}
