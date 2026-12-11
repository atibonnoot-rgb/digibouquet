export interface CollectionBouquet {
  id: string;
  image: string;
  alt: string;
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
