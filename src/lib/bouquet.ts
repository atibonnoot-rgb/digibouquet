export type BouquetMode = "color" | "mono";

export const FLOWERS = [
  "rose",
  "carnation",
  "chrysanthemum",
  "oriental-lily",
  "asiatic-lily",
  "white-orchid",
  "purple-orchid",
  "gladiolus",
  "sunflower",
] as const;

export type FlowerName = (typeof FLOWERS)[number];

export interface FlowerColorOption {
  id: string;
  label: string;
  hex: string;
  image: string;
}

export interface FlowerDefinition {
  id: FlowerName;
  name: string;
  tier: "spire" | "statement" | "focal";
  baseScale: number;
  baseRotation?: number;
  colors: FlowerColorOption[];
}

export const FLOWER_CATALOG: FlowerDefinition[] = [
  {
    id: "rose",
    name: "Rose",
    tier: "focal",
    baseScale: 1.0,
    colors: [
      { id: "crimson", label: "Crimson", hex: "#C92836", image: "/assets/flowers/rose/crimson.webp" },
    ],
  },
  {
    id: "carnation",
    name: "Carnation",
    tier: "focal",
    baseScale: 0.98,
    colors: [
      { id: "peach", label: "Peach", hex: "#F6B49B", image: "/assets/flowers/carnation/peach.webp" },
      { id: "pink", label: "Pink", hex: "#F399B2", image: "/assets/flowers/carnation/pink.webp" },
      { id: "red", label: "Red", hex: "#D83A44", image: "/assets/flowers/carnation/red.webp" },
      { id: "white", label: "White", hex: "#F4F1EA", image: "/assets/flowers/carnation/white.webp" },
    ],
  },
  {
    id: "chrysanthemum",
    name: "Chrysanthemum",
    tier: "focal",
    baseScale: 1.02,
    colors: [
      { id: "coral", label: "Coral", hex: "#F27E6D", image: "/assets/flowers/chrysanthemum/coral.webp" },
      { id: "white", label: "White", hex: "#F4F1EA", image: "/assets/flowers/chrysanthemum/white.webp" },
      { id: "yellow", label: "Yellow", hex: "#F5D24E", image: "/assets/flowers/chrysanthemum/yellow.webp" },
    ],
  },
  {
    id: "oriental-lily",
    name: "Oriental Lily",
    tier: "statement",
    baseScale: 1.08,
    colors: [
      { id: "pink", label: "Pink", hex: "#F19AB4", image: "/assets/flowers/oriental-lily/pink.webp" },
      { id: "white", label: "White", hex: "#F4F1EA", image: "/assets/flowers/oriental-lily/white.webp" },
    ],
  },
  {
    id: "asiatic-lily",
    name: "Asiatic Lily",
    tier: "statement",
    baseScale: 1.06,
    colors: [
      { id: "orange", label: "Orange", hex: "#F27D3B", image: "/assets/flowers/asiatic-lily/orange.webp" },
      { id: "pink", label: "Pink", hex: "#F29AB0", image: "/assets/flowers/asiatic-lily/pink.webp" },
      { id: "yellow", label: "Yellow", hex: "#F5CE4B", image: "/assets/flowers/asiatic-lily/yellow.webp" },
    ],
  },
  {
    id: "white-orchid",
    name: "White Orchid",
    tier: "statement",
    baseScale: 1.04,
    colors: [
      { id: "white", label: "White", hex: "#F4F1EA", image: "/assets/flowers/white-orchid/white.webp" },
    ],
  },
  {
    id: "purple-orchid",
    name: "Purple Orchid",
    tier: "statement",
    baseScale: 1.04,
    colors: [
      { id: "purple", label: "Purple", hex: "#9A6BBF", image: "/assets/flowers/purple-orchid/purple.webp" },
    ],
  },
  {
    id: "gladiolus",
    name: "Gladiolus",
    tier: "spire",
    baseScale: 1.24,
    baseRotation: -36,
    colors: [
      { id: "coral", label: "Coral", hex: "#F28674", image: "/assets/flowers/gladiolus/coral.webp" },
      { id: "pink", label: "Pink", hex: "#F4A2B8", image: "/assets/flowers/gladiolus/pink.webp" },
      { id: "red", label: "Red", hex: "#DA3D48", image: "/assets/flowers/gladiolus/red.webp" },
      { id: "white", label: "White", hex: "#F4F1EA", image: "/assets/flowers/gladiolus/white.webp" },
      { id: "yellow", label: "Yellow", hex: "#F5D24E", image: "/assets/flowers/gladiolus/yellow.webp" },
    ],
  },
  {
    id: "sunflower",
    name: "Sunflower",
    tier: "focal",
    baseScale: 1.04,
    colors: [
      { id: "golden-yellow", label: "Golden Yellow", hex: "#F2B824", image: "/assets/flowers/sunflower/golden-yellow.webp" },
    ],
  },
];

