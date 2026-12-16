"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { CustomSelect } from "@/components/custom-select";
import { cn, formatRupiah } from "@/lib/utils";

const FULL_MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export function DashboardPeriodFilter({
  bulan,
  tahun,
  monthLabels,
  years,
}: {
  bulan: number;
  tahun: number;
  monthLabels: string[];
  years: number[];
}) {
  const router = useRouter();
  const [selectedBulan, setSelectedBulan] = useState(String(bulan));
  const [selectedTahun, setSelectedTahun] = useState(String(tahun));
  const [pending, startTransition] = useTransition();

  function pushPeriod(nextBulan: string, nextTahun: string) {
    startTransition(() => {
      const params = new URLSearchParams({
        bulan: nextBulan,
        tahun: nextTahun,
      });
      router.push(`/dashboard?${params.toString()}`);
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        pushPeriod(selectedBulan, selectedTahun);
      }}
      action="/dashboard"
      method="get"
      className="flex flex-wrap items-center gap-2"
    >
      <CustomSelect
        name="bulan"
        ariaLabel="Pilih bulan laporan"
        value={selectedBulan}
        onChange={(v) => {
          setSelectedBulan(v);
          pushPeriod(v, selectedTahun);
        }}
        className="w-36"
        options={monthLabels.map((m, idx) => ({
          value: String(idx + 1),
          label: FULL_MONTHS[idx] ?? m,
        }))}
      />
      <CustomSelect
        name="tahun"
        ariaLabel="Pilih tahun laporan"
        value={selectedTahun}
        onChange={(v) => {
          setSelectedTahun(v);
          pushPeriod(selectedBulan, v);
        }}
        className="w-26"
        options={years.map((y) => ({ value: String(y), label: String(y) }))}
      />
      {pending && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E7F5EF] px-2.5 py-1 text-[11px] font-medium text-[#063F32]">
          <span className="h-2.5 w-2.5 animate-spin rounded-full border-2 border-[#0E9F6E] border-r-transparent" />
          Memuat
        </span>
      )}
    </form>
  );
}

