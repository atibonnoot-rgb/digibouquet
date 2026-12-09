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
  image: string;
  frontImage: string;
}

export const GREENERY_FILLERS: GreeneryFiller[] = [
  {
    id: "aspera",
    name: "Aspera",
    description: "Feathery, airy asparagus fern fronds",
    image: "/assets/fillers/aspera.png",
    frontImage: "/assets/fillers/aspera-front.png",
  },
  {
    id: "tuja",
    name: "Tuja",
    description: "Lush evergreen thuja foliage sprigs",
    image: "/assets/fillers/tuja.png",
    frontImage: "/assets/fillers/tuja-front.png",
  },
  {
    id: "white-jipso",
    name: "White Jipso",
    description: "Delicate clouds of tiny white baby's breath",
    image: "/assets/fillers/white-jipso.png",
    frontImage: "/assets/fillers/white-jipso-front.png",
  },
  {
    id: "song-of-india",
    name: "Song of India",
    description: "Glossy green-and-gold striped tropical leaves",
    image: "/assets/fillers/song-of-india.png",
    frontImage: "/assets/fillers/song-of-india-front.png",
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

const LEGACY_FILLER_MAP: Record<string, string> = {
  ferns: "aspera",
  "golden-cypress": "tuja",
  gypsophila: "white-jipso",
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
    bush: 0,
    fillerId: "aspera",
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
    fillerId: "tuja",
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
    fillerId: "white-jipso",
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
    bush: 3,
    fillerId: "song-of-india",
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
    bush: 2,
    fillerId: "white-jipso",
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
    bush: 3,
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