const FLOWER_MAP: Record<string, FlowerDefinition> = Object.fromEntries(
  FLOWER_CATALOG.map((f) => [f.id, f])
);

export function getFlowerDef(name: string): FlowerDefinition {
  return FLOWER_MAP[name] ?? FLOWER_CATALOG[0];
}

export function getFlowerLabel(name: string): string {
  return FLOWER_MAP[name]?.name ?? name.replace(/-/g, " ");
}

export function getFlowerColorOption(
  name: string,
  colorId?: string
): FlowerColorOption {
  const def = getFlowerDef(name);
  if (colorId) {
    const found = def.colors.find((c) => c.id === colorId);
    if (found) return found;
  }
  return def.colors[0];
}

export function getFlowerImagePath(name: string, colorId?: string): string {
  return getFlowerColorOption(name, colorId).image;
}

export function getFlowerScale(name: string): number {
  return FLOWER_MAP[name]?.baseScale ?? 1;
}

export function getFlowerBaseRotation(name: string): number {
  return FLOWER_MAP[name]?.baseRotation ?? 0;
}

export interface GreeneryFiller {
  id: string;
  name: string;
  description: string;
  image: string;
}

export const GREENERY_FILLERS: GreeneryFiller[] = [
  {
    id: "aspera",
    name: "Aspera",
    description: "Feathery, airy asparagus fern fronds",
    image: "/assets/fillers/aspera.webp",
  },
  {
    id: "tuja",
    name: "Tuja",
    description: "Lush evergreen thuja foliage sprigs",
    image: "/assets/fillers/tuja.webp",
  },
  {
    id: "white-gipso",
    name: "White Gipso",
    description: "Delicate clouds of tiny white baby's breath",
    image: "/assets/fillers/white-gipso.webp",
  },
  {
    id: "song-of-india",
    name: "Song of India",
    description: "Glossy green-and-gold striped tropical leaves",
    image: "/assets/fillers/song-of-india.webp",
  },
];

export interface BouquetWrapOption {
  id: string;
  name: string;
  swatchHex: string;
  image: string;
}

export const BOUQUET_WRAPS: BouquetWrapOption[] = [
  {
    id: "warm-sand",
    name: "Brown Paper",
    swatchHex: "#D2B495",
    image: "/assets/wraps/warm-sand.webp",
  },
  {
    id: "blush-pink",
    name: "Blush Pink",
    swatchHex: "#E6C2C7",
    image: "/assets/wraps/blush-pink.webp",
  },
  {
    id: "powder-blue",
    name: "Powder Blue",
    swatchHex: "#C0D2E2",
    image: "/assets/wraps/powder-blue.webp",
  },
  {
    id: "creamy-white",
    name: "Creamy White",
    swatchHex: "#F1ECE1",
    image: "/assets/wraps/creamy-white.webp",
  },
  {
    id: "matte-black",
    name: "Matte Black",
    swatchHex: "#2B2B2D",
    image: "/assets/wraps/matte-black.webp",
  },
  {
    id: "violet",
    name: "Violet",
    swatchHex: "#7A4B9E",
    image: "/assets/wraps/violet.webp",
  },
  {
    id: "red",
    name: "Red",
    swatchHex: "#C62839",
    image: "/assets/wraps/red.webp",
  },
  {
    id: "yellow",
    name: "Yellow",
    swatchHex: "#F2C94C",
    image: "/assets/wraps/yellow.webp",
  },
];

export function getWrapById(wrapId?: string): BouquetWrapOption {
  if (wrapId) {
    const found = BOUQUET_WRAPS.find((w) => w.id === wrapId);
    if (found) return found;
  }
  return BOUQUET_WRAPS[0];
}

export interface BouquetFlowerItem {
  name: FlowerName;
  color?: string;
  rotation: number;
}

export interface BouquetCard {
  dear: string;
  message: string;
  sincerely: string;
}

