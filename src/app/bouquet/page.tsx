"use client";

import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Logo } from "@/components/Logo";
import { BouquetPreview } from "@/components/BouquetPreview";
import {
  FLOWERS,
  GREENERY_FILLERS,
  buildFlowerItems,
  getFillerByIndex,
  getFlowerImagePath,
  getFlowerLabel,
  saveBouquet,
  shuffleItems,
  type BouquetData,
  type BouquetFlowerItem,
  type BouquetMode,
  type FlowerName,
} from "@/lib/bouquet";

function createEmptyCounts(): Record<FlowerName, number> {
  return FLOWERS.reduce(
    (acc, name) => {
      acc[name] = 0;
      return acc;
    },
    {} as Record<FlowerName, number>
  );
}

function BouquetBuilderInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode: BouquetMode = searchParams.get("mode") === "mono" ? "mono" : "color";

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [counts, setCounts] = useState<Record<FlowerName, number>>(createEmptyCounts);
  const [arrangedFlowers, setArrangedFlowers] = useState<BouquetFlowerItem[]>([]);
  const [bush, setBush] = useState<number>(0);

  const activeFiller = getFillerByIndex(bush);

  const [dear, setDear] = useState("");
  const [message, setMessage] = useState("");
  const [sincerely, setSincerely] = useState("");
  const [email, setEmail] = useState("");
  const [keepUpdated, setKeepUpdated] = useState(false);
  const [tipAmount, setTipAmount] = useState<number>(199);

  const totalBlooms = useMemo(
    () => Object.values(counts).reduce((sum, n) => sum + n, 0),
    [counts]
  );

  const selectedEntries = useMemo(
    () => FLOWERS.filter((f) => counts[f] > 0).map((f) => ({ name: f, count: counts[f] })),
    [counts]
  );

  const handleAddFlower = (name: FlowerName) => {
    if (totalBlooms >= 6) return;
    setCounts((prev) => ({ ...prev, [name]: prev[name] + 1 }));
  };

  const handleRemoveFlower = (name: FlowerName) => {
    setCounts((prev) => ({
      ...prev,
      [name]: Math.max(0, prev[name] - 1),
    }));
  };

  const goToStep2 = () => {
    if (totalBlooms < 1 || totalBlooms > 6) return;
    setArrangedFlowers(buildFlowerItems(counts));
    setStep(2);
  };

  const handleTryNewArrangement = () => {
    setArrangedFlowers((prev) => shuffleItems(prev));
  };

  const handleChangeGreenery = () => {
    setBush((prev) => (prev + 1) % GREENERY_FILLERS.length);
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
      mode,
      flowers: arrangedFlowers,
      bush,
      fillerId: activeFiller.id,
      card: {
        dear: dear.trim(),
        message: message.trim(),
        sincerely: sincerely.trim(),
      },
      createdAt,
    };

    saveBouquet(bouquet);
    const encoded = encodeURIComponent(
      btoa(unescape(encodeURIComponent(JSON.stringify(bouquet))))
    );
    router.push(`/bouquet/${id}?d=${encoded}`);
  };

  const flankingFlowers = arrangedFlowers.slice(0, 6);
  const leftFlank = flankingFlowers.slice(0, 3);
  const rightFlank = flankingFlowers.slice(3, 6);

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-8 sm:py-12">
      <Logo className="mb-8" />

      {/* STEP 1: PICK UP TO 6 BLOOMS */}
      {step === 1 && (
        <section className="w-full max-w-3xl flex flex-col items-center text-center">
          <h1 className="text-base sm:text-lg uppercase tracking-[0.14em] mb-2">
            PICK UP TO 6 BLOOMS
          </h1>
          <p className="text-xs text-neutral-700 mb-8">
            Click on a flower&apos;s name to deselect it.
          </p>

          <div className="grid grid-cols-3 gap-4 sm:gap-6 mb-8 w-full max-w-2xl">
            {FLOWERS.map((flower) => {
              const count = counts[flower];
              const label = getFlowerLabel(flower);
              return (
                <button
                  key={flower}
                  type="button"
                  onClick={() => handleAddFlower(flower)}
                  disabled={totalBlooms >= 6}
                  title={label.toUpperCase()}
                  className="group relative flex flex-col items-center justify-center p-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {count > 0 && (
                    <span className="absolute top-1 right-2 z-20 w-6 h-6 rounded-full bg-black text-white text-[11px] flex items-center justify-center">
                      {count}
                    </span>
                  )}
                  <img
                    src={getFlowerImagePath(flower, mode)}
                    alt={label}
                    width={120}
                    height={120}
                    className="w-[95px] h-[95px] sm:w-[115px] sm:h-[115px] object-contain transition-transform duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:scale-105 select-none"
                  />
                  <span className="mt-1.5 text-[10px] uppercase tracking-[0.06em] text-neutral-700">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected flower chips */}
          <div className="min-h-[40px] flex flex-wrap items-center justify-center gap-2 mb-8 max-w-xl">
            {selectedEntries.map(({ name, count }) => (
              <button
                key={name}
                type="button"
                onClick={() => handleRemoveFlower(name)}
                className="rounded-full border border-black px-3 py-1 text-[11px] uppercase tracking-[0.08em] hover:bg-black hover:text-white transition-colors cursor-pointer"
              >
                {getFlowerLabel(name)} x{count}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={goToStep2}
            disabled={totalBlooms < 1 || totalBlooms > 6}
            className="w-[180px] py-3 px-6 text-[14px] uppercase tracking-[0.12em] bg-black text-white disabled:bg-neutral-300 disabled:text-neutral-500 disabled:cursor-not-allowed hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            NEXT
          </button>
        </section>
      )}

      {/* STEP 2: CUSTOMIZE YOUR BOUQUET */}
      {step === 2 && (
        <section className="w-full max-w-2xl flex flex-col items-center text-center">
          <h1 className="text-base sm:text-lg uppercase tracking-[0.14em] mb-6">
            CUSTOMIZE YOUR BOUQUET
          </h1>

          <div className="flex flex-col items-center justify-center gap-3 mb-5">
            <button
              type="button"
              onClick={handleTryNewArrangement}
              className="bg-black text-white py-3 px-5 text-xs uppercase tracking-[0.1em] border border-black hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              TRY A NEW ARRANGEMENT
            </button>
            <button
              type="button"
              onClick={handleChangeGreenery}
              className="bg-transparent text-black py-3 px-5 text-xs uppercase tracking-[0.1em] border border-black hover:bg-black hover:text-white transition-colors cursor-pointer"
            >
              CHANGE GREENERY
            </button>
          </div>

          {/* Active Greenery Filler indicator & quick selector */}
          <div className="w-full max-w-xl mb-4 flex flex-col items-center gap-2">
            <p className="text-[11px] uppercase tracking-[0.1em]">
              FILLER: <span className="font-semibold underline underline-offset-4">{activeFiller.name}</span>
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
                    className={`rounded-full border border-black px-2.5 py-1 text-[10px] uppercase tracking-[0.06em] transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-black text-white"
                        : "bg-transparent text-black hover:bg-black hover:text-white"
                    }`}
                  >
                    {filler.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="w-full my-2 overflow-visible">
            <BouquetPreview
              mode={mode}
              flowers={arrangedFlowers}
              bush={bush}
              fillerId={activeFiller.id}
            />
          </div>

          <div className="flex items-center justify-center gap-4 mt-8">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-[130px] py-3 px-5 text-[14px] uppercase tracking-[0.12em] bg-transparent text-black border border-black hover:bg-black hover:text-white transition-colors cursor-pointer"
            >
              BACK
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="w-[130px] py-3 px-5 text-[14px] uppercase tracking-[0.12em] bg-black text-white border border-black hover:bg-neutral-800 transition-colors cursor-pointer"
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
            {/* Left flanking full-stem illustrations */}
            <div className="hidden md:flex flex-row items-center justify-center -space-x-8 shrink-0">
              {leftFlank.map((item, i) => (
                <img
                  key={`left-${item.name}-${i}`}
                  src={getFlowerImagePath(item.name, "full")}
                  alt={getFlowerLabel(item.name)}
                  width={110}
                  height={150}
                  style={{ transform: `rotate(${(i - 1) * 8}deg)` }}
                  className="w-[95px] h-auto object-contain select-none"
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

            {/* Right flanking full-stem illustrations */}
            <div className="hidden md:flex flex-row items-center justify-center -space-x-8 shrink-0">
              {rightFlank.map((item, i) => (
                <img
                  key={`right-${item.name}-${i}`}
                  src={getFlowerImagePath(item.name, "full")}
                  alt={getFlowerLabel(item.name)}
                  width={110}
                  height={150}
                  style={{ transform: `rotate(${(1 - i) * 8}deg)` }}
                  className="w-[95px] h-auto object-contain select-none"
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
              onClick={() => setStep(4)}
              className="w-[130px] py-3 px-5 text-[14px] uppercase tracking-[0.12em] bg-black text-white border border-black hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              NEXT
            </button>
          </div>
        </section>
      )}

      {/* STEP 4: SUPPORT THE PROJECT */}
      {step === 4 && (
        <section className="w-full max-w-md flex flex-col items-center text-center">
          <h1 className="text-base sm:text-lg uppercase tracking-[0.14em] mb-4">
            SUPPORT THE PROJECT
          </h1>
          <p className="text-xs text-neutral-700 leading-relaxed mb-6">
            Digibouquet is made by{" "}
            <a
              href="https://pauwee.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4"
            >
              pauline
            </a>
            . If you enjoyed making a bouquet, consider supporting!
          </p>

          <p className="text-xs uppercase tracking-[0.1em] mb-3">pay what you can:</p>
          <div className="flex items-center justify-center gap-3 mb-5">
            {[299, 199, 99].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setTipAmount(amt)}
                className={`py-2 px-4 text-xs border border-black transition-colors cursor-pointer ${
                  tipAmount === amt
                    ? "bg-black text-white"
                    : "bg-transparent text-black hover:bg-black hover:text-white"
                }`}
              >
                ₹{amt}
              </button>
            ))}
          </div>

          <a
            href="https://buymeacoffee.com/pauwee"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full max-w-[280px] py-3 px-5 text-xs uppercase tracking-[0.1em] border border-black bg-transparent text-black hover:bg-black hover:text-white transition-colors mb-8"
          >
            PAY ₹{tipAmount} WITH UPI
          </a>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="w-[140px] py-3 px-5 text-[14px] uppercase tracking-[0.12em] bg-transparent text-black border border-black hover:bg-black hover:text-white transition-colors cursor-pointer"
            >
              BACK
            </button>
            <button
              type="button"
              onClick={handleContinueToBouquet}
              className="py-3 px-6 text-[14px] uppercase tracking-[0.12em] bg-black text-white border border-black hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              CONTINUE TO BOUQUET
            </button>
          </div>
        </section>
      )}
    </main>
  );
}

export default function BouquetPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center text-xs uppercase tracking-[0.12em]">
          LOADING...
        </main>
      }
    >
      <BouquetBuilderInner />
    </Suspense>
  );
}
