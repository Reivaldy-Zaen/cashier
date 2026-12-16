import Link from "next/link";
import { btn } from "@/components/ui";

export default function ForbiddenPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F8F7] p-6">
      <div className="w-full max-w-md rounded-[10px] border border-[#DCE3DF] bg-white p-8">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#9E2A2B]">
          Kode Status · 403
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[#172B25]">
          Akses Terbatas
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#77847E]">
          Halaman ini hanya dapat diakses oleh akun dengan wewenang Administrator unit toko.
        </p>
        <div className="mt-6 border-t border-[#EDF1EF] pt-5">
          <Link href="/" className={btn.primary}>
            Kembali ke Ruang Kerja
          </Link>
        </div>
      </div>
    </div>
  );
}
