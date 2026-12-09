export type BouquetMode = "color";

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

export interface FlowerProfile {
  label: string;
  tier: "spire" | "statement" | "focal";
  baseScale: number;
}

export const FLOWER_PROFILES: Record<FlowerName, FlowerProfile> = {
  rose: { label: "Rose", tier: "focal", baseScale: 1.02 },
  carnations: { label: "Carnations", tier: "focal", baseScale: 1.0 },
  chrysanthemum: { label: "Chrysanthemum", tier: "focal", baseScale: 1.04 },
  "oriental-lily": { label: "Oriental Lily", tier: "statement", baseScale: 1.1 },
  "asiatic-lily": { label: "Asiatic Lily", tier: "statement", baseScale: 1.08 },
  "white-orchid": { label: "White Orchid", tier: "statement", baseScale: 1.06 },
  "purple-orchid": { label: "Purple Orchid", tier: "statement", baseScale: 1.06 },
  glads: { label: "Glads", tier: "spire", baseScale: 1.32 },
  sunflower: { label: "Sunflower", tier: "focal", baseScale: 1.08 },
};

export function getFlowerLabel(name: string): string {
  if (name in FLOWER_PROFILES) {
    return FLOWER_PROFILES[name as FlowerName].label;
  }
  return name.replace(/-/g, " ");
}

export function getFlowerScale(name: string): number {
  if (name in FLOWER_PROFILES) {
    return FLOWER_PROFILES[name as FlowerName].baseScale;
  }
  return 1;
}