/** Build smooth cubic bezier SVG path through (x,y) points */
function buildSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const tension = 0.22;
    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = p1.y + (p2.y - p0.y) * tension;
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = p2.y - (p3.y - p1.y) * tension;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export function MonthlyAreaChart({
  labels,
  values,
  target,
  activeMonthIndex,
  tahun,
}: {
  labels: string[];
  values: number[];
  target: number[];
  activeMonthIndex: number;
  tahun: number;
}) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const inspectedIndex = hoveredIndex ?? activeMonthIndex;

  const maxVal = Math.max(...values, ...(target ?? []), 1);
  const width = 660;
  const height = 196;
  const padLeft = 18;
  const padRight = 18;
  const padTop = 22;
  const padBottom = 14;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const baseY = padTop + plotH;

  const points = values.map((v, i) => {
    const x = padLeft + (i / Math.max(1, values.length - 1)) * plotW;
    const clamped = Math.max(0, v);
    const y = baseY - (clamped / maxVal) * plotH;
    return { x, y };
  });

  const linePath = buildSmoothPath(points);
  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${baseY} L ${points[0].x.toFixed(1)} ${baseY} Z`
      : "";

  const targetVal = target[0] ?? 0;
  const targetY = baseY - Math.min(1, targetVal / maxVal) * plotH;
  const activePoint = points[inspectedIndex] ?? points[0];
  const inspectedRp = Math.round((values[inspectedIndex] ?? 0) * 1_000_000);

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[15.5px] font-bold tracking-[-0.015em] text-[#142821]">
            Penjualan Bulanan {tahun} (juta Rp)
          </h2>
          <p className="mt-0.5 text-xs text-[#77847E]">
            {FULL_MONTHS[inspectedIndex] ?? labels[inspectedIndex]}:{" "}
            <strong className="font-semibold text-[#063F32] tabular-nums">
              {formatRupiah(inspectedRp)}
            </strong>{" "}
            ({(values[inspectedIndex] ?? 0).toFixed(2)} jt)
          </p>
        </div>

        <span className="rounded-full bg-[#E7F5EF] px-3 py-1 text-[11px] font-semibold text-[#0B875B]">
          Target {targetVal.toFixed(1)} jt / bln
        </span>
      </div>

      {/* Smooth SVG Area Spline Canvas */}
      <div
        className="relative select-none"
        onMouseLeave={() => setHoveredIndex(null)}
      >
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-52 w-full overflow-visible"
          role="img"
          aria-label={`Grafik penjualan bulanan tahun ${tahun}`}
        >
          <defs>
            <linearGradient id="monthly-emerald-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#12A873" stopOpacity="0.26" />
              <stop offset="85%" stopColor="#12A873" stopOpacity="0.03" />
              <stop offset="100%" stopColor="#12A873" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Hairlines */}
          {[0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = baseY - ratio * plotH;
            return (
              <line
                key={ratio}
                x1={padLeft}
                x2={width - padRight}
                y1={y}
                y2={y}
                stroke="#EDF2EF"
                strokeWidth="1"
              />
            );
          })}

          {/* Baseline */}
          <line
            x1={padLeft}
            x2={width - padRight}
            y1={baseY}
            y2={baseY}
            stroke="#DCE5E0"
            strokeWidth="1.2"
          />

          {/* Subtle Dashed Target Line */}
          {targetVal > 0 && (
            <line
              x1={padLeft}
              x2={width - padRight}
              y1={targetY}
              y2={targetY}
              stroke="#0E9F6E"
              strokeOpacity="0.38"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
          )}

          {/* Area Gradient Fill */}
          {areaPath && <path d={areaPath} fill="url(#monthly-emerald-area)" />}

          {/* Smooth Spline Stroke */}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="#10A370"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Active / Hovered Vertical Guide & Glowing Node */}
          {activePoint && (
            <>
              <line
                x1={activePoint.x}
                x2={activePoint.x}
                y1={activePoint.y}
                y2={baseY}
                stroke="#10A370"
                strokeOpacity="0.3"
                strokeDasharray="3 3"
                strokeWidth="1.2"
              />
              <circle
                cx={activePoint.x}
                cy={activePoint.y}
                r="7.5"
                fill="#10A370"
                fillOpacity="0.18"
              />
              <circle
                cx={activePoint.x}
                cy={activePoint.y}
                r="4.2"
                fill="#FFFFFF"
                stroke="#0E9F6E"
                strokeWidth="2.4"
              />
            </>
          )}

          {/* Invisible Interactive Hover Columns */}
          {points.map((pt, idx) => {
            const colW = plotW / Math.max(1, points.length - 1);
            return (
              <rect
                key={labels[idx]}
                x={pt.x - colW / 2}
                y={0}
                width={colW}
                height={height}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIndex(idx)}
              />
            );
          })}
        </svg>

        {/* Month Labels */}
        <div className="mt-1 grid grid-cols-12 text-center">
          {labels.map((label, idx) => {
            const isHighlighted = idx === inspectedIndex;
            return (
              <button
                key={label}
                type="button"
                onMouseEnter={() => setHoveredIndex(idx)}
                onFocus={() => setHoveredIndex(idx)}
                className={cn(
                  "py-1 text-[11px] transition-colors focus:outline-none",
                  isHighlighted
                    ? "font-bold text-[#063F32]"
                    : "font-medium text-[#869690] hover:text-[#172B25]",
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function YearlyBarsChart({
  labels,
  values,
  activeYear,
}: {
  labels: number[];
  values: number[];
  activeYear: number;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const maxVal = Math.max(...values, 0.5);

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-[15.5px] font-bold tracking-[-0.015em] text-[#142821]">
            Penjualan Tahunan (juta Rp)
          </h2>
          <p className="mt-0.5 text-xs text-[#77847E]">
            Perbandingan akumulasi 3 tahun terakhir
          </p>
        </div>
      </div>

      <div className="relative pt-4">
        {/* Subtle Background Grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-4 bottom-8 flex flex-col justify-between"
        >
          {[1, 0.5, 0].map((t) => (
            <div key={t} className="border-b border-[#EDF2EF] last:border-[#DCE5E0]" />
          ))}
        </div>

        <div
          className="relative z-10 flex h-52 items-end justify-around gap-4 px-4"
          onMouseLeave={() => setHovered(null)}
        >
          {labels.map((year, idx) => {
            const val = values[idx] ?? 0;
            const pct = val > 0 ? Math.max(8, (val / maxVal) * 100) : 3;
            const isActive = hovered !== null ? hovered === idx : year === activeYear;

            return (
              <div
                key={year}
                onMouseEnter={() => setHovered(idx)}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <span
                  className={cn(
                    "font-mono text-[11px] tabular-nums transition-colors",
                    isActive ? "font-bold text-[#063F32]" : "text-[#869690]",
                  )}
                >
                  {val.toFixed(2)} jt
                </span>

                <div className="flex h-38 w-full items-end justify-center">
                  <div
                    style={{
                      height: `${pct}%`,
                      animationDelay: `${idx * 80}ms`,
                    }}
                    className={cn(
                      "animate-bar-rise w-full max-w-[54px] rounded-t-[9px] transition-all duration-200",
                      isActive
                        ? "bg-gradient-to-t from-[#0B875B] to-[#19B880] shadow-[0_6px_16px_-4px_rgba(14,159,110,0.4)]"
                        : "bg-[#DDF2E8] hover:bg-[#BFE6D4]",
                    )}
                    title={`${year}: ${formatRupiah(Math.round(val * 1_000_000))}`}
                  />
                </div>

                <span
                  className={cn(
                    "text-xs tabular-nums transition-colors",
                    isActive ? "font-bold text-[#063F32]" : "font-medium text-[#77847E]",
                  )}
                >
                  {year}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
