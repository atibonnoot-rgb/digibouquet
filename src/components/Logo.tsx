import Link from "next/link";

interface LogoProps {
  className?: string;
}

export function Logo({ className = "" }: LogoProps) {
  return (
    <Link
      href="/"
      className={`group inline-flex flex-col items-center justify-center gap-1.5 select-none ${className}`}
    >
      <img
        src="/assets/other/vf-emblem.webp"
        alt="VF Emblem"
        width={68}
        height={68}
        decoding="async"
        className="w-[56px] sm:w-[68px] h-auto object-contain transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
      />
      <img
        src="/assets/other/vision-florist-wordmark.webp"
        alt="Vision Florist"
        width={210}
        height={64}
        decoding="async"
        className="w-[175px] sm:w-[210px] h-auto object-contain"
      />
    </Link>
  );
}
