"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import { BouquetPreview } from "@/components/BouquetPreview";
import {
  BOUQUET_WRAPS,
  FLOWER_CATALOG,
  GREENERY_FILLERS,
  WRAPPING_PAPER_PRICES,
  arrangeFlowerList,
  encodeCompactBouquet,
  getFillerByIndex,
  getFlowerColorOption,
  getFlowerImagePath,
  getFlowerLabel,
  getMultiBloomLayout,
  getRealisticSprayPath,
  getWrapById,
  isMultiBloomStick,
  saveBouquet,
  type BouquetData,
  type BouquetFlowerItem,
  type FlowerName,
} from "@/lib/bouquet";

function createInitialColors(): Record<FlowerName, string> {
  return FLOWER_CATALOG.reduce(
    (acc, f) => {
      acc[f.id] = f.colors[0].id;
      return acc;
    },
    {} as Record<FlowerName, string>
  );
}

interface SelectedBloom {
  name: FlowerName;
  color: string;
}

export default function BouquetPage() {
  const router = useRouter();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedColors, setSelectedColors] =
    useState<Record<FlowerName, string>>(createInitialColors);
  const [selectedBlooms, setSelectedBlooms] = useState<SelectedBloom[]>([]);
  const [arrangedFlowers, setArrangedFlowers] = useState<BouquetFlowerItem[]>([]);
  const [bush, setBush] = useState<number>(0);
  const [wrapIndex, setWrapIndex] = useState<number>(0);
  const [wrapPrice, setWrapPrice] = useState<number | null>(null);
  const [showWrappingStyles, setShowWrappingStyles] = useState<boolean>(false);

  const activeFiller = getFillerByIndex(bush);
  const activeWrap = BOUQUET_WRAPS[wrapIndex % BOUQUET_WRAPS.length] ?? getWrapById();

  const [dear, setDear] = useState("");
  const [message, setMessage] = useState("");
  const [sincerely, setSincerely] = useState("");
  const [email, setEmail] = useState("");

  // Preload & decode all flower colours, wraps, and fillers + prefetch /bouquet/view so every tap is instant
  useEffect(() => {
    router.prefetch("/bouquet/view");
    const urls = [
      ...FLOWER_CATALOG.flatMap((f) => f.colors.map((c) => c.image)),
      "/assets/flowers/white-orchid/spray.png",
      "/assets/flowers/purple-orchid/spray.png",
      "/assets/flowers/oriental-lily/pink-spray.png",
      "/assets/flowers/oriental-lily/white-spray.png",
      "/assets/flowers/chrysanthemum/coral-spray.png",
      "/assets/flowers/chrysanthemum/white-spray.png",
      "/assets/flowers/chrysanthemum/yellow-spray.png",
      "/assets/flowers/chrysanthemum/violet-spray.png",
      ...BOUQUET_WRAPS.map((w) => w.image),
      ...GREENERY_FILLERS.map((g) => g.image).filter(Boolean),
    ];
    urls.forEach((src) => {
      const img = new Image();
      img.decoding = "async";
      img.src = src;
      img.decode?.().catch(() => {});
    });
  }, [router]);
  const [keepUpdated, setKeepUpdated] = useState(false);

  const totalBlooms = useMemo(
    () => selectedBlooms.filter((b) => b.name !== "white-gipso").length,
    [selectedBlooms]
  );

  const countsByFlower = useMemo(() => {
    const map = {} as Record<FlowerName, number>;
    for (const f of FLOWER_CATALOG) map[f.id] = 0;
    for (const b of selectedBlooms) {
      map[b.name] = (map[b.name] ?? 0) + 1;
    }
    return map;
  }, [selectedBlooms]);

  const groupedChips = useMemo(() => {
    const map = new Map<string, { name: FlowerName; color: string; count: number }>();
    for (const b of selectedBlooms) {
      const key = `${b.name}::${b.color}`;
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, { name: b.name, color: b.color, count: 1 });
      }
    }
    return Array.from(map.values());
  }, [selectedBlooms]);

  const handleAddFlower = (name: FlowerName) => {
    if (name === "white-gipso") {
      if (selectedBlooms.some((b) => b.name === "white-gipso")) return;
      const color = selectedColors[name];
      setSelectedBlooms((prev) => [...prev, { name, color }]);
      return;
    }
    if (totalBlooms >= 20) return;
    const color = selectedColors[name];
    setSelectedBlooms((prev) => [...prev, { name, color }]);
  };

  const handleRemoveOneBloom = (name: FlowerName, color: string) => {
    setSelectedBlooms((prev) => {
      const idx = prev.findLastIndex((b) => b.name === name && b.color === color);
      if (idx === -1) return prev;
      return [...prev.slice(0, idx), ...prev.slice(idx + 1)];
    });
  };

  const setFlowerColor = (name: FlowerName, newColorId: string) => {
    setSelectedColors((prev) => ({ ...prev, [name]: newColorId }));
    // If the user already selected this flower, update the most recently added one so the colour change reflects right away
    setSelectedBlooms((prev) => {
      const idx = prev.findLastIndex((b) => b.name === name);
      if (idx === -1) return prev;
      const copy = [...prev];
      copy[idx] = { ...copy[idx], color: newColorId };
      return copy;
    });
  };

  const handleCycleFlowerColor = (name: FlowerName) => {
    const def = FLOWER_CATALOG.find((f) => f.id === name);
    if (!def || def.colors.length <= 1) return;
    const currentId = selectedColors[name];
    const currentIdx = def.colors.findIndex((c) => c.id === currentId);
    const nextColor = def.colors[(currentIdx + 1) % def.colors.length];
    setFlowerColor(name, nextColor.id);
  };

  const goToStep2 = () => {
    if (selectedBlooms.length < 1 || totalBlooms > 20) return;
    setArrangedFlowers(arrangeFlowerList(selectedBlooms));
    setStep(2);
  };

  const handleCycleWrapColor = () => {
    setWrapIndex((prev) => (prev + 1) % BOUQUET_WRAPS.length);
  };

  const handleContinueToBouquet = () => {
    const id =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

    const now = new Date();
    const createdAt = `${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}`;

    const bouquet: BouquetData = {
      id,
      mode: "color",
      flowers: arrangedFlowers,
      bush,
      fillerId: activeFiller.id,
      wrapId: activeWrap.id,
      wrapPrice: wrapPrice ?? 0,
      card: {
        dear: dear.trim(),
        message: message.trim(),
        sincerely: sincerely.trim(),
      },
      createdAt,
    };

    saveBouquet(bouquet);
    const compact = encodeCompactBouquet(bouquet);
    router.push(`/bouquet/view?s=${compact}`);
  };

  const flankingFlowers = arrangedFlowers.slice(0, 6);
  const leftFlank = flankingFlowers.slice(0, 3);
  const rightFlank = flankingFlowers.slice(3, 6);

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-8 sm:py-12">
      <Logo className="mb-8" />

      {/* STEP 1: PICK UP TO 20 BLOOMS */}
      {step === 1 && (
        <section className="w-full max-w-3xl flex flex-col items-center text-center animate-step-enter">
          <h1 className="text-base sm:text-lg uppercase tracking-[0.14em] mb-2">
            PICK UP TO 20 BLOOMS
          </h1>
          <p className="text-xs text-neutral-700 mb-6">
            Tap a flower to add it ({totalBlooms}/20). Choose colours on multi-colour flowers, or tap a tag below to remove one.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5 mb-8 w-full max-w-3xl">
            {FLOWER_CATALOG.map((flower) => {
              const count = countsByFlower[flower.id] ?? 0;
              const activeColor = getFlowerColorOption(
                flower.id,
                selectedColors[flower.id]
              );
              const hasMultiColor = flower.colors.length > 1;

              return (
                <div
                  key={flower.id}
                  className={`relative flex flex-col items-center justify-between rounded-xl border p-3 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    count > 0
                      ? "border-black/40 bg-[#F3EEDB] shadow-sm"
                      : "border-black/10 bg-white/40 hover:border-black/25"
                  }`}
                >
                  {count > 0 && (
                    <span className="absolute top-2.5 right-2.5 z-20 w-6 h-6 rounded-full bg-black text-white text-[11px] flex items-center justify-center">
                      {flower.id === "white-gipso" ? "✓" : count}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => handleAddFlower(flower.id)}
                    disabled={
                      flower.id === "white-gipso"
                        ? count >= 1
                        : totalBlooms >= 20
                    }
                    title={`Add ${flower.name} (${activeColor.label})`}
                    className="group flex flex-col items-center justify-center w-full cursor-pointer active:scale-[0.97] transition-transform duration-150 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {(() => {
                      const realisticSpraySrc = getRealisticSprayPath(
                        flower.id,
                        activeColor.id
                      );
                      if (realisticSpraySrc) {
                        return (
                          <img
                            key={realisticSpraySrc}
                            src={realisticSpraySrc}
                            alt={flower.name}
                            width={112}
                            height={112}
                            loading="eager"
                            decoding="sync"
                            className="w-[92px] h-[92px] sm:w-[112px] sm:h-[112px] object-contain transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 animate-soft-pop select-none"
                          />
                        );
                      }

                      const stickType = isMultiBloomStick(flower.id);
                      if (stickType) {
                        const blooms = getMultiBloomLayout(stickType);
                        const gradId = `btn-stem-${flower.id}`;
                        return (
                          <div
                            key={activeColor.image}
                            className="relative w-[92px] h-[92px] sm:w-[112px] sm:h-[112px] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 animate-soft-pop select-none"
                          >
                            <svg
                              viewBox="0 0 100 120"
                              aria-hidden="true"
                              className="absolute inset-0 w-full h-full pointer-events-none"
                            >
                              <defs>
                                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="0%" stopColor="#4E6F3A" stopOpacity="1" />
                                  <stop offset="82%" stopColor="#4E6F3A" stopOpacity="0.92" />
                                  <stop offset="100%" stopColor="#4E6F3A" stopOpacity="0" />
                                </linearGradient>
                              </defs>
                              <path
                                d={
                                  stickType === "orchid"
                                    ? "M50 112 Q50 85 50 62 Q57 40 48 16"
                                    : "M50 112 Q50 86 49 62 M49 74 Q38 54 32 34 M49 68 Q58 46 66 24"
                                }
                                fill="none"
                                stroke={`url(#${gradId})`}
                                strokeWidth="3.2"
                                strokeLinecap="round"
                              />
                            </svg>
                            {blooms.map((b, bIdx) => (
                              <img
                                key={bIdx}
                                src={activeColor.image}
                                alt={bIdx === 0 ? `${flower.name} - ${activeColor.label}` : ""}
                                aria-hidden={bIdx !== 0}
                                width={72}
                                height={72}
                                decoding="async"
                                style={{
                                  left: b.left,
                                  top: b.top,
                                  zIndex: b.z,
                                  transform: `translate(-50%, -50%) rotate(${b.rot}deg) scale(${b.scale})`,
                                }}
                                className="block absolute w-[56px] h-[56px] sm:w-[68px] sm:h-[68px] object-contain pointer-events-none select-none"
                              />
                            ))}
                          </div>
                        );
                      }
                      return (
                        <img
                          key={activeColor.image}
                          src={activeColor.image}
                          alt={`${flower.name} - ${activeColor.label}`}
                          width={120}
                          height={120}
                          decoding="async"
                          className="block w-[92px] h-[92px] sm:w-[112px] sm:h-[112px] object-contain transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 animate-soft-pop select-none"
                        />
                      );
                    })()}
                    <span className="mt-2 text-[11px] uppercase tracking-[0.08em] text-black">
                      {flower.name}
                    </span>
                    <span className="text-[10px] text-neutral-600 mt-0.5">
                      {activeColor.label}
                    </span>
                  </button>

                  {hasMultiColor && count > 0 && (
                    <div className="mt-2.5 flex flex-col items-center gap-1.5 w-full">
                      {flower.id === "white-gipso" ? (
                        <div className="flex items-center justify-center gap-1.5">
                          {flower.colors.map((c) => {
                            const isCurrent = c.id === activeColor.id;
                            return (
                              <button
                                key={c.id}
                                type="button"
                                onClick={() => setFlowerColor(flower.id, c.id)}
                                className={`rounded-full border px-2.5 py-0.5 text-[10px] uppercase tracking-[0.06em] transition-all cursor-pointer ${
                                  isCurrent
                                    ? "border-black bg-black text-white"
                                    : "border-black/40 bg-white text-black hover:border-black"
                                }`}
                              >
                                {c.label}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="flex items-center justify-center gap-1.5">
                          {flower.colors.map((c) => {
                            const isCurrent = c.id === activeColor.id;
                            return (
                              <button
                                key={c.id}
                                type="button"
                                onClick={() => setFlowerColor(flower.id, c.id)}
                                title={c.label}
                                aria-label={`Select ${c.label} ${flower.name}`}
                                style={{ backgroundColor: c.hex }}
                                className={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
                                  isCurrent
                                    ? "border-black scale-115 ring-1 ring-black ring-offset-1"
                                    : "border-black/30 hover:scale-110"
                                }`}
                              />
                            );
                          })}
                        </div>
                      )}
                      {flower.id !== "white-gipso" && (
                        <button
                          type="button"
                          onClick={() => handleCycleFlowerColor(flower.id)}
                          className="rounded-full border border-black px-2.5 py-0.5 text-[10px] uppercase tracking-[0.06em] bg-white hover:bg-black hover:text-white active:scale-95 transition-all duration-150 cursor-pointer"
                        >
                          CHANGE COLOUR
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Selected flower chips */}
          <div className="min-h-[40px] flex flex-wrap items-center justify-center gap-2 mb-8 max-w-xl">
            {groupedChips.map(({ name, color, count }) => {
              const colorOpt = getFlowerColorOption(name, color);
              return (
                <button
                  key={`${name}-${color}`}
                  type="button"
                  onClick={() => handleRemoveOneBloom(name, color)}
                  className="rounded-full border border-black px-3 py-1 text-[11px] uppercase tracking-[0.08em] hover:bg-black hover:text-white transition-colors cursor-pointer"
                >
                  {getFlowerLabel(name)} ({colorOpt.label}) ×{count}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={goToStep2}
            disabled={selectedBlooms.length < 1 || totalBlooms > 20}
            className="w-[180px] py-3 px-6 text-[14px] uppercase tracking-[0.12em] bg-black text-white disabled:bg-neutral-300 disabled:text-neutral-500 disabled:cursor-not-allowed hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            NEXT
          </button>
        </section>
      )}

      {/* STEP 2: CUSTOMIZE YOUR BOUQUET */}
      {step === 2 && (
        <section className="w-full max-w-2xl flex flex-col items-center text-center animate-step-enter">
          <h1 className="text-base sm:text-lg uppercase tracking-[0.14em] mb-4">
            CUSTOMIZE YOUR BOUQUET
          </h1>

          <div className="flex flex-wrap items-center justify-center gap-3 mb-5">
            <button
              type="button"
              onClick={handleCycleWrapColor}
              className="bg-transparent text-black py-2.5 px-5 text-xs uppercase tracking-[0.1em] border border-black hover:bg-black hover:text-white active:scale-[0.97] transition-all duration-200 cursor-pointer"
            >
              CHANGE BOUQUET COLOUR
            </button>
          </div>

          {/* Bouquet Wrap Colour Swatches & Wrapping Styles */}
          <div className="relative z-20 w-full max-w-xl mb-14 sm:mb-20 flex flex-col items-center gap-2">
            <p className="text-[11px] uppercase tracking-[0.1em]">
              WRAP COLOUR:{" "}
              <span className="font-semibold underline underline-offset-4">
                {activeWrap.name}
              </span>
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {BOUQUET_WRAPS.map((wrap, idx) => {
                if (wrap.isWrappingStyle) return null;
                const isSelected = idx === wrapIndex;
                return (
                  <button
                    key={wrap.id}
                    type="button"
                    onClick={() => setWrapIndex(idx)}
                    className={`flex items-center gap-1.5 rounded-full border border-black px-3 py-1 text-[10px] uppercase tracking-[0.06em] active:scale-95 transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? "bg-black text-white shadow-sm"
                        : "bg-transparent text-black hover:bg-black hover:text-white"
                    }`}
                  >
                    <span
                      style={{ backgroundColor: wrap.swatchHex }}
                      className="w-3 h-3 rounded-full border border-black/30 inline-block"
                    />
                    {wrap.name}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setShowWrappingStyles((prev) => !prev)}
                aria-expanded={showWrappingStyles}
                className={`flex items-center gap-1.5 rounded-full border border-black px-3.5 py-1 text-[10px] uppercase tracking-[0.08em] active:scale-95 transition-all duration-200 cursor-pointer ${
                  showWrappingStyles || activeWrap.isWrappingStyle
                    ? "bg-black text-white shadow-sm"
                    : "bg-transparent text-black hover:bg-black hover:text-white"
                }`}
              >
                WRAPPING STYLES
                <span aria-hidden="true">{showWrappingStyles ? "▲" : "▼"}</span>
              </button>
            </div>

            {showWrappingStyles && (
              <div className="w-full max-w-md mt-2 border border-black/25 bg-[#FDFCF5] rounded-xl p-3 animate-soft-pop">
                <p className="text-[10px] uppercase tracking-[0.1em] text-neutral-600 mb-2 text-center">
                  SELECT A WRAPPING STYLE
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {BOUQUET_WRAPS.map((wrap, idx) => {
                    if (!wrap.isWrappingStyle) return null;
                    const isSelected = idx === wrapIndex;
                    return (
                      <button
                        key={wrap.id}
                        type="button"
                        onClick={() => {
                          setWrapIndex(idx);
                          setShowWrappingStyles(false);
                        }}
                        className={`flex flex-col items-center gap-1.5 rounded-lg border p-2 transition-all duration-150 cursor-pointer ${
                          isSelected
                            ? "border-black bg-black/5 ring-1 ring-black"
                            : "border-black/20 bg-white hover:border-black"
                        }`}
                      >
                        <div className="w-16 h-20 flex items-center justify-center overflow-hidden">
                          <img
                            src={wrap.image}
                            alt={wrap.name}
                            className="block w-full h-full object-contain"
                          />
                        </div>
                        <span className="text-[9px] uppercase tracking-[0.06em] text-center leading-tight">
                          {wrap.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="w-full mt-4 mb-2 overflow-visible">
            <BouquetPreview
              flowers={arrangedFlowers}
              bush={bush}
              fillerId={activeFiller.id}
              wrapId={activeWrap.id}
            />
          </div>

          {/* Filler Options (4 fillers only) */}
          <div className="w-full max-w-xl mt-4 mb-2 flex flex-col items-center gap-2">
            <p className="text-[11px] uppercase tracking-[0.1em]">
              FILLER:{" "}
              <span className="font-semibold underline underline-offset-4">
                {activeFiller.name}
              </span>
            </p>
            <p className="text-[11px] text-neutral-700">{activeFiller.description}</p>
            <div className="flex flex-wrap items-center justify-center gap-1.5 mt-1">
              {GREENERY_FILLERS.map((filler, idx) => {
                const isSelected = idx === bush;
                return (
                  <button
                    key={filler.id}
                    type="button"
                    onClick={() => setBush(idx)}
                    className={`rounded-full border border-black px-3 py-1 text-[10px] uppercase tracking-[0.06em] active:scale-95 transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? "bg-black text-white shadow-sm"
                        : "bg-transparent text-black hover:bg-black hover:text-white"
                    }`}
                  >
                    {filler.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Compulsory Wrapping Paper Price Selection */}
          <div className="w-full max-w-xl mt-4 mb-2 flex flex-col items-center gap-2">
            <p className="text-[11px] uppercase tracking-[0.1em]">
              WRAPPING PAPER:{" "}
              <span className="font-semibold underline underline-offset-4">
                {wrapPrice !== null ? `₹${wrapPrice}` : "SELECT ONE *"}
              </span>
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
              {WRAPPING_PAPER_PRICES.map((price) => {
                const isSelected = wrapPrice === price;
                return (
                  <button
                    key={price}
                    type="button"
                    onClick={() => setWrapPrice(price)}
                    className={`rounded-full border border-black px-4 py-1.5 text-[10px] uppercase tracking-[0.08em] active:scale-95 transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? "bg-black text-white shadow-sm"
                        : "bg-transparent text-black hover:bg-black hover:text-white"
                    }`}
                  >
                    {price} RS
                  </button>
                );
              })}
            </div>
            {wrapPrice === null && (
              <p className="text-[10px] uppercase tracking-[0.08em] text-neutral-600 mt-0.5">
                Please select a wrapping paper option to proceed
              </p>
            )}
          </div>

          <div className="flex items-center justify-center gap-4 mt-7">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-[130px] py-3 px-5 text-[14px] uppercase tracking-[0.12em] bg-transparent text-black border border-black hover:bg-black hover:text-white transition-colors cursor-pointer"
            >
              BACK
            </button>
            <button
              type="button"
              disabled={wrapPrice === null}
              onClick={() => setStep(3)}
              className="w-[130px] py-3 px-5 text-[14px] uppercase tracking-[0.12em] bg-black text-white border border-black hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              NEXT
            </button>
          </div>
        </section>
      )}

      {/* STEP 3: WRITE THE CARD */}
      {step === 3 && (
        <section className="w-full max-w-4xl flex flex-col items-center text-center">
          <h1 className="text-base sm:text-lg uppercase tracking-[0.14em] mb-8">
            WRITE THE CARD
          </h1>

          <div className="w-full flex items-center justify-center gap-4 lg:gap-8 mb-8">
            {/* Left flanking flower illustrations */}
            <div className="hidden md:flex flex-row items-center justify-center -space-x-6 shrink-0">
              {leftFlank.map((item, i) => (
                <img
                  key={`left-${item.name}-${i}`}
                  src={getFlowerImagePath(item.name, item.color)}
                  alt={getFlowerLabel(item.name)}
                  width={110}
                  height={110}
                  style={{ transform: `rotate(${(i - 1) * 8}deg)` }}
                  className="block w-[95px] h-auto object-contain select-none"
                />
              ))}
            </div>

            {/* Card Editor */}
            <div className="w-full max-w-[420px] bg-white border border-black p-6 text-left">
              <div className="flex items-baseline gap-2 mb-4">
                <label htmlFor="card-dear" className="text-xs shrink-0">
                  Dear
                </label>
                <input
                  id="card-dear"
                  type="text"
                  value={dear}
                  onChange={(e) => setDear(e.target.value)}
                  placeholder="Beloved,"
                  className="w-full text-xs border-b border-neutral-300 focus:border-black outline-none py-1 bg-transparent"
                />
              </div>

              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={6}
                placeholder="I have so much to tell you, but only this much space on this card! Still, you must know..."
                className="w-full text-xs leading-relaxed resize-none outline-none bg-transparent mb-4 placeholder:text-neutral-400"
              />

              <div className="flex items-baseline justify-end gap-2">
                <label htmlFor="card-sincerely" className="text-xs shrink-0">
                  Sincerely,
                </label>
                <input
                  id="card-sincerely"
                  type="text"
                  value={sincerely}
                  onChange={(e) => setSincerely(e.target.value)}
                  placeholder="Secret Admirer"
                  className="w-40 text-xs border-b border-neutral-300 focus:border-black outline-none py-1 bg-transparent"
                />
              </div>
            </div>

            {/* Right flanking flower illustrations */}
            <div className="hidden md:flex flex-row items-center justify-center -space-x-6 shrink-0">
              {rightFlank.map((item, i) => (
                <img
                  key={`right-${item.name}-${i}`}
                  src={getFlowerImagePath(item.name, item.color)}
                  alt={getFlowerLabel(item.name)}
                  width={110}
                  height={110}
                  style={{ transform: `rotate(${(1 - i) * 8}deg)` }}
                  className="block w-[95px] h-auto object-contain select-none"
                />
              ))}
            </div>
          </div>

          {/* Optional email opt-in */}
          <div className="w-full max-w-[420px] flex flex-col items-start text-left gap-3 mb-8">
            <label
              htmlFor="email-optin"
              className="text-[11px] uppercase tracking-[0.1em]"
            >
              YOUR EMAIL (optional)
            </label>
            <input
              id="email-optin"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full border border-black bg-white px-3 py-2 text-xs outline-none"
            />
            <label className="flex items-center gap-3 text-xs cursor-pointer select-none">
              <button
                type="button"
                role="switch"
                aria-checked={keepUpdated}
                onClick={() => setKeepUpdated((v) => !v)}
                className={`w-9 h-5 border border-black relative transition-colors ${
                  keepUpdated ? "bg-black" : "bg-transparent"
                }`}
              >
                <span
                  className={`block w-3.5 h-3.5 transition-transform ${
                    keepUpdated
                      ? "translate-x-4 bg-white"
                      : "translate-x-0.5 bg-black"
                  }`}
                />
              </button>
              <span>Keep me updated about the latest flowers</span>
            </label>
          </div>

          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="w-[130px] py-3 px-5 text-[14px] uppercase tracking-[0.12em] bg-transparent text-black border border-black hover:bg-black hover:text-white transition-colors cursor-pointer"
            >
              BACK
            </button>
            <button
              type="button"
              onClick={handleContinueToBouquet}
              className="py-3 px-6 text-[14px] uppercase tracking-[0.12em] bg-black text-white border border-black hover:bg-neutral-800 active:scale-[0.97] transition-all duration-200 cursor-pointer"
            >
              CREATE BOUQUET
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
