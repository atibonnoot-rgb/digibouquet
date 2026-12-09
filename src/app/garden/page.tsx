"use client";

import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { BouquetPreview } from "@/components/BouquetPreview";
import {
  SAMPLE_GARDEN_BOUQUETS,
  loadAllSavedBouquets,
  type BouquetData,
} from "@/lib/bouquet";

export default function GardenPage() {
  const [bouquets, setBouquets] = useState<BouquetData[]>(() =>
    SAMPLE_GARDEN_BOUQUETS.slice(0, 5)
  );

  useEffect(() => {
    document.title = "the garden — Vision Florist";
    const saved = loadAllSavedBouquets();
    setBouquets([...saved, ...SAMPLE_GARDEN_BOUQUETS].slice(0, 5));
  }, []);

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-10 text-center">
      <Logo className="mb-8" />

      <h1 className="text-base sm:text-lg uppercase tracking-[0.14em] mb-2">
        OUR GARDEN
      </h1>
      <p className="text-xs text-neutral-700 mb-10">
        A peek at some of the bouquets people have made!
      </p>

      <div className="w-full max-w-6xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
        {bouquets.map((bouquet) => (
          <div key={bouquet.id} className="flex flex-col items-center">
            <BouquetPreview
              mode={bouquet.mode}
              flowers={bouquet.flowers}
              bush={bouquet.bush}
              fillerId={bouquet.fillerId}
              wrapId={bouquet.wrapId}
              compact
            />
            <span className="mt-2 text-[11px] tracking-[0.1em] text-neutral-600">
              {bouquet.createdAt}
            </span>
          </div>
        ))}
      </div>
    </main>
  );
}
