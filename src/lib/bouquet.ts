export type BouquetMode = "color" | "mono";

export const FLOWERS = [
  "rose",
  "carnation",
  "chrysanthemum",
  "oriental-lily",
  "asiatic-lily",
  "orchid",
  "gladiolus",
  "sunflower",
  "white-gipso",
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
    baseScale: 1.08,
    colors: [
      { id: "red", label: "Red", hex: "#C92836", image: "/assets/flowers/rose/red.webp" },
      { id: "white", label: "White", hex: "#F4F1EA", image: "/assets/flowers/rose/white.webp" },
      { id: "baby-pink", label: "Baby Pink", hex: "#F6B8CC", image: "/assets/flowers/rose/baby-pink.webp" },
    ],
  },
  {
    id: "carnation",
    name: "Carnation",
    tier: "focal",
    baseScale: 0.84,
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
    tier: "statement",
    baseScale: 1.06,
    colors: [
      { id: "violet", label: "Violet", hex: "#9B6BC2", image: "/assets/flowers/chrysanthemum/violet.webp" },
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
    id: "orchid",
    name: "Orchid",
    tier: "statement",
    baseScale: 1.06,
    colors: [
      { id: "purple", label: "Purple", hex: "#9A6BBF", image: "/assets/flowers/purple-orchid/purple.webp" },
      { id: "white", label: "White", hex: "#F4F1EA", image: "/assets/flowers/white-orchid/white.webp" },
    ],
  },
  {
    id: "gladiolus",
    name: "Gladiolus",
    tier: "spire",
    baseScale: 1.65,
    baseRotation: 0,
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
    baseScale: 0.90,
    colors: [
      { id: "golden-yellow", label: "Golden Yellow", hex: "#F2B824", image: "/assets/flowers/sunflower/golden-yellow.webp" },
    ],
  },
  {
    id: "white-gipso",
    name: "White Gipso",
    tier: "focal",
    baseScale: 1.0,
    colors: [
      { id: "small", label: "Small", hex: "#EAE8DF", image: "/assets/flowers/white-gipso/strand.webp" },
      { id: "large", label: "Large", hex: "#FFFFFF", image: "/assets/flowers/white-gipso/strand.webp" },
    ],
  },
];

const FLOWER_MAP: Record<string, FlowerDefinition> = Object.fromEntries(
  FLOWER_CATALOG.map((f) => [f.id, f])
);

export function normalizeFlowerName(name: string): FlowerName {
  if (name === "white-orchid" || name === "purple-orchid") return "orchid";
  return (FLOWER_MAP[name]?.id ?? "rose") as FlowerName;
}

export function isMultiBloomStick(
  name: string
): "orchid" | "lily" | "chrysanthemum" | null {
  const norm = normalizeFlowerName(name);
  if (norm === "orchid") return "orchid";
  if (norm === "oriental-lily" || norm === "asiatic-lily") return "lily";
  if (norm === "chrysanthemum") return "chrysanthemum";
  return null;
}

export function getRealisticSprayPath(
  name: string,
  color?: string
): string | null {
  const norm = normalizeFlowerName(name);
  const colorId = getFlowerColorOption(norm, color).id;
  if (norm === "orchid") {
    return colorId === "purple"
      ? "/assets/flowers/purple-orchid/spray.png"
      : "/assets/flowers/white-orchid/spray.png";
  }
  if (norm === "oriental-lily") {
    return colorId === "white"
      ? "/assets/flowers/oriental-lily/white-spray.png"
      : "/assets/flowers/oriental-lily/pink-spray.png";
  }
  if (norm === "chrysanthemum") {
    if (colorId === "coral") return "/assets/flowers/chrysanthemum/coral-spray.png";
    if (colorId === "white") return "/assets/flowers/chrysanthemum/white-spray.png";
    if (colorId === "yellow") return "/assets/flowers/chrysanthemum/yellow-spray.png";
    if (colorId === "violet") return "/assets/flowers/chrysanthemum/violet-spray.png";
    return "/assets/flowers/chrysanthemum/violet-spray.png";
  }
  return null;
}

export interface MultiBloomNode {
  left: string;
  top: string;
  scale: number;
  rot: number;
  z: number;
}

