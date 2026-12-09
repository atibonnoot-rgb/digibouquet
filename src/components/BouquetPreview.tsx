import {
  BOUQUET_SLOTS,
  getFillerByIndex,
  getFlowerImagePath,
  getFlowerLabel,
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
  const isMono = mode === "mono";
  const monoClass = isMono ? "grayscale contrast-110" : "";
  const activeFlowers = flowers.slice(0, BOUQUET_SLOTS.length);

  const stemStroke = isMono ? "#3f3f3a" : "#446835";
  const stemHighlight = isMono ? "#6a6a63" : "#678c52";
  const leafFill = isMono ? "#595952" : "#557d42";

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

      {/* Layer 2: Subtle flower stems + selected blooms nestled inside the kraft paper floral pocket */}
      <div className="absolute top-[14%] left-[18%] w-[64%] h-[42%] z-10">
        {/* Subtle stems extending from each bloom down into the gathered kraft paper waist */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full overflow-visible pointer-events-none z-[5] opacity-85"
        >
          {activeFlowers.map((item, index) => {
            const slot = BOUQUET_SLOTS[index];
            const endX = 50 + (slot.x - 50) * 0.16;
            const endY = 96;
            const ctrlX = slot.x + (50 - slot.x) * 0.25;
            const ctrlY = slot.y + (endY - slot.y) * 0.55;
            const leafX = slot.x + (endX - slot.x) * 0.42;
            const leafY = slot.y + (endY - slot.y) * 0.42;
            const leafDir = slot.x <= 50 ? -1 : 1;

            return (
              <g key={`stem-${item.name}-${index}`}>
                <path
                  d={`M ${slot.x} ${slot.y + 3} Q ${ctrlX} ${ctrlY} ${endX} ${endY}`}
                  fill="none"
                  stroke={stemStroke}
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
                <path
                  d={`M ${slot.x} ${slot.y + 3} Q ${ctrlX} ${ctrlY} ${endX} ${endY}`}
                  fill="none"
                  stroke={stemHighlight}
                  strokeWidth="0.7"
                  strokeLinecap="round"
                  opacity="0.7"
                />
                {/* Subtle small stem leaf */}
                <ellipse
                  cx={leafX + leafDir * 2.4}
                  cy={leafY}
                  rx={2.6}
                  ry={1.1}
                  transform={`rotate(${leafDir * -28} ${leafX + leafDir * 2.4} ${leafY})`}
                  fill={leafFill}
                  opacity="0.82"
                />
              </g>
            );
          })}
        </svg>

        {activeFlowers.map((item, index) => {
          const slot = BOUQUET_SLOTS[index];
          return (
            <img
              key={`${item.name}-${index}`}
              src={getFlowerImagePath(item.name, mode)}
              alt={getFlowerLabel(item.name)}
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

      {/* Layer 3: Opaque front V-pocket fold of the kraft wrap + ribbon (tucks stems inside) */}
      <img
        src={filler.image}
        alt=""
        aria-hidden="true"
        style={{
          clipPath:
            "polygon(12% 43%, 30% 48%, 50% 55%, 70% 48%, 88% 43%, 68% 72%, 62% 96%, 38% 96%, 32% 72%)",
        }}
        className={`absolute inset-0 w-full h-full object-contain z-20 pointer-events-none select-none ${monoClass}`}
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
