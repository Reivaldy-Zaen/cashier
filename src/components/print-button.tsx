"use client";

import { btn } from "@/components/ui";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className={btn.primary}>
      Cetak Nota
    </button>
  );
}
