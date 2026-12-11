import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-12 text-center">
      <div className="w-full max-w-lg flex flex-col items-center">
        {/* Top Hero Rose Illustration */}
        <img
          src="/assets/flowers/rose/crimson.webp"
          alt="Rose flower"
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
        <div className="w-full max-w-[480px] flex flex-col items-center gap-3 mb-12">
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              href="/bouquet"
              className="w-full bg-black text-[#F5F5DC] py-3.5 px-4 text-xs uppercase tracking-[0.12em] border border-black hover:bg-neutral-800 transition-colors flex items-center justify-center text-center"
            >
              BUILD A BOUQUET
            </Link>

            <Link
              href="/collection"
              className="w-full bg-transparent text-black py-3.5 px-4 text-xs uppercase tracking-[0.12em] border border-black hover:bg-black hover:text-[#F5F5DC] transition-colors flex items-center justify-center text-center"
            >
              EXPLORE OUR COLLECTION
            </Link>
          </div>

          <Link
            href="/garden"
            className="mt-2 text-xs uppercase tracking-[0.12em] underline underline-offset-4 hover:opacity-70 transition-opacity"
          >
            VIEW GARDEN
          </Link>
        </div>
      </div>
    </main>
  );
}
