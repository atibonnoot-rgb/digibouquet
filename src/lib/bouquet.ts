export type BouquetMode = "color" | "mono";

export const FLOWERS = [
  "orchid",
  "tulip",
  "dahlia",
  "anemone",
  "carnation",
  "zinnia",
  "ranunculus",
  "sunflower",
  "lily",
  "daisy",
  "peony",
  "rose",
] as const;

export type FlowerName = (typeof FLOWERS)[number];

export interface GreeneryFiller {
  id: string;
  name: string;
  description: string;
}

export const GREENERY_FILLERS: GreeneryFiller[] = [
  {
    id: "eucalyptus",
    name: "Eucalyptus",
    description: "Silver dollar or seeded; modern & minimalist",
  },
  {
    id: "ruscus",
    name: "Ruscus",
    description: "Italian or Israeli; glossy dark green leaves",
  },
  {
    id: "ferns",
    name: "Ferns",
    description: "Asparagus, Boston, or Leatherleaf; classic & airy",
  },
  {
    id: "kamini",
    name: "Kamini / Murraya",
    description: "Mock orange leaves; small, glossy staple filler",
  },
  {
    id: "song-of-india",
    name: "Song of India",
    description: "Dracaena; green-and-yellow striped leaves for height",
  },
  {
    id: "golden-cypress",
    name: "Golden Cypress / Thuja",
    description: "Feathery, pine-like evergreen sprigs",
  },
  {
    id: "palm-leaves",
    name: "Palm Leaves",
    description: "Areca or Fan palm fronds for tropical structure",
  },
  {
    id: "monstera",
    name: "Monstera Leaves",
    description: "Large, split leaves used as statement backing",
  },
  {
    id: "gypsophila",
    name: "Gypsophila / Baby's Breath",
    description: "Delicate clouds of tiny white blossoms",
  },
];

export interface BouquetFlowerItem {
  name: FlowerName;
  rotation: number;
}

export interface BouquetCard {
  dear: string;
  message: string;
  sincerely: string;
}

export interface BouquetData {
  id: string;
  mode: BouquetMode;
  flowers: BouquetFlowerItem[];
  bush: number; // 0..8 index into GREENERY_FILLERS (or legacy 1..5)
  fillerId?: string;
  card: BouquetCard;
  createdAt: string;
}

export function getFillerByIndex(indexOrId: number | string): GreeneryFiller {
  if (typeof indexOrId === "string") {
    const found = GREENERY_FILLERS.find((f) => f.id === indexOrId);
    if (found) return found;
  }
  const idx =
    typeof indexOrId === "number" && indexOrId >= 0
      ? indexOrId % GREENERY_FILLERS.length
      : 0;
  return GREENERY_FILLERS[idx];
}

export function randomRotation(): number {
  return Math.round((Math.random() * 16 - 8) * 10) / 10;
}

export function buildFlowerItems(counts: Record<FlowerName, number>): BouquetFlowerItem[] {
  const items: BouquetFlowerItem[] = [];
  for (const name of FLOWERS) {
    const count = counts[name] || 0;
    for (let i = 0; i < count; i++) {
      items.push({ name, rotation: randomRotation() });
    }
  }
  return shuffleItems(items);
}