export function getFlowerImagePath(
  name: string,
  variant: BouquetMode | "full" = "color"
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
    name: "Wrap Only",
    description: "Clean kraft paper wrap with your selected blooms only",
    image: "/assets/wraps/none.png",
  },
  {
    id: "gypsophila",
    name: "Baby's Breath",
    description: "Delicate clouds of tiny white gypsophila blossoms",
    image: "/assets/wraps/gypsophila.png",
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
    image: "/assets/wraps/kamini.png",
  },
  {
    id: "song-of-india",
    name: "Song of India",
    description: "Dracaena; green-and-yellow striped leaves for height",
    image: "/assets/wraps/song-of-india.png",
  },
  {
    id: "golden-cypress",
    name: "Golden Cypress",
    description: "Feathery, pine-like evergreen sprigs",
    image: "/assets/wraps/golden-cypress.png",
  },
  {
    id: "palm-leaves",
    name: "Palm Leaves",
    description: "Areca or Fan palm fronds for tropical structure",
    image: "/assets/wraps/palm-leaves.png",
  },
  {
    id: "monstera",
    name: "Monstera Leaves",
    description: "Large, split leaves used as statement backing",
    image: "/assets/wraps/monstera.png",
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
  mode?: string;
  flowers: BouquetFlowerItem[];
  bush: number;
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

function randomJitter(maxDeg = 7): number {
  return Math.round((Math.random() * maxDeg * 2 - maxDeg) * 10) / 10;
}

function tierRank(name: FlowerName): number {
  const tier = FLOWER_PROFILES[name]?.tier ?? "focal";
  if (tier === "spire") return 0;
  if (tier === "statement") return 1;
  return 2;
}

/**
 * Curates selected blooms into a lush florist dome:
 * tall spires sit in the back/outer crown, statement blooms frame the mid-arc,
 * and round focal blooms nestle warmly at the front center.
 */
export function buildFlowerItems(
  counts: Record<FlowerName, number>
): BouquetFlowerItem[] {
  const items: BouquetFlowerItem[] = [];
  for (const name of FLOWERS) {
    const count = counts[name] || 0;
    for (let i = 0; i < count; i++) {
      items.push({ name, rotation: randomJitter(6) });
    }
  }
  return arrangeBouquetOrder(items);
}

export function arrangeBouquetOrder(
  items: BouquetFlowerItem[]
): BouquetFlowerItem[] {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  // Sort so spires/statement blooms land in back slots (lower indices) and focal blooms in front
  shuffled.sort((a, b) => tierRank(a.name) - tierRank(b.name));
  return shuffled.map((item) => ({
    ...item,
    rotation: randomJitter(6),
  }));
}

export function shuffleItems(items: BouquetFlowerItem[]): BouquetFlowerItem[] {
  return arrangeBouquetOrder(items);
}

export interface BouquetSlot {
  x: number;
  y: number;
  scale: number;
  z: number;
  tilt: number;
}

/**
 * Tailored dome layouts per bloom count (1..6+) so every bouquet feels
 * balanced, lush, and tucked snugly into the kraft paper pocket.
 */
const DOME_LAYOUTS: Record<number, BouquetSlot[]> = {
  1: [{ x: 50, y: 52, scale: 1.24, z: 14, tilt: -2 }],
  2: [
    { x: 38, y: 48, scale: 1.12, z: 12, tilt: -9 },
    { x: 63, y: 50, scale: 1.14, z: 14, tilt: 8 },
  ],
  3: [
    { x: 50, y: 39, scale: 1.1, z: 11, tilt: 2 },
    { x: 33, y: 55, scale: 1.1, z: 13, tilt: -10 },
    { x: 67, y: 55, scale: 1.1, z: 14, tilt: 10 },
  ],
  4: [
    { x: 50, y: 34, scale: 1.06, z: 10, tilt: 1 },
    { x: 29, y: 49, scale: 1.04, z: 12, tilt: -12 },
    { x: 71, y: 49, scale: 1.04, z: 12, tilt: 12 },
    { x: 50, y: 60, scale: 1.14, z: 15, tilt: -2 },
  ],
  5: [
    { x: 36, y: 34, scale: 1.02, z: 10, tilt: -9 },
    { x: 64, y: 34, scale: 1.02, z: 10, tilt: 9 },
    { x: 26, y: 54, scale: 1.04, z: 12, tilt: -14 },
    { x: 74, y: 54, scale: 1.04, z: 12, tilt: 14 },
    { x: 50, y: 57, scale: 1.16, z: 15, tilt: 1 },
  ],
  6: [
    { x: 50, y: 29, scale: 1.04, z: 9, tilt: 0 },
    { x: 30, y: 39, scale: 0.98, z: 10, tilt: -11 },
    { x: 70, y: 39, scale: 0.98, z: 10, tilt: 11 },
    { x: 25, y: 58, scale: 1.04, z: 13, tilt: -14 },
    { x: 75, y: 58, scale: 1.04, z: 13, tilt: 14 },
    { x: 50, y: 58, scale: 1.15, z: 16, tilt: -2 },
  ],
};

const EXTENDED_SLOTS: BouquetSlot[] = [
  { x: 50, y: 29, scale: 1.04, z: 9, tilt: 0 },
  { x: 30, y: 39, scale: 0.98, z: 10, tilt: -11 },
  { x: 70, y: 39, scale: 0.98, z: 10, tilt: 11 },
  { x: 24, y: 57, scale: 1.02, z: 13, tilt: -14 },
  { x: 76, y: 57, scale: 1.02, z: 13, tilt: 14 },
  { x: 50, y: 56, scale: 1.14, z: 16, tilt: -2 },
  { x: 38, y: 65, scale: 1.02, z: 15, tilt: -6 },
  { x: 62, y: 65, scale: 1.02, z: 15, tilt: 6 },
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
    bush: 1,
    fillerId: "gypsophila",
    createdAt: "3/27/2026",
    card: { dear: "Friend,", message: "Thinking of you today!", sincerely: "Me" },
    flowers: [
      { name: "glads", rotation: -3 },
      { name: "white-orchid", rotation: 4 },
      { name: "rose", rotation: -2 },
      { name: "carnations", rotation: 3 },
      { name: "chrysanthemum", rotation: -4 },
      { name: "rose", rotation: 2 },
    ],
  },
  {
    id: "garden-2",
    mode: "color",
    bush: 2,
    fillerId: "eucalyptus",
    createdAt: "3/26/2026",
    card: { dear: "Beloved,", message: "Soft blooms for a sweet day.", sincerely: "Secret Admirer" },
    flowers: [
      { name: "oriental-lily", rotation: -4 },
      { name: "purple-orchid", rotation: 5 },
      { name: "white-orchid", rotation: -3 },
      { name: "rose", rotation: 2 },
      { name: "carnations", rotation: -2 },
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
      { name: "glads", rotation: 3 },
      { name: "asiatic-lily", rotation: -4 },
      { name: "sunflower", rotation: 2 },
      { name: "chrysanthemum", rotation: -3 },
      { name: "carnations", rotation: 4 },
      { name: "rose", rotation: -1 },
    ],
  },
  {
    id: "garden-4",
    mode: "color",
    bush: 5,
    fillerId: "kamini",
    createdAt: "3/24/2026",
    card: { dear: "You,", message: "Just because.", sincerely: "Always" },
    flowers: [
      { name: "oriental-lily", rotation: 3 },
      { name: "white-orchid", rotation: -4 },
      { name: "purple-orchid", rotation: 4 },
      { name: "rose", rotation: -2 },
      { name: "carnations", rotation: 2 },
    ],
  },
  {
    id: "garden-5",
    mode: "color",
    bush: 1,
    fillerId: "gypsophila",
    createdAt: "3/22/2026",
    card: { dear: "Sam,", message: "Congratulations!", sincerely: "Alex" },
    flowers: [
      { name: "sunflower", rotation: -2 },
      { name: "asiatic-lily", rotation: 4 },
      { name: "carnations", rotation: -5 },
      { name: "chrysanthemum", rotation: 3 },
      { name: "rose", rotation: 2 },
    ],
  },
  {
    id: "garden-6",
    mode: "color",
    bush: 6,
    fillerId: "song-of-india",
    createdAt: "3/20/2026",
    card: { dear: "Sunshine,", message: "Bright days ahead.", sincerely: "Yours" },
    flowers: [
      { name: "glads", rotation: -3 },
      { name: "purple-orchid", rotation: 3 },
      { name: "sunflower", rotation: -2 },
      { name: "chrysanthemum", rotation: 4 },
      { name: "rose", rotation: -3 },
      { name: "carnations", rotation: 2 },
    ],
  },
];
