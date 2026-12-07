import {
  BOUQUET_SLOTS,
  getFillerByIndex,
  type BouquetCard,
  type BouquetFlowerItem,
  type BouquetMode,
} from "@/lib/bouquet";

interface BouquetPreviewProps {
  mode: BouquetMode;
  flowers: BouquetFlowerItem[];
  bush: number;
  fillerId?: string;
  card?: BouquetCard;
  compact?: boolean;
  showHalo?: boolean;
}

export function BouquetPreview({
  mode,
  flowers,
  bush,
  fillerId,
  card,
  compact = false,
  showHalo = false,
}: BouquetPreviewProps) {
  const filler = getFillerByIndex(fillerId ?? bush);
  const monoClass = mode === "mono" ? "grayscale contrast-110" : "";

  return (
    <div
      className={`relative mx-auto flex items-center justify-center ${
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

      {/* Layer 1: Full photorealistic kraft wrap + chosen greenery filler (behind flowers) */}
      <img
        src={filler.image}
        alt={`${filler.name} kraft wrap`}
        className={`absolute inset-0 w-full h-full object-contain z-0 mix-blend-multiply pointer-events-none select-none ${monoClass}`}
      />

      {/* Layer 2: Selected flowers nestled inside the kraft paper floral pocket */}
      <div className="absolute top-[14%] left-[18%] w-[64%] h-[42%] z-10">
        {flowers.slice(0, BOUQUET_SLOTS.length).map((item, index) => {
          const slot = BOUQUET_SLOTS[index];
          return (
            <img
              key={`${item.name}-${index}`}
              src={`/assets/${mode}/flowers/${item.name}.webp`}
              alt={item.name}
              width={compact ? 78 : 122}
              height={compact ? 78 : 122}
              style={{
                left: `${slot.x}%`,
                top: `${slot.y}%`,
                zIndex: slot.z,
                transform: `translate(-50%, -50%) rotate(${item.rotation}deg) scale(${slot.scale})`,
              }}
              className={`absolute object-contain transition-transform duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] hover:scale-110 select-none ${
                compact ? "w-[74px] h-[74px]" : "w-[96px] h-[96px] sm:w-[118px] sm:h-[118px]"
              }`}
            />
          );
        })}
      </div>

      {/* Layer 3: Front V-pocket fold of the kraft wrap + ribbon overlapping lower stems */}
      <img
        src={filler.image}
        alt=""
        aria-hidden="true"
        style={{
          clipPath: "polygon(6% 45%, 50% 60%, 94% 45%, 100% 100%, 0 100%)",
        }}
        className={`absolute inset-0 w-full h-full object-contain z-20 mix-blend-multiply pointer-events-none select-none ${monoClass}`}
      />

      {/* Optional Card on final bouquet view */}
      {card && (
        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 z-30 w-[260px] sm:w-[290px] bg-white border border-black p-4 text-left text-[11px] leading-relaxed shadow-sm -rotate-2">
          <p className="mb-2">Dear {card.dear || "Beloved,"}</p>
          <p className="mb-3 whitespace-pre-wrap break-words">
            {card.message ||
              "I have so much to tell you, but only this much space on this card! Still, you must know..."}
          </p>
          <p className="text-right">Sincerely, {card.sincerely || "Secret Admirer"}</p>
        </div>
      )}
    </div>
  );
}
