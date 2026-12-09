import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-12 text-center">
      <div className="w-full max-w-md flex flex-col items-center">
        {/* Top Hero Peony Illustration */}
        <img
          src="/assets/color/flowers/peony.webp"
          alt="Peony flower"
          width={140}
          height={140}
          className="w-[130px] h-[130px] object-contain mb-3 transition-transform duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] hover:scale-105 select-none"
        />

        {/* Calligraphic Wordmark */}
        <Logo className="mb-4" />

        {/* Tagline */}
        <p className="text-xs sm:text-sm uppercase tracking-[0.14em] leading-relaxed mb-8">
          BEAUTIFUL FLOWERS
          <br />
          DELIVERED DIGITALLY
        </p>

        {/* Action Buttons & Links */}
        <div className="w-full max-w-[360px] flex flex-col items-center gap-3 mb-12">
          <Link
            href="/bouquet?mode=color"
            className="w-full bg-black text-[#F5F5DC] py-3.5 px-6 text-xs uppercase tracking-[0.12em] border border-black hover:bg-neutral-800 transition-colors"
          >
            BUILD A BOUQUET
          </Link>

          <Link
            href="/bouquet?mode=mono"
            className="w-full bg-transparent text-black py-3.5 px-6 text-xs uppercase tracking-[0.12em] border border-black hover:bg-black hover:text-[#F5F5DC] transition-colors"
          >
            BUILD IT IN BLACK AND WHITE
          </Link>

          <Link
            href="/garden"
            className="mt-2 text-xs uppercase tracking-[0.12em] underline underline-offset-4 hover:opacity-70 transition-opacity"
          >
            VIEW GARDEN
          </Link>
        </div>

        {/* Footer */}
        <footer className="flex flex-col items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-neutral-700">
          <p>
            MADE BY{" "}
            <a
              href="https://x.com/pauline_makes"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-black"
            >
              @PAULINE_MAKES
            </a>
          </p>
          <a
            href="https://buymeacoffee.com/pauwee"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 hover:text-black"
          >
            BUY ME A KOFI
          </a>
        </footer>
      </div>
    </main>
  );
}