export interface BouquetData {
  id: string;
  mode?: BouquetMode;
  flowers: BouquetFlowerItem[];
  bush: number;
  fillerId?: string;
  wrapId?: string;
  card: BouquetCard;
  createdAt: string;
}

const LEGACY_FILLER_MAP: Record<string, string> = {
  ferns: "aspera",
  "golden-cypress": "tuja",
  gypsophila: "white-gipso",
  "white-jipso": "white-gipso",
};

export function getFillerByIndex(indexOrId: number | string): GreeneryFiller {
  if (typeof indexOrId === "string") {
    const mapped = LEGACY_FILLER_MAP[indexOrId] ?? indexOrId;
    const found = GREENERY_FILLERS.find((f) => f.id === mapped);
    if (found) return found;
  }
  const idx =
    typeof indexOrId === "number" && indexOrId >= 0
      ? indexOrId % GREENERY_FILLERS.length
      : 0;
  return GREENERY_FILLERS[idx];
}

export function randomRotation(): number {
  return Math.round((Math.random() * 14 - 7) * 10) / 10;
}

function tierRank(name: FlowerName): number {
  const tier = FLOWER_MAP[name]?.tier ?? "focal";
  if (tier === "spire") return 0;
  if (tier === "statement") return 1;
  return 2;
}

export function arrangeFlowerList(
  items: Array<{ name: FlowerName; color?: string }>
): BouquetFlowerItem[] {
  const copy = items.map((item, idx) => ({
    name: item.name,
    color: item.color,
    // Subtle deterministic micro-variation so bouquets look natural, never random
    rotation: ((idx % 3) - 1) * 2,
  }));
  copy.sort((a, b) => tierRank(a.name) - tierRank(b.name));
  return copy;
}

const SPIRE_FAN_SLOTS: Record<number, BouquetSlot[]> = {
  1: [{ x: 50, y: 15, scale: 1.28, z: 7, tilt: 0 }],
  2: [
    { x: 38, y: 18, scale: 1.25, z: 7, tilt: -10 },
    { x: 62, y: 18, scale: 1.25, z: 7, tilt: 10 },
  ],
  3: [
    { x: 50, y: 12, scale: 1.3, z: 6, tilt: 0 },
    { x: 31, y: 20, scale: 1.24, z: 7, tilt: -12 },
    { x: 69, y: 20, scale: 1.24, z: 7, tilt: 12 },
  ],
};

const SPIRE_LOWER_SLOTS: BouquetSlot[] = [
  { x: 50, y: 54, scale: 1.1, z: 12, tilt: 0 },
  { x: 35, y: 58, scale: 1.06, z: 13, tilt: -8 },
  { x: 65, y: 58, scale: 1.06, z: 13, tilt: 8 },
];

export function getBouquetSlot(
  index: number,
  items: BouquetFlowerItem[]
): BouquetSlot {
  const spireIndices: number[] = [];
  const domeIndices: number[] = [];

  items.forEach((item, i) => {
    if (FLOWER_MAP[item.name]?.tier === "spire") {
      spireIndices.push(i);
    } else {
      domeIndices.push(i);
    }
  });

  const spirePos = spireIndices.indexOf(index);
  if (spirePos !== -1) {
    if (spirePos < 3) {
      const fanCount = Math.min(spireIndices.length, 3);
      return SPIRE_FAN_SLOTS[fanCount][spirePos];
    }
    return SPIRE_LOWER_SLOTS[(spirePos - 3) % SPIRE_LOWER_SLOTS.length];
  }

  const domePos = domeIndices.indexOf(index);
  const domeSlots = getSlotsForCount(domeIndices.length);
  const slot = domeSlots[domePos] ?? domeSlots[domeSlots.length - 1];
  if (spireIndices.length > 0) {
    return {
      ...slot,
      y: Math.min(64, slot.y + 8),
      z: slot.z + 3,
    };
  }
  return slot;
}

export function shuffleItems(items: BouquetFlowerItem[]): BouquetFlowerItem[] {
  return arrangeFlowerList(items);
}

export interface BouquetSlot {
  x: number;
  y: number;
  scale: number;
  z: number;
  tilt: number;
}

