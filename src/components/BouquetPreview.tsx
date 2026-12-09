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

const WRAP_IMAGE = "/assets/wraps/none.png";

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

      {/* Layer 1: Intact kraft wrapping paper + back tissue (never changes) */}
      <img
        src={WRAP_IMAGE}
        alt="Kraft paper bouquet wrap"
        className={`block absolute inset-0 w-full h-full object-contain z-0 pointer-events-none select-none ${monoClass}`}
      />

      {/* Layer 2: Subtle stems tucked BEHIND the filler and wrapping paper so none stick out */}
      <div className="absolute top-[15%] left-[17%] w-[66%] h-[36%] z-[3] pointer-events-none">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full overflow-visible pointer-events-none opacity-80"
        >
          {activeFlowers.map((item, index) => {
            const slot = BOUQUET_SLOTS[index];
            const endX = 50 + (slot.x - 50) * 0.14;
            const endY = 98;
            const ctrlX = slot.x + (50 - slot.x) * 0.25;
            const ctrlY = slot.y + (endY - slot.y) * 0.55;

            return (
              <path
                key={`stem-${item.name}-${index}`}
                d={`M ${slot.x} ${slot.y + 4} Q ${ctrlX} ${ctrlY} ${endX} ${endY}`}
                fill="none"
                stroke={stemStroke}
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            );
          })}
        </svg>
      </div>

      {/* Layer 3: Inner filler back fan (covers stems behind the blooms) */}
      <img
        src={filler.image}
        alt={`${filler.name} filler`}
        className={`block absolute top-[11%] left-[13%] w-[74%] h-[47%] object-contain z-[5] pointer-events-none select-none ${monoClass}`}
      />

      {/* Layer 4: Selected blooms nestled inside the filler dome */}
      <div className="absolute top-[15%] left-[17%] w-[66%] h-[36%] z-10 pointer-events-none">
        {activeFlowers.map((item, index) => {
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
              className={`block absolute object-contain transition-transform duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] hover:scale-110 pointer-events-auto select-none ${
                compact
                  ? "w-[74px] h-[74px]"
                  : "w-[96px] h-[96px] sm:w-[118px] sm:h-[118px]"
              }`}
            />
          );
        })}
      </div>

      {/* Layer 5: Delicate front filler wisps overlapping lower flower edges so blooms blend into the filling */}
      <img
        src={filler.frontImage}
        alt=""
        aria-hidden="true"
        className={`block absolute top-[11%] left-[13%] w-[74%] h-[47%] object-contain z-[15] pointer-events-none select-none ${monoClass}`}
      />

      {/* Layer 6: Intact front V-pocket fold of the kraft wrap + ribbon (covers lower filler & stems) */}
      <img
        src={WRAP_IMAGE}
        alt=""
        aria-hidden="true"
        style={{
          clipPath:
            "polygon(16% 39%, 31% 46%, 49% 51%, 68% 46%, 83% 41%, 72% 72%, 64% 98%, 31% 98%, 24% 72%)",
        }}
        className={`block absolute inset-0 w-full h-full object-contain z-20 pointer-events-none select-none ${monoClass}`}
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
