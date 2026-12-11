import {
  BOUQUET_WRAPS,
  getFillerByIndex,
  getFlowerImagePath,
  getFlowerLabel,
  getFlowerScale,
  getFlowerBaseRotation,
  getBouquetSlot,
  getDomeBouquetSlot,
  getMultiBloomLayout,
  getWrapById,
  getRealisticSprayPath,
  isMultiBloomStick,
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
  const isSongOfIndia = filler.id === "song-of-india";
  const wrap = getWrapById(wrapId);
  const gipsoItems = flowers.filter((item) => item.name === "white-gipso");
  const hasWhiteGipso =
    gipsoItems.length > 0 ||
    fillerId === "white-gipso" ||
    fillerId === "white-jipso";
  const isLargeGipso =
    gipsoItems.some((item) => item.color === "large" || item.color === "white") ||
    gipsoItems.length > 1 ||
    fillerId === "white-gipso" ||
    fillerId === "white-jipso";
  const bloomFlowers = flowers
    .filter((item) => item.name !== "white-gipso")
    .slice(0, 20);

  return (
    <div
      className={`relative isolate [transform:translateZ(0)] mx-auto flex items-center justify-center ${compact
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
              className={`block absolute inset-0 w-full h-full object-contain z-0 pointer-events-none select-none transition-opacity duration-200 ease-out ${isActive ? "opacity-100" : "opacity-0"
                }`}
            />
          );
        })
      )}

      {/* Layer 2a: Extra mirrored back greenery filler layer (skipped for Song of India to keep leaves airy) */}
      {filler.image && !isSongOfIndia && (
        <img
          src={filler.image}
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="sync"
          className={`block absolute inset-0 w-full h-full object-contain z-[4] pointer-events-none select-none -scale-x-100 ${wrap.id === "style-white-pink-bow"
              ? "scale-[0.84] -translate-y-[14%]"
              : wrap.isWrappingStyle
                ? "scale-[0.90] translate-y-[2%]"
                : hasWhiteGipso
                  ? "scale-[1.02] -translate-y-[1%]"
                  : "scale-[1.06] -translate-y-[2%]"
            }`}
        />
      )}

      {/* Layer 2b: White Gipso baby's breath cloud (Small = compact & subtle, Large = airy outer halo) */}
      {hasWhiteGipso && (
        <img
          src="/assets/fillers/white-gipso.webp"
          alt="White Gipso baby's breath"
          loading="eager"
          decoding="sync"
          className={`block absolute inset-0 w-full h-full object-contain z-[6] pointer-events-none select-none ${wrap.id === "style-white-pink-bow"
              ? isLargeGipso
                ? "scale-[0.92] -translate-y-[16%]"
                : "scale-[0.82] -translate-y-[13%]"
              : isLargeGipso
                ? "scale-[1.08] -translate-y-[3.5%]"
                : "scale-[0.93] translate-y-[1%]"
            }`}
        />
      )}

      {/* Layer 2c: Primary pre-cut greenery filler in front of inner Gipso so green fronds stay crisp */}
      {filler.image && (
        <img
          src={filler.image}
          alt={`${filler.name} filler`}
          loading="eager"
          decoding="sync"
          className={`block absolute inset-0 w-full h-full object-contain z-[7] pointer-events-none select-none ${wrap.id === "style-white-pink-bow"
              ? "scale-[0.82] -translate-y-[14%]"
              : wrap.isWrappingStyle
                ? "scale-[0.88] translate-y-[2%]"
                : isSongOfIndia
                  ? "scale-100"
                  : hasWhiteGipso
                    ? "scale-[0.95]"
                    : ""
            }`}
        />
      )}

      {/* Layer 3: Structured florist arrangement nestled inside the filler & pocket */}
      <div
        style={{
          top: wrap.pocket?.top ?? "13%",
          left: wrap.pocket?.left ?? "19%",
          width: wrap.pocket?.width ?? "62%",
          height: wrap.pocket?.height ?? "37%",
        }}
        className="absolute z-10 pointer-events-none"
      >
        {bloomFlowers.map((item, index) => {
          const isDomeLayout = wrap.pocket?.layout === "dome";
          const slot = isDomeLayout
            ? getDomeBouquetSlot(index, bloomFlowers.length)
            : getBouquetSlot(index, bloomFlowers);
          const flowerScale = getFlowerScale(item.name);
          const pocketScale = wrap.pocket?.flowerScale ?? 1;
          const baseRotation = getFlowerBaseRotation(item.name);
          const combinedScale =
            Math.round(slot.scale * flowerScale * pocketScale * 100) / 100;
          const totalRotation =
            Math.round((baseRotation + slot.tilt + item.rotation * 0.25) * 10) / 10;

          const stickType = isMultiBloomStick(item.name);
          const realisticSpraySrc = getRealisticSprayPath(item.name, item.color);
          const imageSrc = getFlowerImagePath(item.name, item.color);
          const label = getFlowerLabel(item.name);

          if (realisticSpraySrc) {
            const isOrchid = stickType === "orchid";
            const isChrysanthemum = stickType === "chrysanthemum";
            const mirrorX = isOrchid ? slot.x < 48 : index % 2 === 1;
            const sprayTilt = isOrchid
              ? totalRotation + (slot.x - 50) * 0.25
              : totalRotation;

            return (
              <div
                key={`${item.name}-${item.color ?? "default"}-${index}`}
                style={{
                  left: `${slot.x}%`,
                  top: `${slot.y}%`,
                  zIndex: slot.z,
                  transform: `translate(-50%, ${isDomeLayout ? "-46%" : isChrysanthemum ? "-46%" : "-62%"}) rotate(${Math.round(sprayTilt * 10) / 10}deg) scale(${combinedScale})`,
                  filter: "drop-shadow(0 4px 7px rgba(35, 22, 12, 0.16))",
                  maskImage: isDomeLayout
                    ? "linear-gradient(to bottom, black 72%, transparent 96%)"
                    : undefined,
                  WebkitMaskImage: isDomeLayout
                    ? "linear-gradient(to bottom, black 72%, transparent 96%)"
                    : undefined,
                }}
                className={`absolute transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105 pointer-events-auto select-none ${isOrchid
                    ? compact
                      ? "w-[86px] h-[165px]"
                      : "w-[116px] h-[220px] sm:w-[138px] sm:h-[260px]"
                    : isChrysanthemum
                      ? compact
                        ? "w-[74px] h-[78px]"
                        : "w-[96px] h-[102px] sm:w-[114px] sm:h-[120px]"
                      : compact
                        ? "w-[96px] h-[146px]"
                        : "w-[130px] h-[196px] sm:w-[154px] sm:h-[234px]"
                  }`}
              >
                <img
                  src={realisticSpraySrc}
                  alt={label}
                  loading="eager"
                  decoding="sync"
                  style={{
                    transform: mirrorX ? "scaleX(-1)" : undefined,
                  }}
                  className="block w-full h-full object-contain pointer-events-none select-none"
                />
              </div>
            );
          }

          if (stickType) {
            const blooms = getMultiBloomLayout(stickType);
            const isChrysanthemum = stickType === "chrysanthemum";

            // Angle stem base inward toward the bouquet center so stems never poke out of the sides
            const stemEndX = slot.x < 44 ? 68 : slot.x > 56 ? 32 : 50;
            const stemGradId = `stem-grad-${index}`;

            return (
              <div
                key={`${item.name}-${item.color ?? "default"}-${index}`}
                style={{
                  left: `${slot.x}%`,
                  top: `${slot.y}%`,
                  zIndex: slot.z,
                  transform: `translate(-50%, ${isChrysanthemum ? "-44%" : "-50%"}) rotate(${totalRotation}deg) scale(${combinedScale})`,
                  filter: "drop-shadow(0 4px 7px rgba(35, 22, 12, 0.16))",
                }}
                className={`absolute transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105 pointer-events-auto select-none ${
                  isChrysanthemum
                    ? compact
                      ? "w-[74px] h-[84px]"
                      : "w-[92px] h-[104px] sm:w-[108px] sm:h-[122px]"
                    : compact
                      ? "w-[82px] h-[98px]"
                      : "w-[106px] h-[126px] sm:w-[126px] sm:h-[150px]"
                  }`}
              >
                {/* Tapered green stem curving toward bouquet center and fading cleanly into the wrap */}
                <svg
                  viewBox="0 0 100 120"
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                >
                  <defs>
                    <linearGradient id={stemGradId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4E6F3A" stopOpacity="1" />
                      <stop offset="72%" stopColor="#4E6F3A" stopOpacity="0.92" />
                      <stop offset="100%" stopColor="#4E6F3A" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d={
                      stickType === "orchid"
                        ? `M${stemEndX} 112 Q50 85 50 62 Q57 40 48 16`
                        : isChrysanthemum
                          ? `M${stemEndX} 102 Q50 82 49 64 M49 74 Q39 58 34 42 M49 69 Q58 52 65 34`
                          : `M${stemEndX} 112 Q50 86 49 62 M49 74 Q38 54 32 34 M49 68 Q58 46 66 24`
                    }
                    fill="none"
                    stroke={`url(#${stemGradId})`}
                    strokeWidth="3.0"
                    strokeLinecap="round"
                  />
                </svg>

                {blooms.map((b, bIdx) => (
                  <img
                    key={bIdx}
                    src={imageSrc}
                    alt={bIdx === 0 ? label : ""}
                    aria-hidden={bIdx !== 0}
                    width={compact ? 56 : 84}
                    height={compact ? 56 : 84}
                    loading="eager"
                    decoding="sync"
                    style={{
                      left: b.left,
                      top: b.top,
                      zIndex: b.z,
                      transform: `translate(-50%, -50%) rotate(${b.rot}deg) scale(${b.scale})`,
                    }}
                    className={`block absolute object-contain pointer-events-none select-none ${compact
                        ? "w-[56px] h-[56px]"
                        : "w-[76px] h-[76px] sm:w-[88px] sm:h-[88px]"
                      }`}
                  />
                ))}
              </div>
            );
          }

          if (item.name === "sunflower") {
            const stemEndX = slot.x < 44 ? 64 : slot.x > 56 ? 36 : 50;
            const stemGradId = `sunflower-stem-${index}`;
            return (
              <div
                key={`${item.name}-${item.color ?? "default"}-${index}`}
                style={{
                  left: `${slot.x}%`,
                  top: `${slot.y}%`,
                  zIndex: slot.z,
                  transform: `translate(-50%, -32%) rotate(${totalRotation}deg) scale(${combinedScale})`,
                  filter: "drop-shadow(0 4px 7px rgba(35, 22, 12, 0.16))",
                }}
                className={`absolute transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105 pointer-events-auto select-none ${compact
                    ? "w-[76px] h-[106px]"
                    : "w-[96px] h-[132px] sm:w-[114px] sm:h-[154px]"
                  }`}
              >
                <svg
                  viewBox="0 0 100 138"
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                >
                  <defs>
                    <linearGradient
                      id={stemGradId}
                      gradientUnits="userSpaceOnUse"
                      x1="0"
                      y1="44"
                      x2="0"
                      y2="124"
                    >
                      <stop offset="0%" stopColor="#4E6F3A" stopOpacity="1" />
                      <stop offset="65%" stopColor="#4E6F3A" stopOpacity="0.9" />
                      <stop offset="100%" stopColor="#4E6F3A" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d={`M${stemEndX} 124 Q50 86 50 44`}
                    fill="none"
                    stroke={`url(#${stemGradId})`}
                    strokeWidth="3.0"
                    strokeLinecap="round"
                  />
                </svg>
                <img
                  src={imageSrc}
                  alt={label}
                  width={compact ? 64 : 96}
                  height={compact ? 64 : 96}
                  loading="eager"
                  decoding="sync"
                  style={{ left: "50%", top: "30%" }}
                  className={`block absolute -translate-x-1/2 -translate-y-1/2 object-contain pointer-events-none select-none ${compact
                      ? "w-[62px] h-[62px]"
                      : "w-[80px] h-[80px] sm:w-[96px] sm:h-[96px]"
                    }`}
                />
              </div>
            );
          }

          const isMirroredGlads = item.name === "gladiolus" && slot.x > 50;
          const gladsTransform = isMirroredGlads
            ? `translate(-50%, -50%) rotate(${Math.round((slot.tilt + item.rotation * 0.25) * 10) / 10}deg) scaleX(-1) rotate(${baseRotation}deg) scale(${combinedScale})`
            : `translate(-50%, -50%) rotate(${totalRotation}deg) scale(${combinedScale})`;

          return (
            <img
              key={`${item.name}-${item.color ?? "default"}-${index}`}
              src={imageSrc}
              alt={label}
              width={compact ? 64 : 96}
              height={compact ? 64 : 96}
              loading="eager"
              decoding="sync"
              style={{
                left: `${slot.x}%`,
                top: `${slot.y}%`,
                zIndex: slot.z,
                transform: gladsTransform,
                filter: "drop-shadow(0 4px 7px rgba(35, 22, 12, 0.16))",
              }}
              className={`block absolute object-contain transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 pointer-events-auto select-none ${compact
                  ? "w-[62px] h-[62px]"
                  : "w-[80px] h-[80px] sm:w-[96px] sm:h-[96px]"
                }`}
            />
          );
        })}
      </div>

      {/* Layer 3b: Foreground collar filler framing the lower blooms inside the wrap */}
      {filler.image && !isSongOfIndia && (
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
          className={`block absolute inset-0 w-full h-full object-contain z-[15] pointer-events-none select-none ${isSongOfIndia ? "scale-[1.03] -translate-y-[1%]" : ""
            }`}
        />
      )}

      {hasWhiteGipso && isLargeGipso && (
        <img
          src="/assets/fillers/white-gipso.webp"
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="sync"
          style={{
            maskImage:
              "linear-gradient(to bottom, transparent 38%, rgba(0,0,0,0.82) 48%, black 60%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 38%, rgba(0,0,0,0.82) 48%, black 60%)",
          }}
          className="block absolute inset-0 w-full h-full object-contain z-[16] pointer-events-none select-none"
        />
      )}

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
              wrap.pocket?.frontClipPath ??
              "polygon(18% 41%, 32% 44%, 49% 47%, 67% 44%, 82% 41%, 70% 72%, 64% 98%, 32% 98%, 26% 72%)",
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
                  w.pocket?.frontClipPath ??
                  "polygon(18% 41%, 32% 44%, 49% 47%, 67% 44%, 82% 41%, 70% 72%, 64% 98%, 32% 98%, 26% 72%)",
              }}
              className={`block absolute inset-0 w-full h-full object-contain z-20 pointer-events-none select-none transition-opacity duration-200 ease-out ${isActive ? "opacity-100" : "opacity-0"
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
