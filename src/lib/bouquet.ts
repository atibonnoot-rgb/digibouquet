export type BouquetMode = "color" | "mono";

export const FLOWERS = [
  "rose",
  "carnations",
  "chrysanthemum",
  "oriental-lily",
  "asiatic-lily",
  "white-orchid",
  "purple-orchid",
  "glads",
  "sunflower",
] as const;

export type FlowerName = (typeof FLOWERS)[number];

export const FLOWER_LABELS: Record<FlowerName, string> = {
  rose: "Rose",
  carnations: "Carnations",
  chrysanthemum: "Chrysanthemum",
  "oriental-lily": "Oriental Lily",
  "asiatic-lily": "Asiatic Lily",
  "white-orchid": "White Orchid",
  "purple-orchid": "Purple Orchid",
  glads: "Glads",
  sunflower: "Sunflower",
};

export function getFlowerLabel(name: string): string {
  if (name in FLOWER_LABELS) {
    return FLOWER_LABELS[name as FlowerName];
  }
  return name.replace(/-/g, " ");
}

export function getFlowerImagePath(
  name: string,
  variant: BouquetMode | "full"
): string {
  return `/assets/${variant}/flowers/${name}.png`;
}

export interface GreeneryFiller {
  id: string;
  name: string;
  description: string;
  image: string;
}

