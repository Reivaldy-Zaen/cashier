"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { logoutAction } from "@/actions/auth";
import { BrandLogo } from "@/components/brand-logo";
import type { Role } from "@/lib/session";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  admin: boolean;
  icon: ReactNode;
}

const NAV: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    admin: false,
    icon: (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-[18px] w-[18px]">
        <path
          d="M3.25 8.5L10 3L16.75 8.5V16C16.75 16.55 16.3 17 15.75 17H12.25V12.25H7.75V17H4.25C3.7 17 3.25 16.55 3.25 16V8.5Z"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    href: "/products",
    label: "Produk",
    admin: false,
    icon: (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-[18px] w-[18px]">
        <path
          d="M10 2.75L16.5 6.35V13.65L10 17.25L3.5 13.65V6.35L10 2.75Z"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinejoin="round"
        />
        <path
          d="M3.65 6.45L10 10L16.35 6.45M10 10V17.15"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    href: "/kategori",
    label: "Kategori",
    admin: false,
    icon: (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-[18px] w-[18px]">
        <path
          d="M3.5 4.75C3.5 4.06 4.06 3.5 4.75 3.5H9.35C9.7 3.5 10.03 3.64 10.27 3.88L16.12 9.73C16.63 10.24 16.63 11.06 16.12 11.57L11.57 16.12C11.06 16.63 10.24 16.63 9.73 16.12L3.88 10.27C3.64 10.03 3.5 9.7 3.5 9.35V4.75Z"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinejoin="round"
        />
        <circle cx="6.85" cy="6.85" r="1.15" fill="currentColor" />
      </svg>
    ),
  },
  {
    href: "/pos",
    label: "Transaksi",
    admin: false,
    icon: (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-[18px] w-[18px]">
        <path
          d="M3 4H4.8L6.5 12.25H14.9L16.75 6.25H5.4"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="7.4" cy="15.5" r="1.25" stroke="currentColor" strokeWidth="1.45" />
        <circle cx="14" cy="15.5" r="1.25" stroke="currentColor" strokeWidth="1.45" />
      </svg>
    ),
  },
  {
    href: "/transactions/history",
    label: "Riwayat",
    admin: false,
    icon: (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-[18px] w-[18px]">
        <path
          d="M3.6 9.95A6.4 6.4 0 1 1 5.3 14.4"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
        />
        <path
          d="M3.4 6.75V10.1H6.75M10 6.75V10.25L12.4 11.7"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    href: "/admin/users",
    label: "Karyawan",
    admin: true,
    icon: (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-[18px] w-[18px]">
        <circle cx="7.75" cy="7" r="2.6" stroke="currentColor" strokeWidth="1.55" />
        <path
          d="M3.25 15.75C3.25 13.35 5.25 11.75 7.75 11.75C10.25 11.75 12.25 13.35 12.25 15.75"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
        />
        <path
          d="M13.25 5.1C14.4 5.45 15.2 6.5 15.2 7.75C15.2 8.95 14.45 9.95 13.35 10.35M14.2 12.15C15.75 12.6 16.85 13.85 16.85 15.65"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

function getInitial(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed[0].toUpperCase() : "A";
}

function LogoutSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="press-feedback flex w-full items-center gap-3 rounded-[10px] px-3.5 py-2.5 text-[13.5px] font-medium text-[#C8DDD5]/80 transition-colors hover:bg-white/[0.07] hover:text-white disabled:opacity-50"
    >
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-[18px] w-[18px] shrink-0">
        <path
          d="M7.5 16.5H4.75C4.06 16.5 3.5 15.94 3.5 15.25V4.75C3.5 4.06 4.06 3.5 4.75 3.5H7.5M13 13.5L16.5 10L13 6.5M7.5 10H16.25"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>{pending ? "Keluar..." : "Logout"}</span>
    </button>
  );
}

export function Sidebar({
  name,
  role,
  shopId,
}: {
  name: string;
  role: Role;
  shopId: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const visibleNav = NAV.filter((n) => !n.admin || role === "admin");

  function isRouteActive(href: string): boolean {
    if (href === "/transactions/history") {
      return pathname.startsWith("/transactions");
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <>
      {/* Mobile / Tablet Top Header */}
      <header className="sticky top-0 z-30 flex h-15 items-center justify-between border-b border-white/10 bg-[#062920] px-4 text-white lg:hidden print:hidden">
        <Link href="/">
          <BrandLogo size="sm" />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Buka menu navigasi"
          aria-expanded={open}
          className="press-feedback flex h-9 items-center gap-2 rounded-[9px] border border-white/12 bg-white/[0.06] px-3 text-xs font-medium text-[#E7F5EF] hover:bg-white/[0.1]"
        >
          <span>Menu</span>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3.5 w-3.5">
            <path d="M2.5 4.75H13.5M2.5 8H13.5M2.5 11.25H10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </header>

      {/* Mobile Drawer Backdrop */}
      {open && (
        <div
          aria-hidden="true"
          className="animate-modal-backdrop fixed inset-0 z-40 bg-[#05231B]/55 backdrop-blur-[2px] lg:hidden print:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Faceted Deep Forest Green Sidebar */}
      <aside
        aria-label="Navigasi utama"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[248px] shrink-0 flex-col justify-between overflow-hidden bg-[#062920] px-4 py-6 text-white transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 print:hidden",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Subtle Geometric Facet Background Layer (matching design canvas) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 250 720"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <path d="M0 0H250V260L0 420V0Z" fill="#08362B" fillOpacity="0.65" />
          <path d="M250 180L0 390V560L250 430V180Z" fill="#0B4738" fillOpacity="0.38" />
          <path d="M0 520L250 380V720H0V520Z" fill="#041F18" fillOpacity="0.6" />
        </svg>

        {/* Top Logo + Nav */}
        <div className="relative z-10">
          <div className="mb-8 flex items-center justify-between px-2">
            <Link href="/" onClick={() => setOpen(false)}>
              <BrandLogo size="md" />
            </Link>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup menu"
              className="press-feedback rounded-[8px] p-1.5 text-[#E7F5EF]/70 hover:bg-white/10 hover:text-white lg:hidden"
            >
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-4 w-4">
                <path d="M4 4L12 12M12 4L4 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <nav className="flex flex-col gap-1.5">
            {visibleNav.map(({ href, label, icon }) => {
              const active = isRouteActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group flex items-center gap-3 rounded-[11px] px-3.5 py-2.5 text-[13.5px] transition-all duration-150",
                    active
                      ? "bg-gradient-to-r from-[#12A370] to-[#0A7D55] font-semibold text-white shadow-[0_6px_16px_-4px_rgba(14,159,110,0.48)]"
                      : "font-medium text-[#C8DDD5]/80 hover:bg-white/[0.06] hover:text-white",
                  )}
                >
                  <span
                    className={cn(
                      "shrink-0 transition-colors",
                      active ? "text-white" : "text-[#9AB5AB] group-hover:text-white",
                    )}
                  >
                    {icon}
                  </span>
                  <span className="tracking-[-0.005em]">{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Profile & Logout */}
        <div className="relative z-10 mt-6 space-y-2 border-t border-white/10 pt-4">
          <div className="flex items-center gap-3 rounded-[11px] px-2 py-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DCEFE7] text-xs font-bold text-[#063F32]">
              {getInitial(name)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-semibold leading-tight text-white">
                {name}
              </p>
              <p className="mt-0.5 truncate text-[11.5px] capitalize text-[#9AB5AB]">
                {role} • {shopId}
              </p>
            </div>
          </div>

          <form action={logoutAction}>
            <LogoutSubmitButton />
          </form>
        </div>
      </aside>
    </>
  );
}
