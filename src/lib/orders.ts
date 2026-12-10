import {
  getFillerByIndex,
  getFlowerColorOption,
  getFlowerDef,
  getWrapById,
  normalizeFlowerName,
  type BouquetData,
  type BouquetFlowerItem,
} from "./bouquet";

export interface BouquetOrder {
  orderId: string;
  bouquet: BouquetData;
  submittedAt: string;
}

export interface SummarizedOrderFlower {
  key: string;
  name: string;
  count: number;
  hasColorOptions: boolean;
  isSizeOption: boolean;
  colorLabel: string;
  colorHex: string;
}

const ORDERS_STORAGE_KEY = "vision_florist_orders_v1";

export function summarizeOrderFlowers(
  flowers: BouquetFlowerItem[]
): SummarizedOrderFlower[] {
  const map = new Map<string, SummarizedOrderFlower>();

  for (const item of flowers) {
    const normName = normalizeFlowerName(item.name);
    const def = getFlowerDef(normName);
    const hasColorOptions = def.colors.length > 1;
    const colorOpt = getFlowerColorOption(item.name, item.color);
    const key = `${normName}::${colorOpt.id}`;

    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(key, {
        key,
        name: def.name,
        count: 1,
        hasColorOptions,
        isSizeOption: normName === "white-gipso",
        colorLabel: colorOpt.label,
        colorHex: colorOpt.hex,
      });
    }
  }

  return Array.from(map.values());
}

export function getOrderDetails(bouquet: BouquetData) {
  const flowers = summarizeOrderFlowers(bouquet.flowers);
  const filler = getFillerByIndex(bouquet.fillerId ?? bouquet.bush);
  const wrap = getWrapById(bouquet.wrapId);
  return { flowers, filler, wrap };
}

export function loadLocalOrders(): BouquetOrder[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalOrder(order: BouquetOrder): void {
  if (typeof window === "undefined") return;
  try {
    const existing = loadLocalOrders().filter(
      (o) => o.orderId !== order.orderId
    );
    localStorage.setItem(
      ORDERS_STORAGE_KEY,
      JSON.stringify([order, ...existing])
    );
  } catch {
    // ignore storage quota errors
  }
}

export function removeLocalOrder(orderId: string): void {
  if (typeof window === "undefined") return;
  try {
    const filtered = loadLocalOrders().filter((o) => o.orderId !== orderId);
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(filtered));
  } catch {
    // ignore storage errors
  }
}
