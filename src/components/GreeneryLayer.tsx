import type { BouquetMode } from "@/lib/bouquet";

interface GreeneryLayerProps {
  bush: number;
  mode: BouquetMode;
  layer: "back" | "top";
}

export function GreeneryLayer({ bush, mode, layer }: GreeneryLayerProps) {
  if (bush <= 3) {
    const suffix = layer === "top" ? "-top" : "";
    return (
      <img
        src={`/assets/${mode}/bush/bush-${bush}${suffix}.png`}
        alt={layer === "top" ? "bush top" : "bush background"}
        width={500}
        height={538}
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] max-w-none h-auto pointer-events-none select-none ${
          layer === "top" ? "z-10" : "z-0"
        }`}
      />
    );
  }

  const isMono = mode === "mono";
  const stroke = "#141414";
  const leafDark = isMono ? "#ffffff" : "#4a6b48";
  const leafMid = isMono ? "#f4f4ee" : "#6f9268";
  const leafLight = isMono ? "#e8e8e0" : "#9ab88f";
  const accentFill = isMono ? "#ffffff" : bush === 4 ? "#d9c8e6" : "#f6e5c8";

  if (bush === 4) {
    // Eucalyptus & Olive Sprigs
    if (layer === "back") {
      return (
        <svg
          viewBox="0 0 500 538"
          aria-label="bush background"
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[538px] z-0 pointer-events-none select-none"
        >
          <g stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M245 470 Q210 310 130 135" fill="none" />
            <path d="M250 470 Q250 280 250 85" fill="none" />
            <path d="M255 470 Q295 305 375 140" fill="none" />
            <path d="M240 465 Q165 340 85 210" fill="none" />
            <path d="M260 465 Q340 340 415 215" fill="none" />
            {[
              [150, 175, -35],
              [172, 225, -25],
              [195, 275, -20],
              [215, 325, -15],
              [125, 240, -45],
              [155, 290, -35],
              [250, 120, 0],
              [235, 170, -18],
              [265, 175, 18],
              [232, 225, -18],
              [268, 228, 18],
              [355, 180, 35],
              [330, 230, 25],
              [305, 280, 20],
              [285, 330, 15],
              [380, 245, 45],
              [345, 295, 35],
            ].map(([cx, cy, rot], idx) => (
              <ellipse
                key={idx}
                cx={cx}
                cy={cy}
                rx={16}
                ry={26}
                transform={`rotate(${rot} ${cx} ${cy})`}
                fill={idx % 3 === 0 ? leafDark : idx % 3 === 1 ? leafMid : leafLight}
              />
            ))}
          </g>
        </svg>
      );
    }

    return (
      <svg
        viewBox="0 0 500 538"
        aria-label="bush top"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[538px] z-10 pointer-events-none select-none"
      >
        <g stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M248 485 Q225 405 185 335" fill="none" />
          <path d="M252 485 Q275 405 315 335" fill="none" />
          {[
            [196, 356, -28],
            [212, 392, -20],
            [304, 356, 28],
            [288, 392, 20],
          ].map(([cx, cy, rot], idx) => (
            <ellipse
              key={idx}
              cx={cx}
              cy={cy}
              rx={11}
              ry={18}
              transform={`rotate(${rot} ${cx} ${cy})`}
              fill={leafLight}
            />
          ))}
          {[
            [175, 325],
            [325, 325],
            [250, 425],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r={5} fill={accentFill} />
          ))}
        </g>
      </svg>
    );
  }

  // bush === 5: Wild Fern & Baby's Breath
  if (layer === "back") {
    return (
      <svg
        viewBox="0 0 500 538"
        aria-label="bush background"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[538px] z-0 pointer-events-none select-none"
      >
        <g stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M250 475 Q180 310 105 145" fill="none" />
          <path d="M250 475 Q250 280 250 90" fill="none" />
          <path d="M250 475 Q320 310 395 145" fill="none" />
          {[
            [130, 180, -40],
            [155, 220, -35],
            [180, 260, -30],
            [205, 300, -25],
            [370, 180, 40],
            [345, 220, 35],
            [320, 260, 30],
            [295, 300, 25],
            [235, 130, -25],
            [265, 130, 25],
            [230, 180, -25],
            [270, 180, 25],
          ].map(([x, y, rot], idx) => (
            <path
              key={idx}
              d={`M ${x} ${y} Q ${x + 18} ${y - 12} ${x + 30} ${y + 2} Q ${x + 14} ${y + 12} ${x} ${y} Z`}
              transform={`rotate(${rot} ${x} ${y})`}
              fill={idx % 2 === 0 ? leafDark : leafLight}
            />
          ))}
          {[
            [105, 145],
            [125, 128],
            [250, 90],
            [234, 106],
            [266, 106],
            [395, 145],
            [375, 128],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r={6} fill={accentFill} />
          ))}
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 500 538"
      aria-label="bush top"
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[538px] z-10 pointer-events-none select-none"
    >
      <g stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M248 488 Q210 415 170 355" fill="none" />
        <path d="M252 488 Q290 415 330 355" fill="none" />
        {[
          [170, 355],
          [184, 344],
          [330, 355],
          [316, 344],
          [250, 430],
        ].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r={5} fill={accentFill} />
        ))}
      </g>
    </svg>
  );
}