export function getMultiBloomLayout(
  stickType: "orchid" | "lily" | "chrysanthemum"
): MultiBloomNode[] {
  if (stickType === "orchid") {
    return [
      { left: "44%", top: "64%", scale: 0.74, rot: -6, z: 3 },
      { left: "58%", top: "39%", scale: 0.62, rot: 8, z: 2 },
      { left: "48%", top: "16%", scale: 0.5, rot: -10, z: 1 },
    ];
  }
  if (stickType === "chrysanthemum") {
    return [
      { left: "50%", top: "64%", scale: 0.68, rot: -4, z: 3 },
      { left: "34%", top: "40%", scale: 0.56, rot: -12, z: 2 },
      { left: "66%", top: "32%", scale: 0.5, rot: 10, z: 1 },
    ];
  }
  return [
    { left: "48%", top: "62%", scale: 0.76, rot: -4, z: 3 },
    { left: "31%", top: "33%", scale: 0.62, rot: -15, z: 2 },
    { left: "66%", top: "23%", scale: 0.54, rot: 14, z: 1 },
  ];
}

export function getFlowerDef(name: string): FlowerDefinition {
  return FLOWER_MAP[normalizeFlowerName(name)] ?? FLOWER_CATALOG[0];
}

export function getFlowerLabel(name: string): string {
  return FLOWER_MAP[normalizeFlowerName(name)]?.name ?? name.replace(/-/g, " ");
}

export function getFlowerColorOption(
  name: string,
  colorId?: string
): FlowerColorOption {
  const def = getFlowerDef(name);
  const resolvedColor =
    colorId ??
    (name === "purple-orchid"
      ? "purple"
      : name === "white-orchid"
      ? "white"
      : undefined);
  if (resolvedColor) {
    const found = def.colors.find((c) => c.id === resolvedColor);
    if (found) return found;
  }
  return def.colors[0];
}

export function getFlowerImagePath(name: string, colorId?: string): string {
  return getFlowerColorOption(name, colorId).image;
}

export function getFlowerScale(name: string): number {
  return FLOWER_MAP[normalizeFlowerName(name)]?.baseScale ?? 1;
}

export function getFlowerBaseRotation(name: string): number {
  return FLOWER_MAP[normalizeFlowerName(name)]?.baseRotation ?? 0;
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
    id: "song-of-india",
    name: "Song of India",
    description: "Glossy green-and-gold striped tropical leaves",
    image: "/assets/fillers/song-of-india.webp",
  },
  {
    id: "none",
    name: "No Filler",
    description: "Clean blooms wrapped without extra greenery",
    image: "",
  },
];

export interface BouquetWrapPocket {
  top: string;
  left: string;
  width: string;
  height: string;
  flowerScale?: number;
  frontClipPath?: string;
  layout?: "default" | "dome";
}

