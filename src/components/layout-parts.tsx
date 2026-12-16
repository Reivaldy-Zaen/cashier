import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Flash({ success, error }: { success?: string; error?: string }) {
  if (!success && !error) return null;
  if (success) {
    return (
      <div
        role="status"
        className="animate-flash mb-6 flex items-center justify-between gap-3 rounded-[12px] border border-[#C2E5D4] bg-[#E7F5EF] px-4 py-3 text-sm text-[#063F32]"
      >
        <div className="flex items-center gap-3">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#0E9F6E]" />
          <span className="font-medium">{success}</span>
        </div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#0B7B56]">
          Berhasil
        </span>
      </div>
    );
  }
  return (
    <div
      role="alert"
      className="animate-flash mb-6 flex items-center justify-between gap-3 rounded-[12px] border border-[#F1CFCD] bg-[#FDF3F2] px-4 py-3 text-sm text-[#9E2A2B]"
    >
      <div className="flex items-center gap-3">
        <span className="h-2 w-2 shrink-0 rounded-full bg-[#9E2A2B]" />
        <span className="font-medium">{error}</span>
      </div>
      <span className="text-[11px] font-semibold uppercase tracking-[0.1em]">Perhatian</span>
    </div>
  );
}

export function EmptyState({
  eyebrow = "Status Data",
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="rounded-[15px] border border-dashed border-[#CBD8D1] bg-white px-6 py-16 text-center shadow-[0_4px_20px_-4px_rgba(6,63,50,0.03)]">
      <div className="mx-auto max-w-md">
        <p className="editorial-overline mb-2 text-[#0E9F6E]">{eyebrow}</p>
        <h3 className="text-lg font-bold tracking-tight text-[#142821]">{title}</h3>
        {description && <p className="mt-1.5 text-sm leading-relaxed text-[#6E7F78]">{description}</p>}
        {children && <div className="mt-5 flex items-center justify-center gap-3 text-sm">{children}</div>}
      </div>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "mb-6 flex flex-col gap-4 border-b border-[#E5ECE8] pb-5 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0E9F6E]">
            {eyebrow}
          </p>
        )}
        <h1 className="text-2xl font-bold tracking-[-0.025em] text-[#142821] sm:text-[26px] sm:leading-tight">
          {title}
        </h1>
        {subtitle && <p className="mt-1 text-sm text-[#6E7F78]">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </header>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-[15px] border border-[#E6EDE9] bg-white p-5 shadow-[0_4px_20px_-4px_rgba(6,63,50,0.05)] sm:p-6",
        className,
      )}
    >
      {children}
    </div>
  );
}

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export function sp(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
