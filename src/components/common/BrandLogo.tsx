import Image from "next/image";
import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  subtitle?: string;
  compact?: boolean;
}

export function BrandLogo({
  href = "/",
  subtitle = "TRANSFORM YOUR FITNESS",
  compact = false,
}: BrandLogoProps) {
  return (
    <Link href={href} className="group inline-flex items-center gap-3">
      <div
        className={`relative shrink-0 overflow-hidden rounded-lg border border-[#FF8A00]/45 bg-[#FFF5E8] shadow-[0_4px_16px_rgba(255,138,0,0.2)] transition-transform duration-150 group-hover:scale-105 ${
          compact ? "h-8 w-8" : "h-10 w-10"
        }`}
      >
        <Image
          src="/images/fitqora-logo.png"
          alt="FITQORA emblem"
          fill
          sizes="40px"
          priority
          className="object-cover"
        />
      </div>
      <div className="leading-tight">
        <span
          className={`block font-extrabold tracking-[0.12em] text-[#FFF5E8] transition-colors group-hover:text-[#FF9D16] ${
            compact ? "text-sm" : "text-base"
          }`}
        >
          FITQORA
        </span>
        {!compact && (
          <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.14em] text-[#B8B0A8]">
            {subtitle}
          </span>
        )}
      </div>
    </Link>
  );
}
