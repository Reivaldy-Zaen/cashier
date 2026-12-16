"use client";

import { btn } from "@/components/ui";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto my-16 max-w-lg rounded-[10px] border border-[#F1CFCD] bg-white p-8">
      <p className="editorial-overline mb-2 text-[#9E2A2B]">Gangguan Sistem</p>
      <h2 className="text-xl font-semibold tracking-tight text-[#172B25]">
        Halaman gagal dimuat
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[#77847E]">
        {error.digest
          ? `Permintaan tidak dapat diselesaikan saat ini (Kode referensi: ${error.digest}).`
          : error.message || "Terjadi kendala saat memproses data operasional."}
      </p>
      <div className="mt-6 flex items-center gap-3 border-t border-[#EDF1EF] pt-5">
        <button type="button" onClick={reset} className={btn.primary}>
          Muat Ulang Halaman
        </button>
      </div>
    </div>
  );
}
