"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  capitalize?: boolean;
  required?: boolean;
}

export function CustomSelect({
  name,
  value,
  defaultValue = "",
  onChange,
  options,
  placeholder = "Pilih opsi",
  ariaLabel,
  className,
  capitalize = false,
  required = false,
}: CustomSelectProps) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const currentValue = isControlled ? value : internalValue;
  const activeOption = options.find((o) => o.value === currentValue);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  function selectOption(nextValue: string) {
    if (!isControlled) setInternalValue(nextValue);
    onChange?.(nextValue);
    setOpen(false);
  }

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      {name && <input type="hidden" name={name} value={currentValue} required={required} />}
      <button
        type="button"
        aria-label={ariaLabel ?? placeholder}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "press-feedback flex h-10 w-full items-center justify-between gap-3 rounded-[10px] border bg-white px-3.5 text-left text-sm text-[#172B25] outline-none",
          open
            ? "border-[#0E9F6E] shadow-[0_0_0_3px_rgba(14,159,110,0.12)]"
            : "border-[#E1E8E4] hover:border-[#C5D4CC]",
        )}
      >
        <span
          className={cn(
            "truncate",
            capitalize && "capitalize",
            !activeOption && "text-[#77847E]",
          )}
        >
          {activeOption ? activeOption.label : placeholder}
        </span>
        <svg
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className={cn(
            "h-3.5 w-3.5 shrink-0 text-[#77847E] transition-transform duration-150",
            open && "rotate-180 text-[#063F32]",
          )}
        >
          <path
            d="M4 6.25L8 10.25L12 6.25"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          className="animate-dropdown absolute left-0 right-0 z-40 mt-1.5 max-h-60 min-w-[168px] overflow-y-auto rounded-[8px] border border-[#DCE3DF] bg-white p-1 shadow-[0_12px_28px_-8px_rgba(6,63,50,0.14)]"
        >
          {options.map((opt) => {
            const selected = opt.value === currentValue;
            return (
              <li key={opt.value} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => selectOption(opt.value)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-[5px] px-3 py-2 text-left text-sm transition-colors",
                    capitalize && "capitalize",
                    selected
                      ? "bg-[#E7F5EF] font-medium text-[#063F32]"
                      : "text-[#172B25] hover:bg-[#F6F8F7]",
                  )}
                >
                  <span className="truncate">{opt.label}</span>
                  {selected && (
                    <span className="ml-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#079B68]" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
