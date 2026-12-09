import {
  getFillerByIndex,
  getFlowerImagePath,
  getFlowerLabel,
  getFlowerScale,
  getSlotsForCount,
  type BouquetCard,
  type BouquetFlowerItem,
} from "@/lib/bouquet";

interface BouquetPreviewProps {
  flowers: BouquetFlowerItem[];
  bush: number;
  fillerId?: string;
  card?: BouquetCard;
  compact?: boolean;
  showHalo?: boolean;
}

export function BouquetPreview({
  flowers,
  bush,
  fillerId,
  card,
  compact = false,
  showHalo = false,
}: BouquetPreviewProps) {
  const filler = getFillerByIndex(fillerId ?? bush);
  const activeFlowers = flowers.slice(0, 8);
  const slots = getSlotsForCount(activeFlowers.length);

  return (
    <div
      className={`relative mx-auto flex items-center justify-center ${
        compact
          ? "w-[280px] h-[325px]"
          : "w-full max-w-[460px] aspect-[500/560]"
      }`}
    >
      {showHalo && (
        <div
          aria-hidden="true"
          className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[320px] sm:w-[400px] sm:h-[400px] rounded-full bg-[#F5EFE0] opacity-90 blur-2xl pointer-events-none z-0"
        />
      )}

      {/* Layer 1: Kraft paper wrap + chosen greenery/filler behind the blooms */}
      <img
        src={filler.image}
        alt={`${filler.name} kraft wrap`}
        className="block absolute inset-0 w-full h-full object-contain z-0 pointer-events-none select-none"
      />

      {/* Layer 2: Curated florist dome of blooms nestled into the paper pocket */}
      <div className="absolute top-[16%] left-[16%] w-[68%] h-[42%] z-10 pointer-events-none">
        {activeFlowers.map((item, index) => {
          const slot = slots[index] ?? slots[slots.length - 1];
          const flowerScale = getFlowerScale(item.name);
          const combinedScale =
            Math.round(slot.scale * flowerScale * 100) / 100;
          const totalRotation =
            Math.round((slot.tilt + item.rotation * 0.5) * 10) / 10;

          return (
            <img
              key={`${item.name}-${index}`}
              src={getFlowerImagePath(item.name, "color")}
              alt={getFlowerLabel(item.name)}
              width={compact ? 92 : 140}
              height={compact ? 92 : 140}
              style={{
                left: `${slot.x}%`,
                top: `${slot.y}%`,
                zIndex: slot.z,
                transform: `translate(-50%, -50%) rotate(${totalRotation}deg) scale(${combinedScale})`,
                filter: "drop-shadow(0 5px 8px rgba(45, 28, 12, 0.16))",
              }}
              className={`block absolute object-contain transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 pointer-events-auto select-none ${
                compact
                  ? "w-[86px] h-[86px]"
                  : "w-[112px] h-[112px] sm:w-[138px] sm:h-[138px]"
              }`}
            />
          );
        })}
      </div>

      {/* Layer 3: Front V-pocket fold of the kraft wrap + ribbon (tucks flower stems inside) */}
      <img
        src={filler.image}
        alt=""
        aria-hidden="true"
        style={{
          clipPath:
            "polygon(19% 46%, 34% 51%, 50% 56%, 66% 51%, 80% 46%, 68% 74%, 64% 98%, 34% 98%, 29% 74%)",
        }}
        className="block absolute inset-0 w-full h-full object-contain z-20 pointer-events-none select-none"
      />

      {/* Optional Card on final bouquet view */}
      {card && (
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
