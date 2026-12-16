import { cn } from "@/lib/utils";

export function SkeletonBlock({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("skeleton-shimmer rounded-[6px]", className)} />;
}

export function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Memuat data dashboard" className="space-y-6">
      {/* Top Filter Row */}
      <div className="flex items-center justify-between gap-4">
        <SkeletonBlock className="h-3.5 w-48" />
        <div className="flex gap-2">
          <SkeletonBlock className="h-10 w-36 rounded-[10px]" />
          <SkeletonBlock className="h-10 w-26 rounded-[10px]" />
        </div>
      </div>

      {/* Hero Welcome Banner Skeleton */}
      <div className="rounded-[18px] border border-[#E6EDE9] bg-white p-7 space-y-3">
        <SkeletonBlock className="h-7 w-48" />
        <SkeletonBlock className="h-4 w-96 max-w-full" />
      </div>

      {/* 4 Metric Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-start gap-3.5 rounded-[15px] border border-[#E6EDE9] bg-white p-5">
            <SkeletonBlock className="h-11 w-11 shrink-0 rounded-[12px]" />
            <div className="flex-1 space-y-2">
              <SkeletonBlock className="h-3 w-24" />
              <SkeletonBlock className="h-6 w-32" />
              <SkeletonBlock className="h-3 w-20" />
            </div>
          </div>
        ))}
      </div>

      {/* Charts Stage (7 / 5) */}
      <div className="grid gap-5 xl:grid-cols-12">
        <div className="rounded-[16px] border border-[#E6EDE9] bg-white p-6 xl:col-span-7">
          <div className="mb-5 flex items-center justify-between">
            <div className="space-y-1.5">
              <SkeletonBlock className="h-4.5 w-52" />
              <SkeletonBlock className="h-3 w-36" />
            </div>
            <SkeletonBlock className="h-6 w-28 rounded-full" />
          </div>
          <SkeletonBlock className="h-48 w-full rounded-[10px]" />
        </div>

        <div className="rounded-[16px] border border-[#E6EDE9] bg-white p-6 xl:col-span-5">
          <div className="mb-5 space-y-1.5">
            <SkeletonBlock className="h-4.5 w-48" />
            <SkeletonBlock className="h-3 w-40" />
          </div>
          <div className="flex h-48 items-end justify-around gap-4 px-6">
            <SkeletonBlock className="h-24 w-12 rounded-t-[9px]" />
            <SkeletonBlock className="h-32 w-12 rounded-t-[9px]" />
            <SkeletonBlock className="h-42 w-12 rounded-t-[9px]" />
          </div>
        </div>
      </div>

      {/* Bottom 2 Cards */}
      <div className="grid gap-5 lg:grid-cols-2">
        {[1, 2].map((c) => (
          <div key={c} className="space-y-4 rounded-[16px] border border-[#E6EDE9] bg-white p-6">
            <div className="flex items-center gap-3">
              <SkeletonBlock className="h-10 w-10 rounded-[11px]" />
              <div className="space-y-1.5">
                <SkeletonBlock className="h-4 w-44" />
                <SkeletonBlock className="h-3 w-28" />
              </div>
            </div>
            {[1, 2, 3].map((r) => (
              <SkeletonBlock key={r} className="h-8 w-full rounded-[8px]" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProductsSkeleton() {
  return (
    <div role="status" aria-label="Memuat inventaris produk" className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#DCE3DF] pb-5 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <SkeletonBlock className="h-3 w-28" />
          <SkeletonBlock className="h-8 w-52" />
        </div>
        <SkeletonBlock className="h-10 w-36" />
      </div>

      {/* Inventory Summary Strip */}
      <div className="grid grid-cols-3 gap-4 rounded-[10px] border border-[#DCE3DF] bg-white p-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="space-y-1.5">
            <SkeletonBlock className="h-3 w-24" />
            <SkeletonBlock className="h-6 w-16" />
          </div>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-2.5">
        <SkeletonBlock className="h-10 flex-1 min-w-[220px]" />
        <SkeletonBlock className="h-10 w-44" />
        <SkeletonBlock className="h-10 w-24" />
      </div>

      {/* Ledger Table */}
      <div className="overflow-hidden rounded-[10px] border border-[#DCE3DF] bg-white">
        <div className="grid grid-cols-12 gap-4 border-b border-[#DCE3DF] bg-[#F6F8F7] px-5 py-3">
          <SkeletonBlock className="col-span-4 h-3.5 w-24" />
          <SkeletonBlock className="col-span-2 h-3.5 w-16" />
          <SkeletonBlock className="col-span-2 h-3.5 w-16" />
          <SkeletonBlock className="col-span-2 h-3.5 w-14" />
          <SkeletonBlock className="col-span-2 h-3.5 w-16 justify-self-end" />
        </div>
        {[1, 2, 3, 4, 5, 6].map((r) => (
          <div key={r} className="grid grid-cols-12 items-center gap-4 border-b border-[#EDF1EF] px-5 py-3.5">
            <div className="col-span-4 flex items-center gap-3">
              <SkeletonBlock className="h-11 w-11 shrink-0 rounded-[7px]" />
              <div className="space-y-1.5">
                <SkeletonBlock className="h-4 w-36" />
                <SkeletonBlock className="h-3 w-20" />
              </div>
            </div>
            <SkeletonBlock className="col-span-2 h-5 w-20" />
            <SkeletonBlock className="col-span-2 h-4 w-24" />
            <SkeletonBlock className="col-span-2 h-5 w-16" />
            <div className="col-span-2 flex justify-end gap-2">
              <SkeletonBlock className="h-8 w-14" />
              <SkeletonBlock className="h-8 w-12" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function KategoriSkeleton() {
  return (
    <div role="status" aria-label="Memuat data kategori" className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#DCE3DF] pb-5 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <SkeletonBlock className="h-3 w-32" />
          <SkeletonBlock className="h-8 w-48" />
        </div>
        <SkeletonBlock className="h-10 w-40" />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-[10px] border border-[#DCE3DF] bg-white p-5 space-y-4">
            <SkeletonBlock className="h-4 w-32" />
            <SkeletonBlock className="h-10 w-full" />
            <SkeletonBlock className="h-16 w-full" />
          </div>
        </div>
        <div className="space-y-3 lg:col-span-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center justify-between rounded-[10px] border border-[#DCE3DF] bg-white p-5">
              <div className="flex items-start gap-4">
                <SkeletonBlock className="h-6 w-8" />
                <div className="space-y-2">
                  <SkeletonBlock className="h-5 w-36" />
                  <SkeletonBlock className="h-3.5 w-64" />
                </div>
              </div>
              <div className="flex gap-2">
                <SkeletonBlock className="h-8 w-14" />
                <SkeletonBlock className="h-8 w-16" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PosSkeleton() {
  return (
    <div role="status" aria-label="Memuat terminal transaksi" className="space-y-6">
      <div className="flex items-end justify-between border-b border-[#DCE3DF] pb-5">
        <div className="space-y-2">
          <SkeletonBlock className="h-3 w-32" />
          <SkeletonBlock className="h-8 w-52" />
        </div>
        <SkeletonBlock className="h-6 w-36" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_400px]">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <SkeletonBlock className="h-11 flex-1 min-w-[240px]" />
            <SkeletonBlock className="h-11 w-24" />
            <SkeletonBlock className="h-11 w-24" />
            <SkeletonBlock className="h-11 w-24" />
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="rounded-[9px] border border-[#DCE3DF] bg-white p-3 space-y-3">
                <SkeletonBlock className="h-28 w-full rounded-[6px]" />
                <SkeletonBlock className="h-4 w-3/4" />
                <SkeletonBlock className="h-3 w-1/2" />
                <SkeletonBlock className="h-8 w-full" />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[10px] border border-[#DCE3DF] bg-white p-5 space-y-4">
          <SkeletonBlock className="h-6 w-40" />
          <SkeletonBlock className="h-36 w-full" />
          <SkeletonBlock className="h-10 w-full" />
          <SkeletonBlock className="h-10 w-full" />
          <SkeletonBlock className="h-12 w-full" />
        </div>
      </div>
    </div>
  );
}

export function HistorySkeleton() {
  return (
    <div role="status" aria-label="Memuat riwayat transaksi" className="space-y-6">
      <div className="border-b border-[#DCE3DF] pb-5 space-y-2">
        <SkeletonBlock className="h-3 w-32" />
        <SkeletonBlock className="h-8 w-56" />
      </div>

      <div className="flex flex-wrap gap-2.5">
        <SkeletonBlock className="h-10 w-44" />
        <SkeletonBlock className="h-10 w-44" />
        <SkeletonBlock className="h-10 w-24" />
        <SkeletonBlock className="h-10 w-24" />
      </div>

      <div className="overflow-hidden rounded-[10px] border border-[#DCE3DF] bg-white">
        <div className="border-b border-[#DCE3DF] bg-[#F6F8F7] px-5 py-3">
          <SkeletonBlock className="h-3.5 w-64" />
        </div>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className="flex items-center justify-between border-b border-[#EDF1EF] px-5 py-4">
            <div className="space-y-1.5">
              <SkeletonBlock className="h-4 w-44" />
              <SkeletonBlock className="h-3 w-32" />
            </div>
            <div className="flex items-center gap-6">
              <SkeletonBlock className="h-5 w-16" />
              <SkeletonBlock className="h-4 w-24" />
              <SkeletonBlock className="h-8 w-20" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EmployeesSkeleton() {
  return (
    <div role="status" aria-label="Memuat data karyawan" className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#DCE3DF] pb-5 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <SkeletonBlock className="h-3 w-32" />
          <SkeletonBlock className="h-8 w-52" />
        </div>
        <SkeletonBlock className="h-10 w-40" />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-[10px] border border-[#DCE3DF] bg-white p-5 space-y-3 lg:col-span-4">
          <SkeletonBlock className="h-4 w-28" />
          <SkeletonBlock className="h-8 w-36" />
          <SkeletonBlock className="h-16 w-full" />
        </div>
        <div className="space-y-3 lg:col-span-8">
          {[1, 2, 3].map((n) => (
            <div key={n} className="flex items-center justify-between rounded-[10px] border border-[#DCE3DF] bg-white p-5">
              <div className="flex items-center gap-3.5">
                <SkeletonBlock className="h-10 w-10 rounded-[7px]" />
                <div className="space-y-1.5">
                  <SkeletonBlock className="h-4 w-36" />
                  <SkeletonBlock className="h-3 w-48" />
                </div>
              </div>
              <div className="flex gap-2">
                <SkeletonBlock className="h-8 w-14" />
                <SkeletonBlock className="h-8 w-16" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function WorkspaceFallbackSkeleton() {
  return (
    <div role="status" aria-label="Memuat halaman" className="space-y-6">
      <div className="border-b border-[#DCE3DF] pb-5 space-y-2">
        <SkeletonBlock className="h-3 w-28" />
        <SkeletonBlock className="h-8 w-64" />
      </div>
      <div className="max-w-3xl rounded-[10px] border border-[#DCE3DF] bg-white p-6 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <SkeletonBlock className="h-16 w-full" />
          <SkeletonBlock className="h-16 w-full" />
          <SkeletonBlock className="h-16 w-full" />
          <SkeletonBlock className="h-16 w-full" />
        </div>
        <SkeletonBlock className="h-10 w-36" />
      </div>
    </div>
  );
}
