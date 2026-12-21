import Image from "next/image";

interface HeroVisualProps {
  eyebrow?: string;
  headline?: string;
  subcopy?: string;
  variant?: "auth" | "banner";
}

export function HeroVisual({
  eyebrow,
  headline,
  subcopy,
  variant = "auth",
}: HeroVisualProps) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#080B16]">
      <Image
        src="/images/hero-fitness.jpg"
        alt="FITQORA athlete curling dumbbell with orange cinematic lighting"
        fill
        priority
        sizes={
          variant === "auth"
            ? "(min-width: 1024px) 43vw, 100vw"
            : "(min-width: 1024px) 45vw, 100vw"
        }
        className={`object-cover ${
          variant === "auth" ? "object-[76%_28%]" : "object-[78%_26%]"
        }`}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080B16] via-transparent to-[#080B16]/45" />
      <div
        className={`pointer-events-none absolute inset-0 ${
          variant === "auth"
            ? "bg-gradient-to-r from-[#080B16]/75 via-transparent to-[#080B16]/35"
            : "bg-gradient-to-r from-[#29232A] via-[#29232A]/20 to-transparent"
        }`}
      />

      {variant === "auth" && (eyebrow || headline || subcopy) && (
        <div className="absolute bottom-8 left-8 right-8 z-10 max-w-sm">
          {eyebrow && (
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#FF8A00]">
              {eyebrow}
            </p>
          )}
          {headline && (
            <h2 className="mt-2 text-2xl font-extrabold leading-tight text-[#FFF5E8] sm:text-3xl">
              {headline}
            </h2>
          )}
          {subcopy && (
            <p className="mt-2 text-xs leading-relaxed text-[#B8B0A8]">{subcopy}</p>
          )}
        </div>
      )}
    </div>
  );
}
