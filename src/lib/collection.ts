export interface CollectionBouquet {
  id: string;
  image: string;
  alt: string;
  createdAt?: string;
  isCustom?: boolean;
}

export const COLLECTION_BOUQUETS: CollectionBouquet[] = Array.from(
  { length: 19 },
  (_, index) => {
    const num = String(index + 1).padStart(2, "0");
    return {
      id: `collection-${num}`,
      image: `/assets/collection/bouquet-${num}.jpg`,
      alt: `Readymade Bouquet ${index + 1}`,
    };
  }
);

const CUSTOM_COLLECTION_STORAGE_KEY = "vision_florist_custom_collection_v1";

export function loadLocalCustomCollection(): CollectionBouquet[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CUSTOM_COLLECTION_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalCustomCollectionItem(item: CollectionBouquet): void {
  if (typeof window === "undefined") return;
  try {
    const existing = loadLocalCustomCollection().filter(
      (i) => i.id !== item.id
    );
    localStorage.setItem(
      CUSTOM_COLLECTION_STORAGE_KEY,
      JSON.stringify([item, ...existing])
    );
  } catch {
    // ignore storage quota errors
  }
}

export function removeLocalCustomCollectionItem(id: string): void {
  if (typeof window === "undefined") return;
  try {
    const filtered = loadLocalCustomCollection().filter((i) => i.id !== id);
    localStorage.setItem(
      CUSTOM_COLLECTION_STORAGE_KEY,
      JSON.stringify(filtered)
    );
  } catch {
    // ignore storage errors
  }
}
