import { getFillerByIndex, type BouquetMode } from "@/lib/bouquet";

interface GreeneryLayerProps {
  bush: number;
  fillerId?: string;
  mode: BouquetMode;
  layer: "back" | "front";
}

export function GreeneryLayer({ bush, fillerId, mode, layer }: GreeneryLayerProps) {
  const filler = getFillerByIndex(fillerId ?? bush);
  const isMono = mode === "mono";
  const stroke = "#181815";

  const c = (color: string, mono: string) => (isMono ? mono : color);

  if (layer === "front") {
    // Delicate accent sprigs peeking between the outer blooms & kraft cuff
    if (filler.id === "gypsophila") {
      return (
        <svg
          viewBox="0 0 500 560"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full z-[18] pointer-events-none select-none"
        >
          <g stroke={stroke} strokeWidth="1.2" strokeLinecap="round">
            <path d="M 150 280 Q 115 265 92 250" fill="none" />
            <path d="M 355 275 Q 390 262 415 248" fill="none" />
            {[
              [92, 250],
              [106, 240],
              [116, 256],
              [415, 248],
              [402, 238],
              [392, 255],
              [210, 315],
              [290, 315],
            ].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r={4.5} fill="#ffffff" />
            ))}
          </g>
        </svg>
      );
    }

    return (
      <svg
        viewBox="0 0 500 560"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full z-[18] pointer-events-none select-none"
      >
        <g stroke={stroke} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M 162 290 Q 130 272 106 254" fill="none" />
          <path d="M 340 288 Q 374 270 398 252" fill="none" />
          <ellipse
            cx={112}
            cy={256}
            rx={10}
            ry={6}
            transform="rotate(-25 112 256)"
            fill={c("#8ba88e", "#e5e5dd")}
          />
          <ellipse
            cx={390}
            cy={254}
            rx={10}
            ry={6}
            transform="rotate(25 390 254)"
            fill={c("#8ba88e", "#e5e5dd")}
          />
        </g>
      </svg>
    );
  }

  // Back foliage layer (z-[2]) fanning out behind & above the flowers inside the kraft wrap
  switch (filler.id) {
    case "eucalyptus":
      return (
        <svg viewBox="0 0 500 560" aria-label="Eucalyptus greenery" className="absolute inset-0 w-full h-full z-[2] pointer-events-none select-none">
          <g stroke={stroke} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 240 340 Q 160 220 96 118" fill="none" />
            <path d="M 250 340 Q 252 195 278 68" fill="none" />
            <path d="M 260 340 Q 345 220 422 136" fill="none" />
            <path d="M 220 330 Q 130 275 56 225" fill="none" />
            <path d="M 280 330 Q 375 275 446 225" fill="none" />
            {[
              [110, 140, -35], [134, 174, -28], [158, 210, -22], [95, 165, -45], [122, 200, -38],
              [274, 92, 8], [268, 128, -10], [282, 160, 14], [258, 185, -14],
              [404, 154, 38], [380, 186, 30], [354, 218, 24], [420, 178, 45],
              [78, 236, -55], [108, 254, -45], [426, 238, 52], [398, 256, 42],
            ].map(([cx, cy, rot], idx) => (
              <ellipse
                key={idx}
                cx={cx}
                cy={cy}
                rx={13}
                ry={17}
                transform={`rotate(${rot} ${cx} ${cy})`}
                fill={idx % 2 === 0 ? c("#9ab5a3", "#e2e2da") : c("#b3cab9", "#f0f0e8")}
              />
            ))}
          </g>
        </svg>
      );

    case "ruscus":
      return (
        <svg viewBox="0 0 500 560" aria-label="Ruscus greenery" className="absolute inset-0 w-full h-full z-[2] pointer-events-none select-none">
          <g stroke={stroke} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 235 340 Q 150 210 88 102" fill="none" />
            <path d="M 250 340 Q 250 185 252 62" fill="none" />
            <path d="M 265 340 Q 355 210 416 108" fill="none" />
            <path d="M 225 335 Q 115 265 48 196" fill="none" />
            <path d="M 275 335 Q 385 265 452 198" fill="none" />
            {[
              [104, 128, -40], [132, 165, -35], [160, 205, -28], [82, 152, -55], [116, 195, -45],
              [250, 88, 0], [234, 125, -22], [268, 130, 22], [230, 170, -25], [272, 175, 25],
              [400, 132, 40], [372, 168, 35], [344, 208, 28], [420, 156, 55],
              [66, 212, -58], [100, 238, -48], [434, 214, 58], [400, 240, 48],
            ].map(([x, y, rot], idx) => (
              <path
                key={idx}
                d={`M ${x} ${y} Q ${x - 14} ${y - 22} ${x} ${y - 42} Q ${x + 14} ${y - 22} ${x} ${y} Z`}
                transform={`rotate(${rot} ${x} ${y})`}
                fill={idx % 2 === 0 ? c("#3b6b3a", "#c8c8c0") : c("#4f834c", "#dcdcd4")}
              />
            ))}
          </g>
        </svg>
      );

    case "ferns":
      return (
        <svg viewBox="0 0 500 560" aria-label="Fern greenery" className="absolute inset-0 w-full h-full z-[2] pointer-events-none select-none">
          <g stroke={stroke} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            {[
              { x1: 235, y1: 335, cx: 165, cy: 200, x2: 112, y2: 78, side: -1 },
              { x1: 250, y1: 335, cx: 255, cy: 185, x2: 262, y2: 56, side: 0 },
              { x1: 265, y1: 335, cx: 345, cy: 205, x2: 412, y2: 100, side: 1 },
              { x1: 220, y1: 330, cx: 120, cy: 265, x2: 46, y2: 186, side: -1 },
              { x1: 280, y1: 330, cx: 382, cy: 265, x2: 454, y2: 192, side: 1 },
            ].map((stem, sIdx) => (
              <g key={sIdx}>
                <path d={`M ${stem.x1} ${stem.y1} Q ${stem.cx} ${stem.cy} ${stem.x2} ${stem.y2}`} fill="none" />
                {[0.28, 0.4, 0.52, 0.64, 0.76, 0.88].map((t, lIdx) => {
                  const px = (1 - t) * (1 - t) * stem.x1 + 2 * (1 - t) * t * stem.cx + t * t * stem.x2;
                  const py = (1 - t) * (1 - t) * stem.y1 + 2 * (1 - t) * t * stem.cy + t * t * stem.y2;
                  const w = 24 * (1.1 - t * 0.6);
                  return (
                    <g key={lIdx}>
                      <path
                        d={`M ${px} ${py} Q ${px - w} ${py - 8} ${px - w * 1.2} ${py + 3} Q ${px - w * 0.4} ${py + 7} ${px} ${py} Z`}
                        fill={c("#6c9b49", "#d4d4cc")}
                      />
                      <path
                        d={`M ${px} ${py} Q ${px + w} ${py - 8} ${px + w * 1.2} ${py + 3} Q ${px + w * 0.4} ${py + 7} ${px} ${py} Z`}
                        fill={c("#80ae59", "#e2e2da")}
                      />
                    </g>
                  );
                })}
              </g>
            ))}
          </g>
        </svg>
      );

    case "kamini":
      return (
        <svg viewBox="0 0 500 560" aria-label="Kamini Murraya greenery" className="absolute inset-0 w-full h-full z-[2] pointer-events-none select-none">
          <g stroke={stroke} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 235 338 Q 148 220 82 128" fill="none" />
            <path d="M 250 338 Q 250 185 245 72" fill="none" />
            <path d="M 265 338 Q 352 220 420 126" fill="none" />
            <path d="M 220 332 Q 120 278 52 224" fill="none" />
            <path d="M 280 332 Q 380 278 448 224" fill="none" />
            {[
              [98, 148, -32], [116, 134, 10], [126, 178, -28], [148, 168, 12], [156, 210, -25],
              [245, 92, 0], [230, 122, -28], [260, 124, 28], [228, 158, -25], [264, 160, 25],
              [404, 146, 32], [386, 134, -10], [374, 178, 28], [352, 168, -12], [344, 210, 25],
              [68, 232, -45], [96, 252, -35], [432, 232, 45], [404, 252, 35],
            ].map(([cx, cy, rot], idx) => (
              <ellipse
                key={idx}
                cx={cx}
                cy={cy}
                rx={9}
                ry={15}
                transform={`rotate(${rot} ${cx} ${cy})`}
                fill={idx % 2 === 0 ? c("#497b3c", "#cfcfc7") : c("#5f944e", "#dfdfD7")}
              />
            ))}
          </g>
        </svg>
      );

    case "song-of-india":
      return (
        <svg viewBox="0 0 500 560" aria-label="Song of India greenery" className="absolute inset-0 w-full h-full z-[2] pointer-events-none select-none">
          <g stroke={stroke} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
            {[
              "M 230 340 Q 165 200 112 72 Q 158 178 242 335 Z",
              "M 244 340 Q 225 180 222 46 Q 262 175 262 338 Z",
              "M 258 340 Q 305 185 352 62 Q 325 190 272 340 Z",
              "M 268 340 Q 365 215 438 122 Q 375 235 280 342 Z",
              "M 222 338 Q 125 235 48 164 Q 130 258 212 342 Z",
              "M 278 338 Q 375 255 458 205 Q 375 282 288 345 Z",
            ].map((d, idx) => (
              <g key={idx}>
                <path d={d} fill={c("#d8dc63", "#e6e6de")} />
                <path d={d} fill={c("#3c6e3b", "#b8b8b0")} transform="scale(0.62 0.88)" style={{ transformOrigin: "250px 340px" }} />
              </g>
            ))}
          </g>
        </svg>
      );

    case "golden-cypress":
      return (
        <svg viewBox="0 0 500 560" aria-label="Golden Cypress Thuja greenery" className="absolute inset-0 w-full h-full z-[2] pointer-events-none select-none">
          <g stroke={stroke} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            {[
              [232, 336, 118, 92, -32],
              [248, 336, 245, 58, -4],
              [262, 336, 376, 88, 30],
              [216, 332, 58, 195, -54],
              [284, 332, 444, 196, 54],
            ].map(([x1, y1, x2, y2, rot], idx) => (
              <g key={idx}>
                <path d={`M ${x1} ${y1} L ${x2} ${y2}`} fill="none" />
                {[0.35, 0.55, 0.75, 0.92].map((t, j) => {
                  const px = x1 + (x2 - x1) * t;
                  const py = y1 + (y2 - y1) * t;
                  return (
                    <path
                      key={j}
                      d={`M ${px} ${py} L ${px - 20} ${py - 28} L ${px - 6} ${py - 18} L ${px} ${py - 36} L ${px + 6} ${py - 18} L ${px + 20} ${py - 28} Z`}
                      transform={`rotate(${rot} ${px} ${py})`}
                      fill={j % 2 === 0 ? c("#6f9940", "#d4d4cc") : c("#95b84f", "#e4e4dc")}
                    />
                  );
                })}
              </g>
            ))}
          </g>
        </svg>
      );

    case "palm-leaves":
      return (
        <svg viewBox="0 0 500 560" aria-label="Palm Leaves greenery" className="absolute inset-0 w-full h-full z-[2] pointer-events-none select-none">
          <g stroke={stroke} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
            {/* Left sweeping Areca palm frond */}
            <path d="M 235 340 Q 150 220 62 118" fill="none" strokeWidth="2" />
            {[-40, -28, -16, -4, 8, 20].map((offset, i) => (
              <path
                key={`lp-${i}`}
                d={`M ${195 - i * 22} ${280 - i * 28} Q ${115 - i * 16} ${210 - i * 24 + offset} ${55 - i * 6} ${175 - i * 20 + offset} Q ${125 - i * 14} ${232 - i * 24 + offset} ${195 - i * 22} ${280 - i * 28} Z`}
                fill={c("#4c7d41", "#cfcfc7")}
              />
            ))}
            {/* Right fan palm */}
            <path
              d="M 272 325 L 330 135 L 352 168 L 385 112 L 392 156 L 435 124 L 418 178 L 456 175 L 408 228 L 444 242 L 292 330 Z"
              fill={c("#64964c", "#deded6")}
            />
          </g>
        </svg>
      );

    case "monstera":
      return (
        <svg viewBox="0 0 500 560" aria-label="Monstera Leaves greenery" className="absolute inset-0 w-full h-full z-[2] pointer-events-none select-none">
          <g stroke={stroke} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
            {/* Large statement Monstera leaf top-right */}
            <path
              d="M 275 305 C 265 205, 305 115, 398 92 C 425 130, 432 162, 412 182 L 365 178 L 420 202 C 422 232, 405 256, 378 268 L 335 245 L 372 282 C 345 308, 308 312, 275 305 Z"
              fill={c("#4d8047", "#d0d0c8")}
            />
            <path d="M 285 298 Q 345 205 398 95" fill="none" opacity="0.5" />
            {/* Second Monstera leaf mid-left */}
            <path
              d="M 225 315 C 228 220, 175 135, 92 115 C 66 155, 65 188, 86 206 L 132 198 L 80 226 C 84 256, 102 276, 130 284 L 166 260 L 136 298 C 166 320, 198 322, 225 315 Z"
              fill={c("#5c9154", "#deded6")}
            />
            <path d="M 215 308 Q 152 220 94 118" fill="none" opacity="0.5" />
          </g>
        </svg>
      );

    case "gypsophila":
    default:
      return (
        <svg viewBox="0 0 500 560" aria-label="Gypsophila Baby's Breath greenery" className="absolute inset-0 w-full h-full z-[2] pointer-events-none select-none">
          <g stroke={stroke} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 235 338 Q 155 215 94 116" fill="none" />
            <path d="M 250 338 Q 248 180 250 66" fill="none" />
            <path d="M 265 338 Q 348 215 412 118" fill="none" />
            <path d="M 215 332 Q 125 270 58 205" fill="none" />
            <path d="M 285 332 Q 375 270 442 205" fill="none" />
            {[
              [94, 116], [112, 102], [78, 128], [124, 140], [142, 168],
              [250, 66], [232, 82], [268, 84], [244, 112], [264, 122],
              [412, 118], [394, 104], [428, 132], [380, 144], [362, 170],
              [58, 205], [76, 192], [82, 224], [108, 240],
              [442, 205], [424, 192], [418, 224], [392, 240],
            ].map(([cx, cy], idx) => (
              <g key={idx}>
                <circle cx={cx} cy={cy} r={6.5} fill="#ffffff" />
                <circle cx={cx} cy={cy} r={2} fill={c("#efe28d", "#d4d4cc")} />
              </g>
            ))}
          </g>
        </svg>
      );
  }
}
