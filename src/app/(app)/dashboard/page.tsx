import type { Metadata } from "next";
import Link from "next/link";
import {
  DashboardPeriodFilter,
  MonthlyAreaChart,
  YearlyBarsChart,
} from "@/components/dashboard-charts";
import { sp, type SearchParams } from "@/components/layout-parts";
import { requireUser } from "@/lib/auth";
import { getDashboardData, MONTH_LABELS, parsePeriod } from "@/lib/dashboard";
import { formatRupiah } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage({ searchParams }: { searchParams: SearchParams }) {
  const session = await requireUser();
  const q = await searchParams;
  const { tahun, bulan } = parsePeriod(sp(q.tahun), sp(q.bulan));
  const d = await getDashboardData(session.shopId, tahun, bulan);

  const rawProgress = d.targetPenjualan > 0 ? (d.totalPenjualan / d.targetPenjualan) * 100 : 0;
  const clampedProgress = Math.min(100, rawProgress);
  const avgBasket = d.totalTransaksi > 0 ? Math.round(d.totalPenjualan / d.totalTransaksi) : 0;

  const nowYear = new Date().getFullYear();
  const years = Array.from({ length: 6 }, (_, i) => Math.max(nowYear, tahun) - i);
  const topMaxQty = Math.max(...d.topProduk.map((p) => p.totalQty), 1);

  return (
    <div className="space-y-6">
      {/* Top Filter Row */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#0E9F6E]">
            Ringkasan Operasional • {MONTH_LABELS[bulan - 1]} {tahun}
          </p>
        </div>
        <DashboardPeriodFilter
          bulan={bulan}
          tahun={tahun}
          monthLabels={MONTH_LABELS}
          years={years}
        />
      </div>

      {/* Panoramic Forest-Emerald Welcome Hero Banner */}
      <section
        aria-label="Sambutan Dashboard"
        className="relative overflow-hidden rounded-[18px] bg-gradient-to-r from-[#062C22] via-[#084A39] to-[#0D6E52] px-6 py-7 text-white shadow-[0_12px_30px_-10px_rgba(6,63,50,0.35)] sm:px-8 sm:py-8"
      >
        {/* Subtle Geometric Light Facets */}
        <svg
          aria-hidden="true"
          viewBox="0 0 800 220"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <path d="M260 0L430 220H160L310 0H260Z" fill="#18B77F" fillOpacity="0.09" />
          <path d="M470 0L650 220H510L390 0H470Z" fill="#FFFFFF" fillOpacity="0.05" />
          <circle cx="710" cy="30" r="130" fill="#1AD092" fillOpacity="0.12" />
        </svg>

        {/* Sleek Vector POS Register Illustration on Right (Desktop) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 220 130"
          fill="none"
          className="pointer-events-none absolute bottom-0 right-44 hidden h-32 w-52 opacity-90 xl:block"
        >
          {/* Counter Base */}
          <rect x="18" y="106" width="184" height="10" rx="3" fill="#05241C" fillOpacity="0.7" />
          {/* POS Stand & Terminal Screen */}
          <path d="M88 86H112L117 106H83L88 86Z" fill="#0B3B2E" />
          <rect
            x="64"
            y="34"
            width="72"
            height="52"
            rx="7"
            transform="rotate(-4 64 34)"
            fill="#0F5A46"
            stroke="#53E2B0"
            strokeOpacity="0.55"
            strokeWidth="1.6"
          />
          <rect
            x="71"
            y="41"
            width="58"
            height="36"
            rx="4"
            transform="rotate(-4 71 41)"
            fill="#CFF5E7"
            fillOpacity="0.88"
          />
          <path
            d="M78 55L104 53M79 63L96 62"
            stroke="#084A39"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Small Botanical Plant Pot Next to Register */}
          <path
            d="M158 84C152 74 154 62 162 56C163 66 162 76 158 84Z"
            fill="#3CE0A6"
            fillOpacity="0.8"
          />
          <path
            d="M163 84C165 72 173 63 181 61C178 72 171 80 163 84Z"
            fill="#17B981"
          />
          <path d="M153 84H173L170 106H156L153 84Z" fill="#DCEFE7" />
        </svg>

        <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <h1 className="text-2xl font-bold tracking-[-0.02em] text-white sm:text-[26px]">
              Halo, {session.name}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#E7F5EF]/85">
              Selamat datang kembali di Kasir Toko. Semoga hari ini penjualan toko Anda semakin
              lancar.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <Link
              href="/transactions/history"
              className="press-feedback group inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-xs transition-all hover:border-white/40 hover:bg-white/18"
            >
              <span>Lihat detail</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-150 group-hover:translate-x-0.5"
              >
                →
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* 4 Modern Metric Summary Cards */}
      <section aria-label="Statistik utama" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* 1. Total Penjualan */}
        <div className="rounded-[15px] border border-[#E6EDE9] bg-white p-5 shadow-[0_4px_20px_-4px_rgba(6,63,50,0.05)] transition-shadow hover:shadow-[0_8px_24px_-6px_rgba(6,63,50,0.09)]">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#E7F6EF] text-[#0E9F6E]">
              <svg viewBox="0 0 22 22" fill="none" aria-hidden="true" className="h-5 w-5">
                <circle cx="11" cy="11" r="7.75" stroke="currentColor" strokeWidth="1.6" />
                <path
                  d="M11 6.75V15.25M13.25 8.75C13.25 7.9 12.25 7.4 11 7.4C9.75 7.4 8.75 7.95 8.75 8.85C8.75 10.6 13.25 10.1 13.25 12.15C13.25 13.05 12.25 13.6 11 13.6C9.75 13.6 8.75 13.05 8.75 12.15"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-[#77847E]">Total Penjualan</p>
              <p className="mt-1 truncate text-xl font-bold tracking-[-0.02em] tabular-nums text-[#142821]">
                {formatRupiah(d.totalPenjualan)}
              </p>
              <p className="mt-1.5 inline-flex items-center gap-1 text-[11.5px] font-medium text-[#0E9F6E]">
                <span>↑ {rawProgress.toFixed(1)}%</span>
                <span className="font-normal text-[#869690]">dari target</span>
              </p>
            </div>
          </div>
        </div>

        {/* 2. Total Transaksi */}
        <div className="rounded-[15px] border border-[#E6EDE9] bg-white p-5 shadow-[0_4px_20px_-4px_rgba(6,63,50,0.05)] transition-shadow hover:shadow-[0_8px_24px_-6px_rgba(6,63,50,0.09)]">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#E6F4F1] text-[#0D8572]">
              <svg viewBox="0 0 22 22" fill="none" aria-hidden="true" className="h-5 w-5">
                <rect x="4.5" y="3.5" width="13" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
                <path d="M8 8H14M8 11.25H14M8 14.5H11.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-[#77847E]">Total Transaksi</p>
              <p className="mt-1 text-xl font-bold tracking-[-0.02em] tabular-nums text-[#142821]">
                {d.totalTransaksi}
              </p>
              <p className="mt-1.5 truncate text-[11.5px] text-[#77847E]">
                Rata-rata{" "}
                <strong className="font-semibold text-[#0B7B6B] tabular-nums">
                  {formatRupiah(avgBasket)}
                </strong>
              </p>
            </div>
          </div>
        </div>

        {/* 3. Target Penjualan */}
        <div className="rounded-[15px] border border-[#E6EDE9] bg-white p-5 shadow-[0_4px_20px_-4px_rgba(6,63,50,0.05)] transition-shadow hover:shadow-[0_8px_24px_-6px_rgba(6,63,50,0.09)]">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#FEF3E6] text-[#D9822B]">
              <svg viewBox="0 0 22 22" fill="none" aria-hidden="true" className="h-5 w-5">
                <circle cx="11" cy="11" r="7.5" stroke="currentColor" strokeWidth="1.6" />
                <circle cx="11" cy="11" r="4" stroke="currentColor" strokeWidth="1.6" />
                <circle cx="11" cy="11" r="1.4" fill="currentColor" />
              </svg>
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-[#77847E]">Target Penjualan</p>
              <p className="mt-1 truncate text-xl font-bold tracking-[-0.02em] tabular-nums text-[#142821]">
                {rawProgress.toFixed(1)}%
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EDF2EF]">
                <div
                  style={{ width: `${clampedProgress}%` }}
                  className="animate-bar-grow-x h-full rounded-full bg-[#0E9F6E]"
                />
              </div>
              <p className="mt-1 truncate text-[11px] text-[#869690] tabular-nums">
                Target {formatRupiah(d.targetPenjualan)}
              </p>
            </div>
          </div>
        </div>

        {/* 4. Produk Terlaris */}
        <div className="rounded-[15px] border border-[#E6EDE9] bg-white p-5 shadow-[0_4px_20px_-4px_rgba(6,63,50,0.05)] transition-shadow hover:shadow-[0_8px_24px_-6px_rgba(6,63,50,0.09)]">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#FFF7E2] text-[#D49B1A]">
              <svg viewBox="0 0 22 22" fill="none" aria-hidden="true" className="h-5 w-5">
                <path
                  d="M11 3.75L13.2 8.2L18.1 8.9L14.55 12.35L15.4 17.25L11 14.95L6.6 17.25L7.45 12.35L3.9 8.9L8.8 8.2L11 3.75Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-[#77847E]">Produk Terlaris</p>
              <p className="mt-1 truncate text-lg font-bold tracking-[-0.015em] text-[#142821]">
                {d.produkTerlaris ? d.produkTerlaris.productName : "-"}
              </p>
              <p className="mt-1.5 text-[11.5px] text-[#869690]">
                {d.produkTerlaris
                  ? `${d.produkTerlaris.totalQty} unit terjual`
                  : "Belum ada data"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Analytical Charts Row — Smooth Area Spline + Rounded Yearly Bars */}
      <section className="grid gap-5 xl:grid-cols-12">
        <div className="rounded-[16px] border border-[#E6EDE9] bg-white p-6 shadow-[0_4px_20px_-4px_rgba(6,63,50,0.05)] xl:col-span-7">
          <MonthlyAreaChart
            labels={MONTH_LABELS}
            values={d.bulanan.penjualan}
            target={d.bulanan.target}
            activeMonthIndex={bulan - 1}
            tahun={tahun}
          />
        </div>

        <div className="rounded-[16px] border border-[#E6EDE9] bg-white p-6 shadow-[0_4px_20px_-4px_rgba(6,63,50,0.05)] xl:col-span-5">
          <YearlyBarsChart
            labels={d.tahunan.labels}
            values={d.tahunan.values}
            activeYear={tahun}
          />
        </div>
      </section>

      {/* Bottom Row — Kategori & Top 5 Produk Cards */}
      <section className="grid gap-5 lg:grid-cols-2">
        {/* Penjualan per Kategori */}
        <div className="rounded-[16px] border border-[#E6EDE9] bg-white p-6 shadow-[0_4px_20px_-4px_rgba(6,63,50,0.05)]">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#E7F5EF] text-[#0E9F6E]">
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4.5 w-4.5">
                  <rect x="3" y="3" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                  <rect x="11" y="3" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                  <rect x="3" y="11" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                  <circle cx="14" cy="14" r="3" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </span>
              <div>
                <h2 className="text-[15.5px] font-bold tracking-[-0.015em] text-[#142821]">
                  Penjualan per Kategori {tahun}
                </h2>
                <p className="text-xs text-[#869690]">
                  {d.kategori.labels.length === 0
                    ? "Belum ada data."
                    : `${d.kategori.labels.length} kategori berkontribusi`}
                </p>
              </div>
            </div>

            <Link
              href="/kategori"
              className="text-xs font-semibold text-[#0E9F6E] hover:text-[#063F32] hover:underline"
            >
              Kelola →
            </Link>
          </div>

          {d.kategori.labels.length > 0 && (
            <ul className="space-y-3.5">
              {d.kategori.labels.map((label, idx) => {
                const pct = d.kategori.values[idx] ?? 0;
                const amount = d.kategori.amounts[idx] ?? 0;
                return (
                  <li key={label} className="space-y-1.5">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="font-semibold capitalize text-[#172B25]">{label}</span>
                      <span className="tabular-nums text-[#77847E]">
                        <strong className="font-semibold text-[#063F32]">{pct}%</strong> •{" "}
                        {formatRupiah(amount)}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#EDF2EF]">
                      <div
                        style={{
                          width: `${Math.max(3, pct)}%`,
                          animationDelay: `${idx * 60}ms`,
                        }}
                        className="animate-bar-grow-x h-full rounded-full bg-gradient-to-r from-[#0E9F6E] to-[#19B880]"
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Top 5 Produk Bulan Ini */}
        <div className="rounded-[16px] border border-[#E6EDE9] bg-white p-6 shadow-[0_4px_20px_-4px_rgba(6,63,50,0.05)]">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#E7F5EF] text-[#0E9F6E]">
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4.5 w-4.5">
                  <path
                    d="M4.5 16.5V10.5M10 16.5V4.5M15.5 16.5V8"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <div>
                <h2 className="text-[15.5px] font-bold tracking-[-0.015em] text-[#142821]">
                  Top 5 Produk Bulan Ini
                </h2>
                <p className="text-xs text-[#869690]">
                  {d.topProduk.length === 0
                    ? "Belum ada transaksi bulan ini."
                    : `Periode ${MONTH_LABELS[bulan - 1]} ${tahun}`}
                </p>
              </div>
            </div>

            <Link
              href="/products"
              className="text-xs font-semibold text-[#0E9F6E] hover:text-[#063F32] hover:underline"
            >
              Inventaris →
            </Link>
          </div>

          {d.topProduk.length > 0 && (
            <ul className="divide-y divide-[#EEF3F0]">
              {d.topProduk.map((p, index) => {
                const barRatio = Math.max(8, (p.totalQty / topMaxQty) * 100);
                return (
                  <li key={p.productName} className="flex items-center justify-between gap-4 py-2.5">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <span
                        className={
                          index === 0
                            ? "flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[#0E9F6E] font-mono text-xs font-bold text-white"
                            : "flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[#E7F5EF] font-mono text-xs font-bold text-[#063F32]"
                        }
                      >
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#172B25]">
                          {p.productName}
                        </p>
                        <div className="mt-1 h-1.5 w-full max-w-[180px] overflow-hidden rounded-full bg-[#EDF2EF]">
                          <div
                            style={{ width: `${barRatio}%` }}
                            className="animate-bar-grow-x h-full rounded-full bg-[#12A370]"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 text-right tabular-nums">
                      <p className="text-xs font-bold text-[#142821]">{formatRupiah(p.total)}</p>
                      <p className="text-[11px] text-[#869690]">{p.totalQty} terjual</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