export interface BouquetWrapOption {
  id: string;
  name: string;
  swatchHex: string;
  image: string;
  isWrappingStyle?: boolean;
  pocket?: BouquetWrapPocket;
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
  {
    id: "style-blush-peach",
    name: "Blush Peach Rolls",
    swatchHex: "#EFC8BA",
    image: "/assets/wraps/style-blush-peach.png",
    isWrappingStyle: true,
    pocket: {
      top: "16%",
      left: "18%",
      width: "64%",
      height: "38%",
      flowerScale: 1.12,
      frontClipPath:
        "polygon(0% 42%, 12% 41%, 24% 44%, 36% 48%, 50% 50%, 64% 48%, 76% 44%, 88% 41%, 100% 42%, 100% 100%, 0% 100%)",
    },
  },
  {
    id: "style-white-pink-bow",
    name: "White & Pink Bow",
    swatchHex: "#F5F3EE",
    image: "/assets/wraps/style-white-pink-bow.png",
    isWrappingStyle: true,
    pocket: {
      top: "3%",
      left: "16%",
      width: "68%",
      height: "33%",
      flowerScale: 1.18,
      layout: "dome",
      frontClipPath:
        "polygon(0% 21%, 10% 23%, 22% 25.5%, 36% 27.5%, 50% 29%, 64% 27.5%, 78% 25.5%, 90% 23%, 100% 21%, 100% 100%, 0% 100%)",
    },
  },
  {
    id: "style-blush-blue-bow",
    name: "Blush & Blue Bow",
    swatchHex: "#E8A6BA",
    image: "/assets/wraps/style-blush-blue-bow.png",
    isWrappingStyle: true,
    pocket: {
      top: "16%",
      left: "15%",
      width: "70%",
      height: "41%",
      flowerScale: 1.18,
      layout: "dome",
      frontClipPath:
        "polygon(0% 41%, 10% 45%, 20% 50%, 30% 54%, 40% 56.5%, 50% 57.5%, 60% 56.5%, 70% 54%, 80% 50%, 90% 45%, 100% 41%, 100% 100%, 0% 100%)",
    },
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

export interface BouquetCustomerDetails {
  deliveryWhen: string;
  customerName: string;
  customerPhone: string;
}

export interface BouquetData {
  id: string;
  mode?: BouquetMode;
  flowers: BouquetFlowerItem[];
  bush: number;
  fillerId?: string;
  wrapId?: string;
  wrapPrice?: number;
  card: BouquetCard;
  createdAt: string;
  collectionImage?: string;
  customerDetails?: BouquetCustomerDetails;
}

const LEGACY_FILLER_MAP: Record<string, string> = {
  ferns: "aspera",
  "golden-cypress": "tuja",
  gypsophila: "aspera",
  "white-gipso": "aspera",
  "white-jipso": "aspera",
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

const STATEMENT_BACK_ARC: Record<number, BouquetSlot[]> = {
  1: [{ x: 50, y: 28, scale: 1.06, z: 9, tilt: 0 }],
  2: [
    { x: 32, y: 31, scale: 1.0, z: 9, tilt: -14 },
    { x: 68, y: 31, scale: 1.0, z: 9, tilt: 14 },
  ],
  3: [
    { x: 50, y: 24, scale: 1.04, z: 8, tilt: 0 },
    { x: 28, y: 34, scale: 0.96, z: 9, tilt: -15 },
    { x: 72, y: 34, scale: 0.96, z: 9, tilt: 15 },
  ],
};

export function getDomeBouquetSlot(
  index: number,
  total: number
): BouquetSlot {
  if (total <= 1) {
    return { x: 50, y: 52, scale: 1.15, tilt: 0, z: 10 };
  }
  if (total === 2) {
    const pair: BouquetSlot[] = [
      { x: 37, y: 52, scale: 1.08, tilt: -10, z: 9 },
      { x: 63, y: 52, scale: 1.08, tilt: 10, z: 10 },
    ];
    return pair[index] ?? pair[0];
  }
  if (total === 3) {
    const trio: BouquetSlot[] = [
      { x: 50, y: 38, scale: 1.04, tilt: 0, z: 8 },
      { x: 34, y: 58, scale: 1.08, tilt: -12, z: 10 },
      { x: 66, y: 58, scale: 1.08, tilt: 12, z: 11 },
    ];
    return trio[index] ?? trio[0];
  }
  if (total === 4) {
    const quad: BouquetSlot[] = [
      { x: 50, y: 34, scale: 1.0, tilt: 0, z: 7 },
      { x: 31, y: 52, scale: 1.04, tilt: -14, z: 9 },
      { x: 69, y: 52, scale: 1.04, tilt: 14, z: 9 },
      { x: 50, y: 64, scale: 1.08, tilt: 0, z: 12 },
    ];
    return quad[index] ?? quad[0];
  }

  // 5..20 blooms: dense concentric oval dome (center + inner ring + outer ring)
  if (index === 0) {
    return { x: 50, y: 50, scale: 1.06, tilt: 0, z: 16 };
  }

  const innerCount = Math.min(6, total - 1);
  if (index <= innerCount) {
    const angle = ((index - 1) / innerCount) * Math.PI * 2 - Math.PI / 2;
    const x = Math.round(50 + Math.cos(angle) * 20);
    const y = Math.round(50 + Math.sin(angle) * 18);
    const z = Math.round(10 + Math.sin(angle) * 4);
    return {
      x,
      y,
      scale: 0.98,
      tilt: Math.round(Math.cos(angle) * 12),
      z,
    };
  }

  const outerCount = total - 1 - innerCount;
  const outerIdx = index - 1 - innerCount;
  const angle = (outerIdx / Math.max(1, outerCount)) * Math.PI * 2 - Math.PI / 3;
  const x = Math.round(50 + Math.cos(angle) * 35);
  const y = Math.round(50 + Math.sin(angle) * 31);
  const z = Math.round(6 + Math.sin(angle) * 5);
  return {
    x,
    y,
    scale: 0.92,
    tilt: Math.round(Math.cos(angle) * 18),
    z,
  };
}

export function getBouquetSlot(
  index: number,
  items: BouquetFlowerItem[]
): BouquetSlot {
  const spireIndices: number[] = [];
  const statementIndices: number[] = [];
  const focalIndices: number[] = [];

  items.forEach((item, i) => {
    const tier = getFlowerDef(item.name).tier;
    if (tier === "spire") {
      spireIndices.push(i);
    } else if (tier === "statement") {
      statementIndices.push(i);
    } else {
      focalIndices.push(i);
    }
  });

  const spirePos = spireIndices.indexOf(index);
  if (spirePos !== -1) {
    if (spireIndices.length <= 3) {
      return SPIRE_FAN_SLOTS[spireIndices.length][spirePos];
    }
    // Distribute 4..20 spires across a lush two-tier upright fan
    const topCount = Math.min(Math.ceil(spireIndices.length / 2), 8);
    const scaleBoost = Math.max(0.86, 1.24 - (spireIndices.length - 3) * 0.025);
    if (spirePos < topCount) {
      const t = topCount === 1 ? 0 : (spirePos / (topCount - 1)) * 2 - 1;
      return {
        x: Math.round(50 + t * 29),
        y: Math.round(13 + Math.abs(t) * 8),
        scale: Math.round(scaleBoost * 100) / 100,
        z: 6 + (topCount - Math.round(Math.abs(t) * 2)),
        tilt: Math.round(t * 14),
      };
    }
    const lowerCount = spireIndices.length - topCount;
    const lIdx = spirePos - topCount;
    const t = lowerCount === 1 ? 0 : (lIdx / (lowerCount - 1)) * 2 - 1;
    return {
      x: Math.round(50 + t * 26),
      y: Math.round(36 + Math.abs(t) * 10),
      scale: Math.round((scaleBoost * 0.9) * 100) / 100,
      z: 10 + Math.round((1 - Math.abs(t)) * 3),
      tilt: Math.round(t * 12),
    };
  }

  // If both multi-bloom sticks (lily/orchid/carnation) and focal blooms are present,
  // fan the multi-bloom sticks in a graceful upper-mid arc behind the focal dome.
  if (statementIndices.length > 0 && focalIndices.length > 0) {
    const stmtPos = statementIndices.indexOf(index);
    if (stmtPos !== -1) {
      if (statementIndices.length <= 3) {
        const arcSlot = STATEMENT_BACK_ARC[statementIndices.length][stmtPos];
        return spireIndices.length > 0
          ? { ...arcSlot, y: arcSlot.y + 6, z: arcSlot.z + 1 }
          : arcSlot;
      }
      const stmtCount = statementIndices.length;
      const t = stmtCount === 1 ? 0 : (stmtPos / (stmtCount - 1)) * 2 - 1;
      const baseY = spireIndices.length > 0 ? 30 : 25;
      return {
        x: Math.round(50 + t * 30),
        y: Math.round(baseY + Math.abs(t) * 10 + (stmtPos % 2) * 5),
        scale: Math.max(0.76, Math.round((0.98 - (stmtCount - 3) * 0.02) * 100) / 100),
        z: 8 + (stmtPos % 3),
        tilt: Math.round(t * 16),
      };
    }

    const focalPos = focalIndices.indexOf(index);
    const focalSlots = getSlotsForCount(focalIndices.length);
    const slot = focalSlots[focalPos] ?? focalSlots[focalSlots.length - 1];
    return {
      ...slot,
      y: Math.min(64, slot.y + 10),
      z: slot.z + 5,
    };
  }

  // Only statement sticks OR only focal blooms
  const groupIndices =
    statementIndices.length > 0 ? statementIndices : focalIndices;
  const pos = groupIndices.indexOf(index);
  const slots = getSlotsForCount(groupIndices.length);
  const slot = slots[pos] ?? slots[slots.length - 1];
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

function generateDomeSlots(count: number): BouquetSlot[] {
  const cx = 50;
  const cy = 42;
  const densityScale = Math.max(
    0.72,
    Math.round((0.94 - (count - 6) * 0.015) * 100) / 100
  );

  const result: BouquetSlot[] = [];
  // Center bloom
  result.push({
    x: cx,
    y: cy,
    scale: Math.min(1.02, densityScale + 0.05),
    z: 14,
    tilt: 0,
  });

  const remaining = count - 1;
  const innerCount = Math.min(6, Math.max(4, Math.round(remaining * 0.34)));
  const outerCount = remaining - innerCount;

  // Inner circle
  for (let i = 0; i < innerCount; i++) {
    const angle = (i / innerCount) * Math.PI * 2 - Math.PI / 2;
    const x = Math.round(cx + Math.cos(angle) * 16);
    const y = Math.round(cy + Math.sin(angle) * 14);
    result.push({
      x,
      y,
      scale: densityScale,
      z: 10 + Math.round((y / 70) * 8),
      tilt: Math.round(((x - cx) / 30) * 12),
    });
  }

  // Outer circle
  for (let i = 0; i < outerCount; i++) {
    const angle =
      (i / outerCount) * Math.PI * 2 - Math.PI / 2 + Math.PI / outerCount;
    const x = Math.round(cx + Math.cos(angle) * 31);
    const y = Math.round(cy + Math.sin(angle) * 24);
    result.push({
      x,
      y,
      scale: densityScale,
      z: 8 + Math.round((y / 70) * 9),
      tilt: Math.round(((x - cx) / 31) * 15),
    });
  }

  return result.slice(0, count);
}

export function getSlotsForCount(count: number): BouquetSlot[] {
  if (count <= 0) return [];
  if (count <= 6) return DOME_LAYOUTS[count];
  return generateDomeSlots(count);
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
      { name: "orchid", color: "white", rotation: -2 },
      { name: "carnation", color: "peach", rotation: 3 },
      { name: "chrysanthemum", color: "coral", rotation: -4 },
      { name: "rose", color: "crimson", rotation: 2 },
    ],
  },
  {
    id: "garden-2",
    mode: "color",
    bush: 0,
    fillerId: "aspera",
    wrapId: "blush-pink",
    createdAt: "3/26/2026",
    card: { dear: "Beloved,", message: "Soft blooms for you.", sincerely: "Secret Admirer" },
    flowers: [
      { name: "oriental-lily", color: "white", rotation: -3 },
      { name: "orchid", color: "purple", rotation: 3 },
      { name: "carnation", color: "pink", rotation: -2 },
      { name: "carnation", color: "white", rotation: 4 },
      { name: "rose", color: "crimson", rotation: -1 },
      { name: "white-gipso", color: "white", rotation: 0 },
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
      { name: "orchid", color: "white", rotation: -4 },
      { name: "orchid", color: "purple", rotation: 2 },
      { name: "chrysanthemum", color: "coral", rotation: -3 },
      { name: "rose", color: "crimson", rotation: 1 },
    ],
  },
  {
    id: "garden-5",
    mode: "color",
    bush: 1,
    fillerId: "tuja",
    wrapId: "matte-black",
    createdAt: "3/22/2026",
    card: { dear: "Sam,", message: "Congratulations!", sincerely: "Alex" },
    flowers: [
      { name: "gladiolus", color: "white", rotation: -2 },
      { name: "oriental-lily", color: "white", rotation: 4 },
      { name: "orchid", color: "white", rotation: -4 },
      { name: "rose", color: "crimson", rotation: 2 },
      { name: "carnation", color: "red", rotation: -2 },
      { name: "white-gipso", color: "white", rotation: 0 },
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

export const FLOWER_PRICES: Record<string, number> = {
  rose: 30,
  carnation: 30,
  chrysanthemum: 85, // ₹70–₹100 range
  "oriental-lily": 250,
  "asiatic-lily": 150,
  orchid: 80,
  "white-orchid": 80,
  "purple-orchid": 80,
  gladiolus: 70,
  sunflower: 250,
  "white-gipso": 100,
};

export const FILLER_PRICES: Record<string, number> = {
  aspera: 0,
  tuja: 0,
  "song-of-india": 0,
  none: 0,
};

export const WRAP_PRICE = 0;
export const WRAPPING_PAPER_PRICES = [100, 200, 300] as const;
export const MAKING_CHARGE = 0;
export const UPI_VPA = "MAB.037349034840155@AXISBANK";

export function calculateBouquetTotal(
  bouquet: Pick<BouquetData, "flowers" | "fillerId" | "bush" | "wrapPrice">
): number {
  const flowersCost = bouquet.flowers.reduce((sum, item) => {
    if (item.name === "white-gipso") {
      return sum + (item.color === "small" ? 50 : 100);
    }
    return sum + (FLOWER_PRICES[item.name] ?? 0);
  }, 0);
  const filler = getFillerByIndex(bouquet.fillerId ?? bouquet.bush);
  const fillerCost = FILLER_PRICES[filler.id] ?? 0;
  const wrappingCost = typeof bouquet.wrapPrice === "number" ? bouquet.wrapPrice : WRAP_PRICE;
  return flowersCost + fillerCost + wrappingCost + MAKING_CHARGE;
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

export function encodeCompactBouquet(bouquet: BouquetData): string {
  const wrapIdx = Math.max(
    0,
    BOUQUET_WRAPS.findIndex((w) => w.id === bouquet.wrapId)
  );
  const fillerId = getFillerByIndex(bouquet.fillerId ?? bouquet.bush).id;
  const fillerIdx = Math.max(
    0,
    GREENERY_FILLERS.findIndex((f) => f.id === fillerId)
  );

  const runs: string[] = [];
  for (const item of bouquet.flowers) {
    const norm = normalizeFlowerName(item.name);
    const fi = Math.max(
      0,
      FLOWER_CATALOG.findIndex((f) => f.id === norm)
    );
    const colors = FLOWER_CATALOG[fi].colors;
    const colorId = getFlowerColorOption(norm, item.color).id;
    const ci = Math.max(
      0,
      colors.findIndex((c) => c.id === colorId)
    );
    const key = `${fi.toString(36)}${ci.toString(36)}`;
    const prev = runs[runs.length - 1];
    if (prev && prev.startsWith(key)) {
      const cnt = parseInt(prev.slice(2), 36) + 1;
      if (cnt < 36) {
        runs[runs.length - 1] = `${key}${cnt.toString(36)}`;
        continue;
      }
    }
    runs.push(`${key}1`);
  }

  const wrapPriceTier =
    bouquet.wrapPrice === 100
      ? "1"
      : bouquet.wrapPrice === 200
        ? "2"
        : bouquet.wrapPrice === 300
          ? "3"
          : "0";
  const header = `${wrapIdx.toString(36)}${fillerIdx.toString(36)}${wrapPriceTier}.${runs.join("")}`;
  const { dear, message, sincerely } = bouquet.card;
  if (!dear && !message && !sincerely) {
    return header;
  }
  const cardJson = JSON.stringify([dear, message, sincerely]);
  const b64 = btoa(unescape(encodeURIComponent(cardJson)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  return `${header}.${b64}`;
}

export function decodeCompactBouquet(code: string): BouquetData | null {
  try {
    const [wf, runsStr, cardB64] = code.split(".");
    if (!wf || wf.length < 2 || !runsStr) return null;

    const wrapIdx = parseInt(wf[0], 36);
    const fillerIdx = parseInt(wf[1], 36);
    const wrapPriceTier = wf.length >= 3 ? wf[2] : "0";
    const decodedWrapPrice =
      wrapPriceTier === "1"
        ? 100
        : wrapPriceTier === "2"
          ? 200
          : wrapPriceTier === "3"
            ? 300
            : 0;
    const wrap = BOUQUET_WRAPS[wrapIdx] ?? BOUQUET_WRAPS[0];
    const filler = GREENERY_FILLERS[fillerIdx] ?? GREENERY_FILLERS[0];

    const rawFlowers: Array<{ name: FlowerName; color?: string }> = [];
    for (let i = 0; i + 2 < runsStr.length; i += 3) {
      const fi = parseInt(runsStr[i], 36);
      const ci = parseInt(runsStr[i + 1], 36);
      const cnt = parseInt(runsStr[i + 2], 36);
      const def = FLOWER_CATALOG[fi];
      if (!def || Number.isNaN(cnt) || cnt < 1) continue;
      const color = def.colors[ci]?.id ?? def.colors[0].id;
      for (let k = 0; k < cnt; k++) {
        rawFlowers.push({ name: def.id, color });
      }
    }

    if (rawFlowers.length === 0) return null;

    let card: BouquetCard = { dear: "", message: "", sincerely: "" };
    if (cardB64) {
      const padded = cardB64.replace(/-/g, "+").replace(/_/g, "/");
      const json = decodeURIComponent(escape(atob(padded)));
      const arr = JSON.parse(json) as [string?, string?, string?];
      card = {
        dear: arr[0] ?? "",
        message: arr[1] ?? "",
        sincerely: arr[2] ?? "",
      };
    }

    return {
      id: `s-${wf}-${runsStr.slice(0, 12)}`,
      mode: "color",
      flowers: arrangeFlowerList(rawFlowers),
      bush: fillerIdx >= 0 ? fillerIdx : 0,
      fillerId: filler.id,
      wrapId: wrap.id,
      wrapPrice: decodedWrapPrice,
      card,
      createdAt: new Date().toLocaleDateString("en-US"),
    };
  } catch {
    return null;
  }
}
