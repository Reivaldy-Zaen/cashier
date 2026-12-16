import Link from "next/link";
import { btn } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F8F7] p-6">
      <div className="w-full max-w-md rounded-[10px] border border-[#DCE3DF] bg-white p-8">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#075B45]">
          Kode Status · 404
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[#172B25]">
          Halaman Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#77847E]">
          Tautan yang Anda tuju tidak tersedia atau data tersebut telah dipindahkan dari sistem.
        </p>
        <div className="mt-6 border-t border-[#EDF1EF] pt-5">
          <Link href="/" className={btn.primary}>
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