const DOME_LAYOUTS: Record<number, BouquetSlot[]> = {
  1: [{ x: 50, y: 50, scale: 1.12, z: 14, tilt: -2 }],
  2: [
    { x: 37, y: 46, scale: 1.02, z: 12, tilt: -8 },
    { x: 63, y: 48, scale: 1.04, z: 14, tilt: 8 },
  ],
  3: [
    { x: 50, y: 36, scale: 1.0, z: 11, tilt: 1 },
    { x: 32, y: 53, scale: 1.0, z: 13, tilt: -10 },
    { x: 68, y: 53, scale: 1.0, z: 14, tilt: 10 },
  ],
  4: [
    { x: 50, y: 30, scale: 0.96, z: 10, tilt: 1 },
    { x: 28, y: 46, scale: 0.96, z: 12, tilt: -11 },
    { x: 72, y: 46, scale: 0.96, z: 12, tilt: 11 },
    { x: 50, y: 56, scale: 1.04, z: 15, tilt: -2 },
  ],
  5: [
    { x: 35, y: 31, scale: 0.94, z: 10, tilt: -9 },
    { x: 65, y: 31, scale: 0.94, z: 10, tilt: 9 },
    { x: 25, y: 52, scale: 0.96, z: 12, tilt: -13 },
    { x: 75, y: 52, scale: 0.96, z: 12, tilt: 13 },
    { x: 50, y: 55, scale: 1.06, z: 15, tilt: 1 },
  ],
  6: [
    { x: 50, y: 27, scale: 0.96, z: 9, tilt: 0 },
    { x: 29, y: 37, scale: 0.92, z: 10, tilt: -10 },
    { x: 71, y: 37, scale: 0.92, z: 10, tilt: 10 },
    { x: 24, y: 56, scale: 0.96, z: 13, tilt: -13 },
    { x: 76, y: 56, scale: 0.96, z: 13, tilt: 13 },
    { x: 50, y: 57, scale: 1.06, z: 16, tilt: -1 },
  ],
};

const EXTENDED_SLOTS: BouquetSlot[] = [
  { x: 50, y: 27, scale: 0.96, z: 9, tilt: 0 },
  { x: 29, y: 37, scale: 0.92, z: 10, tilt: -10 },
  { x: 71, y: 37, scale: 0.92, z: 10, tilt: 10 },
  { x: 24, y: 56, scale: 0.96, z: 13, tilt: -13 },
  { x: 76, y: 56, scale: 0.96, z: 13, tilt: 13 },
  { x: 50, y: 57, scale: 1.06, z: 16, tilt: -1 },
];

export function getSlotsForCount(count: number): BouquetSlot[] {
  if (count <= 0) return [];
  if (count <= 6) return DOME_LAYOUTS[count];
  return EXTENDED_SLOTS;
}

const STORAGE_KEY = "digibouquet_saved_v1";

export function saveBouquet(bouquet: BouquetData): void {
  if (typeof window === "undefined") return;
  try {
    const existing = loadAllSavedBouquets();
    const filtered = existing.filter((b) => b.id !== bouquet.id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify([bouquet, ...filtered]));
  } catch {
    // ignore storage quota errors
  }
}

export function loadBouquetById(id: string): BouquetData | null {
  if (typeof window === "undefined") return null;
  try {
    const all = loadAllSavedBouquets();
    return all.find((b) => b.id === id) ?? null;
  } catch {
    return null;
  }
}