export const GREENERY_FILLERS: GreeneryFiller[] = [
  {
    id: "none",
    name: "No Greenery (Wrap Only)",
    description: "Clean kraft paper wrap with your selected blooms only",
    image: "/assets/wraps/none.png",
  },
  {
    id: "eucalyptus",
    name: "Eucalyptus",
    description: "Silver dollar or seeded; modern & minimalist",
    image: "/assets/wraps/eucalyptus.png",
  },
  {
    id: "ruscus",
    name: "Ruscus",
    description: "Italian or Israeli; glossy dark green leaves",
    image: "/assets/wraps/ruscus.png",
  },
  {
    id: "ferns",
    name: "Ferns",
    description: "Asparagus, Boston, or Leatherleaf; classic & airy",
    image: "/assets/wraps/ferns.png",
  },
  {
    id: "kamini",
    name: "Kamini / Murraya",
    description: "Mock orange leaves; small, glossy staple filler",
    image: "/assets/wraps/kamini.jpg",
  },
  {
    id: "song-of-india",
    name: "Song of India",
    description: "Dracaena; green-and-yellow striped leaves for height",
    image: "/assets/wraps/song-of-india.jpg",
  },
  {
    id: "golden-cypress",
    name: "Golden Cypress / Thuja",
    description: "Feathery, pine-like evergreen sprigs",
    image: "/assets/wraps/golden-cypress.png",
  },
  {
    id: "palm-leaves",
    name: "Palm Leaves",
    description: "Areca or Fan palm fronds for tropical structure",
    image: "/assets/wraps/palm-leaves.jpg",
  },
  {
    id: "monstera",
    name: "Monstera Leaves",
    description: "Large, split leaves used as statement backing",
    image: "/assets/wraps/monstera.jpg",
  },
  {
    id: "gypsophila",
    name: "Gypsophila / Baby's Breath",
    description: "Delicate clouds of tiny white blossoms",
    image: "/assets/wraps/gypsophila.jpg",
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
  bush: number; // index into GREENERY_FILLERS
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

// Radial dome coordinates inside the kraft paper floral pocket
export const BOUQUET_SLOTS: Array<{ x: number; y: number; scale: number; z: number }> = [
  { x: 50, y: 42, scale: 1.1, z: 14 },  // center focal bloom
  { x: 26, y: 34, scale: 0.95, z: 12 }, // upper left
  { x: 74, y: 35, scale: 0.98, z: 12 }, // upper right
  { x: 48, y: 20, scale: 0.92, z: 11 }, // top crown
  { x: 18, y: 54, scale: 0.94, z: 13 }, // mid left
  { x: 82, y: 53, scale: 0.94, z: 13 }, // mid right
  { x: 35, y: 64, scale: 1.0, z: 15 },  // lower left
  { x: 65, y: 64, scale: 1.0, z: 15 },  // lower right
  { x: 50, y: 72, scale: 0.95, z: 16 }, // bottom center nestle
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
    bush: 1,
    fillerId: "eucalyptus",
    createdAt: "3/27/2026",
    card: { dear: "Friend,", message: "Thinking of you today!", sincerely: "Me" },
    flowers: [
      { name: "rose", rotation: -4 },
      { name: "carnations", rotation: 3 },
      { name: "chrysanthemum", rotation: -2 },
      { name: "white-orchid", rotation: 5 },
      { name: "asiatic-lily", rotation: -5 },
      { name: "glads", rotation: 2 },
    ],
  },
  {
    id: "garden-2",
    mode: "mono",
    bush: 2,
    fillerId: "ruscus",
    createdAt: "3/26/2026",
    card: { dear: "Beloved,", message: "In black and white.", sincerely: "Secret Admirer" },
    flowers: [
      { name: "rose", rotation: 4 },
      { name: "oriental-lily", rotation: -3 },
      { name: "purple-orchid", rotation: 2 },
      { name: "white-orchid", rotation: -5 },
      { name: "carnations", rotation: 4 },
      { name: "glads", rotation: -2 },
      { name: "sunflower", rotation: 3 },
    ],
  },
  {
    id: "garden-3",
    mode: "color",
    bush: 3,
    fillerId: "ferns",
    createdAt: "3/25/2026",
    card: { dear: "Mom,", message: "Happy birthday!", sincerely: "Love" },
    flowers: [
      { name: "sunflower", rotation: -3 },
      { name: "chrysanthemum", rotation: 4 },
      { name: "glads", rotation: -4 },
      { name: "carnations", rotation: 2 },
      { name: "asiatic-lily", rotation: -2 },
      { name: "rose", rotation: 5 },
      { name: "purple-orchid", rotation: -3 },
      { name: "white-orchid", rotation: 1 },
    ],
  },
  {
    id: "garden-4",
    mode: "color",
    bush: 8,
    fillerId: "monstera",
    createdAt: "3/24/2026",
    card: { dear: "You,", message: "Just because.", sincerely: "Always" },
    flowers: [
      { name: "white-orchid", rotation: 3 },
      { name: "oriental-lily", rotation: -4 },
      { name: "purple-orchid", rotation: 2 },
      { name: "chrysanthemum", rotation: -3 },
      { name: "carnations", rotation: 4 },
      { name: "rose", rotation: -1 },
    ],
  },
  {
    id: "garden-5",
    mode: "mono",
    bush: 9,
    fillerId: "gypsophila",
    createdAt: "3/22/2026",
    card: { dear: "Sam,", message: "Congratulations!", sincerely: "Alex" },
    flowers: [
      { name: "sunflower", rotation: -2 },
      { name: "asiatic-lily", rotation: 4 },
      { name: "carnations", rotation: -5 },
      { name: "chrysanthemum", rotation: 3 },
      { name: "glads", rotation: -2 },
      { name: "rose", rotation: 4 },
    ],
  },
  {
    id: "garden-6",
    mode: "color",
    bush: 5,
    fillerId: "song-of-india",
    createdAt: "3/20/2026",
    card: { dear: "Sunshine,", message: "Bright days ahead.", sincerely: "Yours" },
    flowers: [
      { name: "sunflower", rotation: -4 },
      { name: "oriental-lily", rotation: 2 },
      { name: "glads", rotation: -3 },
      { name: "carnations", rotation: 5 },
      { name: "chrysanthemum", rotation: -2 },
      { name: "white-orchid", rotation: 3 },
      { name: "purple-orchid", rotation: -4 },
    ],
  },
];
