import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/common/BrandLogo";

export default function LandingPage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#080B16] text-[#FFF5E8]">
      {/* Full-Screen Cinematic Background matching Figma Reference */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <Image
          src="/images/hero-fitness.jpg"
          alt="Fitness athlete lifting dumbbell with orange lighting"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[80%_25%] opacity-95"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#080B16] via-[#080B16]/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080B16]/90 via-transparent to-[#080B16]/50" />
      </div>

      {/* Top Bar with Full FITQORA Logo */}
      <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-7 sm:px-10">
        <BrandLogo href="/" subtitle="TRANSFORM YOUR FITNESS" />
      </header>

      {/* Main Hero Content Left-Aligned */}
      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-6 pb-16 pt-4 sm:px-10">
        <div className="max-w-lg space-y-6">
          <h1 className="text-4xl font-extrabold leading-[1.06] tracking-tight text-[#FFF5E8] sm:text-5xl lg:text-[54px]">
            Transform
            <br />
            Your Fitness
          </h1>

          <p className="text-lg font-medium leading-snug sm:text-xl">
            <span className="block text-[#FF8A00]">Stronger You,</span>
            <span className="block text-[#FFF5E8]">Happier You</span>
          </p>

          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#FF8A00]">
            TRAIN • TRACK • TRANSFORM
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-lg bg-[#FF8A00] px-6 py-3 text-sm font-semibold text-[#080B16] shadow-[0_10px_28px_rgba(255,138,0,0.28)] transition-colors hover:bg-[#FF9D16]"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-lg border border-[#FFF5E8]/15 bg-[#29232A]/90 px-5 py-3 text-sm font-medium text-[#FFF5E8] transition-colors hover:border-[#FF8A00]/60 hover:bg-[#392F30]"
            >
              I already have an account
            </Link>
          </div>
        </div>
      </main>

      {/* Subtle Bottom Attribution */}
      <footer className="relative z-20 mx-auto w-full max-w-7xl px-6 py-5 text-[11px] text-[#B8B0A8]/65 sm:px-10">
        <span>Built for every body. Powered by your ambition.</span>
      </footer>
    </div>
  );
}
