"use client";

import { useEffect, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";

export const btn = {
  primary:
    "press-feedback inline-flex h-10 items-center justify-center gap-2 rounded-[10px] bg-gradient-to-r from-[#11A370] to-[#088258] px-4 text-sm font-semibold text-white shadow-[0_6px_16px_-4px_rgba(14,159,110,0.42)] hover:from-[#0E9465] hover:to-[#06704B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E9F6E] focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-55",
  emerald:
    "press-feedback inline-flex h-10 items-center justify-center gap-2 rounded-[10px] bg-[#0E9F6E] px-4 text-sm font-semibold text-white hover:bg-[#0B875B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E9F6E] focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-55",
  secondary:
    "press-feedback inline-flex h-10 items-center justify-center gap-2 rounded-[10px] border border-[#E1E8E4] bg-white px-4 text-sm font-medium text-[#172B25] hover:border-[#C5D4CC] hover:bg-[#F7FAF8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E9F6E] disabled:pointer-events-none disabled:opacity-55",
  subtle:
    "press-feedback inline-flex h-8 items-center justify-center gap-1.5 rounded-[8px] border border-[#E1E8E4] bg-white px-3 text-xs font-medium text-[#172B25] hover:border-[#0E9F6E]/40 hover:bg-[#E7F5EF]/70 hover:text-[#063F32] disabled:pointer-events-none disabled:opacity-55",
  danger:
    "press-feedback inline-flex h-8 items-center justify-center gap-1.5 rounded-[8px] border border-[#EED3D2] bg-white px-3 text-xs font-medium text-[#9E2A2B] hover:border-[#9E2A2B] hover:bg-[#FDF3F2] disabled:pointer-events-none disabled:opacity-55",
  dangerSolid:
    "press-feedback inline-flex h-10 items-center justify-center gap-2 rounded-[10px] bg-[#9E2A2B] px-4 text-sm font-semibold text-white hover:bg-[#822021] disabled:pointer-events-none disabled:opacity-55",
};

function InlineSpinner({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block animate-spin rounded-full border-2 border-current border-r-transparent",
        className,
      )}
    />
  );
}

export function SubmitButton({
  children,
  className,
  pendingLabel,
}: {
  children: ReactNode;
  className?: string;
  pendingLabel?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={cn(btn.primary, className)}>
      {pending && <InlineSpinner />}
      <span>{pending && pendingLabel ? pendingLabel : children}</span>
    </button>
  );
}

export function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="mt-1.5 text-xs font-medium text-[#9E2A2B]">{errors[0]}</p>;
}

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  hint?: string;
  errors?: string[];
}

export function Field({ label, name, hint, errors, className, ...rest }: FieldProps) {
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={name} className="block text-xs font-semibold text-[#1E352D]">
          {label}
        </label>
        {hint && <span className="text-[11px] text-[#77847E]">{hint}</span>}
      </div>
      <input
        id={name}
        name={name}
        className={cn(
          "h-10.5 w-full rounded-[10px] border bg-[#FAFCFB] px-3.5 text-sm text-[#172B25] placeholder:text-[#869690] outline-none transition-all",
          errors?.length
            ? "border-[#C97070] bg-[#FDF3F2]/40 focus:border-[#9E2A2B] focus:bg-white focus:shadow-[0_0_0_3px_rgba(158,42,43,0.1)]"
            : "border-[#E1E8E4] hover:border-[#C5D4CC] focus:border-[#0E9F6E] focus:bg-white focus:shadow-[0_0_0_3px_rgba(14,159,110,0.12)]",
        )}
        {...rest}
      />
      <FieldError errors={errors} />
    </div>
  );
}

export function FormMessage({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="animate-flash rounded-[10px] border border-[#F1CFCD] bg-[#FDF3F2] px-4 py-3 text-sm text-[#9E2A2B]"
    >
      {message}
    </div>
  );
}

function ModalDeleteSubmit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={btn.dangerSolid}>
      {pending && <InlineSpinner />}
      <span>{pending ? "Menghapus..." : label}</span>
    </button>
  );
}

export function DeleteButton({
  action,
  confirmText = "Yakin ingin menghapus data ini?",
  label = "Hapus",
  compact = true,
}: {
  action: () => Promise<void>;
  confirmText?: string;
  label?: string;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={label}
        className={compact ? btn.danger : cn(btn.danger, "h-10 px-3.5 text-sm")}
      >
        {label}
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-title"
          className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#062920]/40 p-4 backdrop-blur-[2px]"
          onClick={() => setOpen(false)}
        >
          <div
            className="animate-modal-panel w-full max-w-md rounded-[16px] border border-[#E6EDE9] bg-white p-6 text-left shadow-[0_24px_48px_-12px_rgba(6,63,50,0.22)]"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="editorial-overline mb-1.5 text-[#9E2A2B]">Konfirmasi Tindakan</p>
            <h3 id="confirm-delete-title" className="text-lg font-bold text-[#142821]">
              Hapus Data Permanen
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#6E7F78]">{confirmText}</p>
            <p className="mt-1 text-xs text-[#869690]">
              Tindakan ini akan memperbarui data toko secara langsung dan tidak dapat dibatalkan.
            </p>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#EDF2EF] pt-4">
              <button type="button" onClick={() => setOpen(false)} className={btn.secondary}>
                Batal
              </button>
              <form action={action}>
                <ModalDeleteSubmit label="Ya, Hapus" />
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
