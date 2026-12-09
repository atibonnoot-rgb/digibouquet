import {
  BOUQUET_WRAPS,
  getFillerByIndex,
  getFlowerImagePath,
  getFlowerLabel,
  getFlowerScale,
  getFlowerBaseRotation,
  getBouquetSlot,
  getWrapById,
  type BouquetCard,
  type BouquetFlowerItem,
  type BouquetMode,
} from "@/lib/bouquet";

interface BouquetPreviewProps {
  mode?: BouquetMode;
  flowers: BouquetFlowerItem[];
  bush: number;
  fillerId?: string;
  wrapId?: string;
  card?: BouquetCard;
  compact?: boolean;
  showHalo?: boolean;
}

export function BouquetPreview({
  flowers,
  bush,
  fillerId,
  wrapId,
  card,
  compact = false,
  showHalo = false,
}: BouquetPreviewProps) {
  const filler = getFillerByIndex(fillerId ?? bush);
  const wrap = getWrapById(wrapId);
  const activeFlowers = flowers.slice(0, 6);

  return (
    <div
      className={`relative isolate [transform:translateZ(0)] mx-auto flex items-center justify-center ${
        compact
          ? "w-[280px] h-[315px]"
          : "w-full max-w-[460px] aspect-[500/560]"
      }`}
    >
      {showHalo && (
        <div
          aria-hidden="true"
          className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] sm:w-[420px] sm:h-[420px] rounded-full bg-[#F5F2DC] opacity-85 blur-xl pointer-events-none z-0"
        />
      )}

      {/* Layer 1: Bouquet wrap colour (all wraps pre-mounted in full mode for 0ms glitch-free crossfade) */}
      {compact ? (
        <img
          src={wrap.image}
          alt={`${wrap.name} bouquet wrap`}
          loading="eager"
          decoding="sync"
          className="block absolute inset-0 w-full h-full object-contain z-0 pointer-events-none select-none"
        />
      ) : (
        BOUQUET_WRAPS.map((w) => {
          const isActive = w.id === wrap.id;
          return (
            <img
              key={w.id}
              src={w.image}
              alt={isActive ? `${w.name} bouquet wrap` : ""}
              aria-hidden={!isActive}
              loading="eager"
              decoding="sync"
              className={`block absolute inset-0 w-full h-full object-contain z-0 pointer-events-none select-none transition-opacity duration-200 ease-out ${
                isActive ? "opacity-100" : "opacity-0"
              }`}
            />
          );
        })
      )}

      {/* Layer 2a: Extra mirrored back filler layer for fuller, greener volume */}
      <img
        src={filler.image}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="sync"
        className="block absolute inset-0 w-full h-full object-contain z-[4] pointer-events-none select-none -scale-x-100 scale-[1.06] -translate-y-[2%]"
      />

      {/* Layer 2b: Primary pre-cut filler aligned inside the wrapping paper pocket */}
      <img
        src={filler.image}
        alt={`${filler.name} filler`}
        loading="eager"
        decoding="sync"
        className="block absolute inset-0 w-full h-full object-contain z-[5] pointer-events-none select-none"
      />

      {/* Layer 3: Structured florist arrangement nestled inside the filler & pocket */}
      <div className="absolute top-[13%] left-[19%] w-[62%] h-[37%] z-10 pointer-events-none">
        {activeFlowers.map((item, index) => {
          const slot = getBouquetSlot(index, activeFlowers);
          const flowerScale = getFlowerScale(item.name);
          const baseRotation = getFlowerBaseRotation(item.name);
          const combinedScale =
            Math.round(slot.scale * flowerScale * 100) / 100;
          const totalRotation =
            Math.round((baseRotation + slot.tilt + item.rotation * 0.25) * 10) / 10;

          return (
            <img
              key={`${item.name}-${item.color ?? "default"}-${index}`}
              src={getFlowerImagePath(item.name, item.color)}
              alt={getFlowerLabel(item.name)}
              width={compact ? 64 : 96}
              height={compact ? 64 : 96}
              loading="eager"
              decoding="sync"
              style={{
                left: `${slot.x}%`,
                top: `${slot.y}%`,
                zIndex: slot.z,
                transform: `translate(-50%, -50%) rotate(${totalRotation}deg) scale(${combinedScale})`,
                filter: "drop-shadow(0 4px 7px rgba(35, 22, 12, 0.16))",
              }}
              className={`block absolute object-contain transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 pointer-events-auto select-none ${
                compact
                  ? "w-[62px] h-[62px]"
                  : "w-[80px] h-[80px] sm:w-[96px] sm:h-[96px]"
              }`}
            />
          );
        })}
      </div>

      {/* Layer 3b: Foreground collar filler framing the lower blooms inside the wrap */}
      <img
        src={filler.image}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="sync"
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent 35%, rgba(0,0,0,0.85) 45%, black 58%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 35%, rgba(0,0,0,0.85) 45%, black 58%)",
        }}
        className="block absolute inset-0 w-full h-full object-contain z-[15] pointer-events-none select-none"
      />

      {/* Layer 4: Front V-pocket fold of the selected wrap (tucks lower blooms cleanly inside) */}
      {compact ? (
        <img
          src={wrap.image}
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="sync"
          style={{
            clipPath:
              "polygon(19% 46%, 32% 51%, 49% 56%, 67% 50%, 81% 45%, 70% 72%, 64% 98%, 32% 98%, 26% 72%)",
          }}
          className="block absolute inset-0 w-full h-full object-contain z-20 pointer-events-none select-none"
        />
      ) : (
        BOUQUET_WRAPS.map((w) => {
          const isActive = w.id === wrap.id;
          return (
            <img
              key={`pocket-${w.id}`}
              src={w.image}
              alt=""
              aria-hidden="true"
              loading="eager"
              decoding="sync"
              style={{
                clipPath:
                  "polygon(19% 46%, 32% 51%, 49% 56%, 67% 50%, 81% 45%, 70% 72%, 64% 98%, 32% 98%, 26% 72%)",
              }}
              className={`block absolute inset-0 w-full h-full object-contain z-20 pointer-events-none select-none transition-opacity duration-200 ease-out ${
                isActive ? "opacity-100" : "opacity-0"
              }`}
            />
          );
        })
      )}

      {/* Optional Card on final bouquet view (hidden when submitted empty) */}
      {card &&
        (card.dear?.trim() || card.message?.trim() || card.sincerely?.trim()) && (
        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 z-30 w-[260px] sm:w-[290px] bg-white border border-black p-4 text-left text-[11px] leading-relaxed shadow-sm -rotate-2">
          <p className="mb-2">Dear {card.dear || "Beloved,"}</p>
          <p className="mb-3 whitespace-pre-wrap break-words">
            {card.message ||
              "I have so much to tell you, but only this much space on this card! Still, you must know..."}
          </p>
          <p className="text-right">
            Sincerely, {card.sincerely || "Secret Admirer"}
          </p>
        </div>
      )}
    </div>
  );
}