export function loadAllSavedBouquets(): BouquetData[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const SAMPLE_GARDEN_BOUQUETS: BouquetData[] = [
  {
    id: "garden-1",
    mode: "color",
    bush: 0,
    fillerId: "aspera",
    wrapId: "warm-sand",
    createdAt: "3/27/2026",
    card: { dear: "Friend,", message: "Thinking of you today!", sincerely: "Me" },
    flowers: [
      { name: "gladiolus", color: "coral", rotation: -3 },
      { name: "oriental-lily", color: "pink", rotation: 4 },
      { name: "white-orchid", color: "white", rotation: -2 },
      { name: "carnation", color: "peach", rotation: 3 },
      { name: "chrysanthemum", color: "coral", rotation: -4 },
      { name: "rose", color: "crimson", rotation: 2 },
    ],
  },
  {
    id: "garden-2",
    mode: "color",
    bush: 2,
    fillerId: "white-gipso",
    wrapId: "blush-pink",
    createdAt: "3/26/2026",
    card: { dear: "Beloved,", message: "Soft blooms for you.", sincerely: "Secret Admirer" },
    flowers: [
      { name: "oriental-lily", color: "white", rotation: -3 },
      { name: "purple-orchid", color: "purple", rotation: 3 },
      { name: "carnation", color: "pink", rotation: -2 },
      { name: "carnation", color: "white", rotation: 4 },
      { name: "rose", color: "crimson", rotation: -1 },
    ],
  },
  {
    id: "garden-3",
    mode: "color",
    bush: 1,
    fillerId: "tuja",
    wrapId: "powder-blue",
    createdAt: "3/25/2026",
    card: { dear: "Mom,", message: "Happy birthday!", sincerely: "Love" },
    flowers: [
      { name: "gladiolus", color: "yellow", rotation: -2 },
      { name: "asiatic-lily", color: "yellow", rotation: 4 },
      { name: "sunflower", color: "golden-yellow", rotation: -3 },
      { name: "chrysanthemum", color: "white", rotation: 2 },
      { name: "carnation", color: "red", rotation: -4 },
    ],
  },
  {
    id: "garden-4",
    mode: "color",
    bush: 3,
    fillerId: "song-of-india",
    wrapId: "creamy-white",
    createdAt: "3/24/2026",
    card: { dear: "You,", message: "Just because.", sincerely: "Always" },
    flowers: [
      { name: "asiatic-lily", color: "pink", rotation: 3 },
      { name: "white-orchid", color: "white", rotation: -4 },
      { name: "purple-orchid", color: "purple", rotation: 2 },
      { name: "chrysanthemum", color: "coral", rotation: -3 },
      { name: "rose", color: "crimson", rotation: 1 },
    ],
  },
  {
    id: "garden-5",
    mode: "color",
    bush: 2,
    fillerId: "white-gipso",
    wrapId: "matte-black",
    createdAt: "3/22/2026",
    card: { dear: "Sam,", message: "Congratulations!", sincerely: "Alex" },
    flowers: [
      { name: "gladiolus", color: "white", rotation: -2 },
      { name: "oriental-lily", color: "white", rotation: 4 },
      { name: "white-orchid", color: "white", rotation: -4 },
      { name: "rose", color: "crimson", rotation: 2 },
      { name: "carnation", color: "red", rotation: -2 },
    ],
  },
  {
    id: "garden-6",
    mode: "color",
    bush: 0,
    fillerId: "aspera",
    wrapId: "warm-sand",
    createdAt: "3/20/2026",
    card: { dear: "Sunshine,", message: "Bright days ahead.", sincerely: "Yours" },
    flowers: [
      { name: "asiatic-lily", color: "orange", rotation: -3 },
      { name: "sunflower", color: "golden-yellow", rotation: 2 },
      { name: "chrysanthemum", color: "yellow", rotation: -3 },
      { name: "gladiolus", color: "pink", rotation: 4 },
      { name: "carnation", color: "peach", rotation: -2 },
    ],
  },
];

export const FLOWER_PRICES: Record<FlowerName, number> = {
  rose: 30,
  carnation: 30,
  chrysanthemum: 85, // ₹70–₹100 range
  "oriental-lily": 250,
  "asiatic-lily": 150,
  "white-orchid": 80,
  "purple-orchid": 80,
  gladiolus: 70,
  sunflower: 250,
};

export const FILLER_PRICES: Record<string, number> = {
  aspera: 0,
  tuja: 0,
  "white-gipso": 100,
  "song-of-india": 0,
};

export const WRAP_PRICE = 200;
export const MAKING_CHARGE = 100;
export const UPI_VPA = "MAB.037349034840155@AXISBANK";

export function calculateBouquetTotal(
  bouquet: Pick<BouquetData, "flowers" | "fillerId" | "bush">
): number {
  const flowersCost = bouquet.flowers.reduce(
    (sum, item) => sum + (FLOWER_PRICES[item.name] ?? 0),
    0
  );
  const filler = getFillerByIndex(bouquet.fillerId ?? bouquet.bush);
  const fillerCost = FILLER_PRICES[filler.id] ?? 0;
  return flowersCost + fillerCost + WRAP_PRICE + MAKING_CHARGE;
}

export function buildUpiPaymentUrl(amount: number): string {
  const params = new URLSearchParams({
    pa: UPI_VPA,
    pn: "VISION FLORIST",
    mc: "5193",
    am: String(amount),
    cu: "INR",
    tn: "Vision Florist Bouquet",
  });
  return `upi://pay?${params.toString()}`;
}
