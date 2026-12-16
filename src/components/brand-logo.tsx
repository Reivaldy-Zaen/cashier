import { cn } from "@/lib/utils";

export function BrandLeafIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M19.5 4.5C13.5 4.5 7.8 7.2 5.7 12.6C4.8 14.9 5.1 17.3 6.3 18.8C7.8 19.9 10.2 20.2 12.5 19.3C17.9 17.2 20.5 11.5 20.5 5.5C20.5 4.95 20.05 4.5 19.5 4.5Z"
        fill="currentColor"
        fillOpacity="0.95"
      />
      <path
        d="M5.5 19.5C8.5 15.8 12.2 12.3 16.8 9.2"
        stroke="#07845A"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BrandLogo({
  size = "md",
  textClassName,
}: {
  size?: "sm" | "md" | "lg";
  textClassName?: string;
}) {
  const boxSizes = {
    sm: "h-8 w-8 rounded-[9px]",
    md: "h-9 w-9 rounded-[10px]",
    lg: "h-11 w-11 rounded-[13px]",
  };
  const iconSizes = {
    sm: "h-4 w-4",
    md: "h-5 w-5",
    lg: "h-6 w-6",
  };
  const textSizes = {
    sm: "text-base",
    md: "text-[17px]",
    lg: "text-[26px]",
  };

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-[#19B880] to-[#07875B] text-white shadow-[0_6px_16px_-3px_rgba(16,185,129,0.4)]",
          boxSizes[size],
        )}
      >
        <BrandLeafIcon className={iconSizes[size]} />
      </span>
      <span
        className={cn(
          "font-bold tracking-[-0.02em] text-white",
          textSizes[size],
          textClassName,
        )}
      >
        Kasir Toko
      </span>
    </div>
  );
}
