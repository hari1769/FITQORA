export default function GlobalLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080B16] px-6">
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-[#3B3238] bg-[#29232A] p-8">
        <div className="h-6 w-32 animate-pulse rounded-md bg-[#2a1e15]" />
        <div className="h-4 w-56 animate-pulse rounded-md bg-[#392F30]" />
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div className="h-20 animate-pulse rounded-xl bg-[#392F30]" />
          <div className="h-20 animate-pulse rounded-xl bg-[#392F30]" />
        </div>
      </div>
    </div>
  );
}