export function shuffleItems(items: BouquetFlowerItem[]): BouquetFlowerItem[] {
  const copy = items.map((item) => ({
    ...item,
    rotation: randomRotation(),
  }));
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Organic radial dome coordinates (x%, y%, scale, zIndex) modeled after the wrapped bouquet reference
export const BOUQUET_SLOTS: Array<{ x: number; y: number; scale: number; z: number }> = [
  { x: 50, y: 40, scale: 1.12, z: 14 }, // center focal bloom
  { x: 26, y: 31, scale: 0.96, z: 12 }, // upper left
  { x: 74, y: 32, scale: 1.0, z: 12 },  // upper right
  { x: 47, y: 20, scale: 0.92, z: 11 }, // top crown
  { x: 18, y: 50, scale: 0.95, z: 13 }, // mid left
  { x: 82, y: 49, scale: 0.94, z: 13 }, // mid right
  { x: 35, y: 59, scale: 1.02, z: 15 }, // lower left
  { x: 65, y: 59, scale: 1.02, z: 15 }, // lower right
  { x: 51, y: 65, scale: 0.96, z: 16 }, // bottom center nestle
  { x: 64, y: 22, scale: 0.88, z: 11 }, // upper-right accent
];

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
    fillerId: "eucalyptus",
    createdAt: "3/27/2026",
    card: { dear: "Friend,", message: "Thinking of you today!", sincerely: "Me" },
    flowers: [
      { name: "peony", rotation: -4 },
      { name: "ranunculus", rotation: 3 },
      { name: "anemone", rotation: -2 },
      { name: "daisy", rotation: 5 },
      { name: "tulip", rotation: -5 },
      { name: "carnation", rotation: 2 },
    ],
  },
  {
    id: "garden-2",
    mode: "mono",
    bush: 1,
    fillerId: "ruscus",
    createdAt: "3/26/2026",
    card: { dear: "Beloved,", message: "In black and white.", sincerely: "Secret Admirer" },
    flowers: [
      { name: "rose", rotation: 4 },
      { name: "lily", rotation: -3 },
      { name: "orchid", rotation: 2 },
      { name: "anemone", rotation: -5 },
      { name: "dahlia", rotation: 4 },
      { name: "peony", rotation: -2 },
      { name: "daisy", rotation: 3 },
    ],
  },
  {
    id: "garden-3",
    mode: "color",
    bush: 2,
    fillerId: "ferns",
    createdAt: "3/25/2026",
    card: { dear: "Mom,", message: "Happy birthday!", sincerely: "Love" },
    flowers: [
      { name: "sunflower", rotation: -3 },
      { name: "zinnia", rotation: 4 },
      { name: "dahlia", rotation: -4 },
      { name: "carnation", rotation: 2 },
      { name: "tulip", rotation: -2 },
      { name: "rose", rotation: 5 },
      { name: "orchid", rotation: -3 },
      { name: "daisy", rotation: 1 },
    ],
  },
  {
    id: "garden-4",
    mode: "color",
    bush: 7,
    fillerId: "monstera",
    createdAt: "3/24/2026",
    card: { dear: "You,", message: "Just because.", sincerely: "Always" },
    flowers: [
      { name: "orchid", rotation: 3 },
      { name: "lily", rotation: -4 },
      { name: "peony", rotation: 2 },
      { name: "anemone", rotation: -3 },
      { name: "ranunculus", rotation: 4 },
      { name: "rose", rotation: -1 },
    ],
  },
  {
    id: "garden-5",
    mode: "mono",
    bush: 8,
    fillerId: "gypsophila",
    createdAt: "3/22/2026",
    card: { dear: "Sam,", message: "Congratulations!", sincerely: "Alex" },
    flowers: [
      { name: "sunflower", rotation: -2 },
      { name: "tulip", rotation: 4 },
      { name: "carnation", rotation: -5 },
      { name: "zinnia", rotation: 3 },
      { name: "daisy", rotation: -2 },
      { name: "peony", rotation: 4 },
    ],
  },
  {
    id: "garden-6",
    mode: "color",
    bush: 4,
    fillerId: "song-of-india",
    createdAt: "3/20/2026",
    card: { dear: "Sunshine,", message: "Bright days ahead.", sincerely: "Yours" },
    flowers: [
      { name: "daisy", rotation: -4 },
      { name: "sunflower", rotation: 2 },
      { name: "tulip", rotation: -3 },
      { name: "ranunculus", rotation: 5 },
      { name: "carnation", rotation: -2 },
      { name: "peony", rotation: 3 },
      { name: "zinnia", rotation: -4 },
    ],
  },
];
