import Link from "next/link";

interface LogoProps {
  className?: string;
}

export function Logo({ className = "" }: LogoProps) {
  return (
    <Link href="/" className={`inline-block ${className}`}>
      <img
        src="/assets/other/digibouquet.png"
        alt="Digibouquet"
        width={200}
        height={63}
        className="w-[200px] h-auto mx-auto select-none"
      />
    </Link>
  );
}
