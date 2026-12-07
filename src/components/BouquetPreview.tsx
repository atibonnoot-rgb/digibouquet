import type { BouquetCard, BouquetFlowerItem, BouquetMode } from "@/lib/bouquet";
import { GreeneryLayer } from "@/components/GreeneryLayer";

interface BouquetPreviewProps {
  mode: BouquetMode;
  flowers: BouquetFlowerItem[];
  bush: number;
  card?: BouquetCard;
  compact?: boolean;
  showHalo?: boolean;
}

export function BouquetPreview({
  mode,
  flowers,
  bush,
  card,
  compact = false,
  showHalo = false,
}: BouquetPreviewProps) {
  return (
    <div
      className={`relative mx-auto flex items-center justify-center ${
        compact ? "w-full max-w-[320px] min-h-[300px]" : "w-full max-w-[500px] min-h-[410px]"
      }`}
    >
      {showHalo && (
        <div
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] h-[360px] sm:w-[440px] sm:h-[440px] rounded-full bg-[#F5F2DC] opacity-80 blur-xl pointer-events-none z-0"
        />
      )}

      {/* Layer 1: Background greenery */}
      <div
        className={
          compact
            ? "scale-[0.62] origin-center absolute inset-0 flex items-center justify-center pointer-events-none"
            : "contents"
        }
      >
        <GreeneryLayer bush={bush} mode={mode} layer="back" />
      </div>

      {/* Layer 2: Flowers */}
      <div
        className={`flex flex-wrap-reverse justify-center items-center relative m-auto ${
          compact
            ? "w-[210px] -space-x-3 -space-y-12"
            : "w-[300px] -space-x-4 -space-y-20"
        }`}
      >
        {flowers.map((item, index) => (
          <img
            key={`${item.name}-${index}`}
            src={`/assets/${mode}/flowers/${item.name}.webp`}
            alt={item.name}
            width={compact ? 90 : 130}
            height={compact ? 90 : 130}
            style={{ transform: `rotate(${item.rotation}deg)` }}
            className={`relative z-10 object-contain transition-transform duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] hover:scale-105 select-none ${
              compact ? "w-[88px] h-[88px]" : "w-[130px] h-[130px]"
            }`}
          />
        ))}
      </div>

      {/* Optional tucked card (at base of bouquet, readable above blooms) */}
      {card && (
        <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 z-20 w-[260px] sm:w-[290px] bg-white border border-black p-4 text-left text-[11px] leading-relaxed shadow-sm -rotate-2">
          <p className="mb-2">Dear {card.dear || "Beloved,"}</p>
          <p className="mb-3 whitespace-pre-wrap break-words">
            {card.message ||
              "I have so much to tell you, but only this much space on this card! Still, you must know..."}
          </p>
          <p className="text-right">Sincerely, {card.sincerely || "Secret Admirer"}</p>
        </div>
      )}

      {/* Layer 3: Foreground greenery overlay */}
      <div
        className={
          compact
            ? "scale-[0.62] origin-center absolute inset-0 flex items-center justify-center pointer-events-none"
            : "contents"
        }
      >
        <GreeneryLayer bush={bush} mode={mode} layer="top" />
      </div>
    </div>
  );
}
