import type { BouquetMode } from "@/lib/bouquet";

interface KraftWrapProps {
  mode: BouquetMode;
  layer: "back" | "front";
}

export function KraftWrap({ mode, layer }: KraftWrapProps) {
  const isMono = mode === "mono";
  const stroke = "#1b1a17";
  const paperBack = isMono ? "#dcdcd4" : "#d9ab78";
  const paperMid = isMono ? "#eaeae2" : "#e7bd8c";
  const paperLight = isMono ? "#f4f4ec" : "#efd0a8";
  const paperShadow = isMono ? "#c7c7be" : "#c58f58";
  const twine = isMono ? "#d4d4cc" : "#d8b482";

  if (layer === "back") {
    return (
      <svg
        viewBox="0 0 500 560"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full z-0 pointer-events-none select-none"
      >
        <g stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">
          {/* Outer flared kraft paper wings behind flowers */}
          <path d="M 48 258 L 195 388 L 285 388 L 452 252 L 385 210 L 115 215 Z" fill={paperBack} />
          <path d="M 88 228 L 210 385 L 250 385 L 152 208 Z" fill={paperMid} />
          <path d="M 412 225 L 290 385 L 250 385 L 348 205 Z" fill={paperMid} />
          {/* Subtle paper crease lines */}
          <path d="M 122 232 L 218 365" fill="none" opacity="0.35" />
          <path d="M 382 228 L 282 365" fill="none" opacity="0.35" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 500 560"
      aria-hidden="true"
      className="absolute inset-0 w-full h-full z-20 pointer-events-none select-none"
    >
      <g stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">
        {/* Lower pleated skirt below the twine knot */}
        <path
          d="M 218 418 L 176 525 Q 250 546 324 525 L 282 418 Z"
          fill={paperMid}
        />
        <path d="M 226 420 L 208 532" fill="none" opacity="0.55" />
        <path d="M 250 422 L 248 536" fill="none" opacity="0.55" />
        <path d="M 274 420 L 292 532" fill="none" opacity="0.55" />

        {/* Left front folded cuff */}
        <path
          d="M 42 268 L 208 418 L 254 418 L 170 302 Z"
          fill={paperLight}
        />
        {/* Right front folded cuff */}
        <path
          d="M 458 264 L 292 418 L 246 418 L 330 296 Z"
          fill={paperMid}
        />
        {/* Center overlapping V-fold */}
        <path
          d="M 118 286 L 236 420 L 268 420 L 392 278 L 252 346 Z"
          fill={paperShadow}
        />
        <path
          d="M 164 316 L 240 420 L 266 420 L 348 308 L 252 356 Z"
          fill={paperLight}
        />

        {/* Twine wrap around the waist */}
        <path d="M 212 412 Q 250 420 288 412 L 286 421 Q 250 428 214 421 Z" fill={twine} />

        {/* Twine bow left loop */}
        <path
          d="M 244 416 C 192 396, 178 432, 238 422"
          fill="none"
          stroke={stroke}
          strokeWidth="4.5"
        />
        <path
          d="M 244 416 C 192 396, 178 432, 238 422"
          fill="none"
          stroke={twine}
          strokeWidth="2.4"
        />

        {/* Twine bow right loop */}
        <path
          d="M 256 416 C 308 396, 322 432, 262 422"
          fill="none"
          stroke={stroke}
          strokeWidth="4.5"
        />
        <path
          d="M 256 416 C 308 396, 322 432, 262 422"
          fill="none"
          stroke={twine}
          strokeWidth="2.4"
        />

        {/* Twine tails */}
        <path d="M 246 422 Q 214 456 184 486" fill="none" stroke={stroke} strokeWidth="3.6" />
        <path d="M 246 422 Q 214 456 184 486" fill="none" stroke={twine} strokeWidth="1.8" />
        <path d="M 254 422 Q 286 456 316 486" fill="none" stroke={stroke} strokeWidth="3.6" />
        <path d="M 254 422 Q 286 456 316 486" fill="none" stroke={twine} strokeWidth="1.8" />

        {/* Center twine knot */}
        <rect x="242" y="411" width="16" height="12" rx="4" fill={twine} />
      </g>
    </svg>
  );
}
