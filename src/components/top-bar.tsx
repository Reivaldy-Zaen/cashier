"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { logoutAction } from "@/actions/auth";
import type { Role } from "@/lib/session";

export function TopBar({
  name,
  role,
  shopId,
}: {
  name: string;
  role: Role;
  shopId: string;
}) {
  const [clock, setClock] = useState<{ date: string; time: string } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function updateClock() {
      const now = new Date();
      const dateStr = new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(now);
      const timeStr = new Intl.DateTimeFormat("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      })
        .format(now)
        .replace(".", ":");
      setClock({ date: dateStr, time: timeStr });
    }
    updateClock();
    const timer = setInterval(updateClock, 30_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    function onOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [menuOpen]);

  const initial = name.trim() ? name.trim()[0].toUpperCase() : "A";

  return (
    <div className="sticky top-0 z-20 border-b border-[#E6ECE8] bg-white/90 px-4 py-3 backdrop-blur-md sm:px-7 lg:px-9 print:hidden">
      <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-4">
        {/* Global Quick Product Search */}
        <form action="/products" method="get" className="relative w-full max-w-sm">
          <svg
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#869690]"
          >
            <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M13.25 13.25L17 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            name="search"
            placeholder="Cari produk, kode SKU, atau kategori..."
            className="h-10 w-full rounded-full border border-[#E4EBE7] bg-[#F6F8F7] pl-10 pr-4 text-xs text-[#172B25] placeholder:text-[#869690] outline-none transition-all focus:border-[#0E9F6E] focus:bg-white focus:shadow-[0_0_0_3px_rgba(14,159,110,0.1)]"
          />
        </form>

        {/* Date, Time & Account Menu */}
        <div className="flex shrink-0 items-center gap-3 sm:gap-4">
          {clock && (
            <div className="hidden items-center gap-3 text-xs text-[#5F706A] md:flex">
              <span className="inline-flex items-center gap-1.5">
                <svg viewBox="0 0 18 18" fill="none" aria-hidden="true" className="h-3.5 w-3.5 text-[#0E9F6E]">
                  <rect x="2.5" y="3.5" width="13" height="12" rx="2" stroke="currentColor" strokeWidth="1.4" />
                  <path d="M2.5 7H15.5M6 2V4.5M12 2V4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
                <span>{clock.date}</span>
              </span>
              <span className="text-[#CBD6D0]">•</span>
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                <svg viewBox="0 0 18 18" fill="none" aria-hidden="true" className="h-3.5 w-3.5 text-[#0E9F6E]">
                  <circle cx="9" cy="9" r="6.5" stroke="currentColor" strokeWidth="1.4" />
                  <path d="M9 5.5V9.25L11.5 10.75" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
                <span>{clock.time}</span>
              </span>
            </div>
          )}

          {/* Quick Cashier Terminal Trigger */}
          <Link
            href="/pos"
            title="Buka Kasir"
            className="press-feedback hidden h-9 items-center gap-1.5 rounded-full border border-[#D4E9DF] bg-[#E7F5EF] px-3.5 text-xs font-semibold text-[#063F32] transition-colors hover:bg-[#d7efe5] sm:inline-flex"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#0E9F6E]" />
            <span>Kasir</span>
          </Link>

          {/* User Avatar Pill with Animated Dropdown */}
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label="Menu akun"
              className="press-feedback flex items-center gap-2 rounded-full border border-[#E4EBE7] bg-white p-1 pr-2.5 transition-colors hover:border-[#C5D4CC]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#063F32] text-xs font-bold text-white">
                {initial}
              </span>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className={`h-3.5 w-3.5 text-[#77847E] transition-transform ${menuOpen ? "rotate-180" : ""}`}
              >
                <path d="M4.5 6.5L8 10L11.5 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            {menuOpen && (
              <div className="animate-dropdown absolute right-0 z-50 mt-2 w-52 rounded-[12px] border border-[#E2EAE5] bg-white p-2 shadow-[0_12px_32px_-8px_rgba(6,63,50,0.14)]">
                <div className="border-b border-[#EDF2EF] px-3 py-2">
                  <p className="truncate text-xs font-semibold text-[#172B25]">{name}</p>
                  <p className="mt-0.5 text-[11px] capitalize text-[#77847E]">
                    {role} • Unit {shopId}
                  </p>
                </div>
                <div className="mt-1 space-y-0.5">
                  <Link
                    href="/pos"
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-[8px] px-3 py-2 text-xs font-medium text-[#172B25] hover:bg-[#F6F8F7]"
                  >
                    Terminal Transaksi
                  </Link>
                  <Link
                    href="/transactions/history"
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-[8px] px-3 py-2 text-xs font-medium text-[#172B25] hover:bg-[#F6F8F7]"
                  >
                    Riwayat Nota
                  </Link>
                  <form action={logoutAction}>
                    <button
                      type="submit"
                      className="flex w-full items-center justify-between rounded-[8px] px-3 py-2 text-left text-xs font-medium text-[#9E2A2B] hover:bg-[#FDF3F2]"
                    >
                      <span>Logout</span>
                      <span>→</span>
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
