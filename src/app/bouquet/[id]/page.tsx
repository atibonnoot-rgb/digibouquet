"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Logo } from "@/components/Logo";
import { BouquetPreview } from "@/components/BouquetPreview";
import {
  SAMPLE_GARDEN_BOUQUETS,
  loadBouquetById,
  type BouquetData,
} from "@/lib/bouquet";

function BouquetViewInner() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const [bouquet, setBouquet] = useState<BouquetData | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.title = "someone made you a bouquet — digibouquet";

    const id = params?.id;
    const encoded = searchParams.get("d");
    if (encoded) {
      try {
        const json = decodeURIComponent(escape(atob(decodeURIComponent(encoded))));
        const parsed = JSON.parse(json) as BouquetData;
        setBouquet(parsed);
        return;
      } catch {
        // fallback to localStorage
      }
    }

    if (id) {
      const saved = loadBouquetById(id);
      if (saved) {
        setBouquet(saved);
        return;
      }
      const sample = SAMPLE_GARDEN_BOUQUETS.find((b) => b.id === id);
      if (sample) {
        setBouquet(sample);
        return;
      }
    }

    setBouquet(SAMPLE_GARDEN_BOUQUETS[0]);
  }, [params?.id, searchParams]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "someone made you a bouquet — digibouquet",
          text: "Hi, I made this bouquet for you!",
          url: window.location.href,
        });
        return;
      } catch {
        // user cancelled or unavailable
      }
    }
    await handleCopyLink();
  };

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-10 text-center">
      <Logo className="mb-6" />

      <h2 className="text-sm sm:text-base uppercase tracking-[0.12em] mb-6">
        Hi, I made this bouquet for you!
      </h2>

      {bouquet && (
        <div className="w-full max-w-[540px] animate-bouquet-enter mb-16 overflow-visible">
          <BouquetPreview
            mode={bouquet.mode}
            flowers={bouquet.flowers}
            bush={bouquet.bush}
            fillerId={bouquet.fillerId}
            wrapId={bouquet.wrapId}
            card={bouquet.card}
            showHalo
          />
        </div>
      )}

      <div className="flex items-center justify-center gap-3 mb-10">
        <button
          type="button"
          onClick={handleCopyLink}
          className="bg-black text-white py-3 px-6 text-xs uppercase tracking-[0.12em] border border-black hover:bg-neutral-800 transition-colors cursor-pointer"
        >
          {copied ? "COPIED!" : "COPY LINK"}
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="bg-transparent text-black py-3 px-6 text-xs uppercase tracking-[0.12em] border border-black hover:bg-black hover:text-white transition-colors cursor-pointer"
        >
          SHARE
        </button>
      </div>

      <footer className="flex flex-col items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-neutral-700">
        <p>
          made with digibouquet, a tool by{" "}
          <a
            href="https://x.com/pauline_makes"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 hover:text-black"
          >
            @pauline_makes
          </a>
        </p>
        <Link
          href="/"
          className="underline underline-offset-4 text-black hover:opacity-70"
        >
          make a bouquet now!
        </Link>
      </footer>
    </main>
  );
}

export default function BouquetViewPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center text-xs uppercase tracking-[0.12em]">
          LOADING BOUQUET...
        </main>
      }
    >
      <BouquetViewInner />
    </Suspense>
  );
}
