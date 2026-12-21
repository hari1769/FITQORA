import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080B16] px-6">
      <div className="w-full max-w-md rounded-2xl border border-[#3B3238] bg-[#29232A] p-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FF8A00]">404</p>
        <h1 className="mt-2 text-2xl font-bold text-white">Page not found</h1>
        <p className="mt-2 text-sm text-[#B8B0A8]">
          The requested FITQORA view does not exist or may have moved.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#FF8A00] px-5 py-2.5 text-sm font-semibold text-[#080B16] transition hover:bg-[#FF9D16]"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to FITQORA
        </Link>
      </div>
    </div>
  );
}
