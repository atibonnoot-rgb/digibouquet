import {
  BOUQUET_SLOTS,
  type BouquetCard,
  type BouquetFlowerItem,
  type BouquetMode,
} from "@/lib/bouquet";
import { GreeneryLayer } from "@/components/GreeneryLayer";
import { KraftWrap } from "@/components/KraftWrap";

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

      {/* Layer 1: Back Kraft Paper Wrap */}
      <KraftWrap mode={mode} layer="back" />

      {/* Layer 2: Back Greenery Filler */}
      <GreeneryLayer bush={bush} fillerId={fillerId} mode={mode} layer="back" />

      {/* Layer 3: Radial Dome Flower Cluster nestled inside the wrap */}
      <div className="absolute top-[13%] left-[12%] w-[76%] h-[46%] z-10">
        {flowers.slice(0, BOUQUET_SLOTS.length).map((item, index) => {
          const slot = BOUQUET_SLOTS[index];
          return (
            <img
              key={`${item.name}-${index}`}
              src={`/assets/${mode}/flowers/${item.name}.webp`}
              alt={item.name}
              width={compact ? 82 : 128}
              height={compact ? 82 : 128}
              style={{
                left: `${slot.x}%`,
                top: `${slot.y}%`,
                zIndex: slot.z,
                transform: `translate(-50%, -50%) rotate(${item.rotation}deg) scale(${slot.scale})`,
              }}
              className={`absolute object-contain transition-transform duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] hover:scale-110 select-none ${
                compact ? "w-[78px] h-[78px]" : "w-[106px] h-[106px] sm:w-[126px] sm:h-[126px]"
              }`}
            />
          );
        })}
      </div>

      {/* Layer 4: Delicate front filler sprigs */}
      <GreeneryLayer bush={bush} fillerId={fillerId} mode={mode} layer="front" />

      {/* Layer 5: Front Kraft Paper Fold & Twine Bow */}
      <KraftWrap mode={mode} layer="front" />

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
