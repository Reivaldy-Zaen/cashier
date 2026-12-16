import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/print-button";
import { btn } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDateTime, formatRupiah } from "@/lib/utils";

export const metadata: Metadata = { title: "Nota" };

export default async function NotaPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireUser();
  const { id } = await params;
  const trxId = Number.parseInt(id, 10);
  if (!Number.isInteger(trxId)) notFound();

  const t = await prisma.transaction.findFirst({
    where: { id: trxId, shopId: session.shopId },
    include: { items: { orderBy: { id: "asc" } } },
  });
  if (!t) notFound();

  const totalUnits = t.items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-6 py-4 print:max-w-none print:py-0">
      {/* Status Banner — Screen Only */}
      <div className="w-full rounded-[9px] border border-[#B9DFC9] bg-[#E7F5EF] px-4 py-3 text-center print:hidden">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#063F32]">
          Bukti Transaksi Sah
        </p>
        <p className="mt-0.5 text-xs text-[#075B45]">
          Pembayaran telah tercatat pada jurnal penjualan toko.
        </p>
      </div>

      {/* Tactile Editorial Paper Receipt */}
      <article className="w-full overflow-hidden rounded-[10px] border border-[#DCE3DF] bg-white shadow-[0_12px_32px_-12px_rgba(6,63,50,0.12)] print:rounded-none print:border-0 print:shadow-none">
        <div className="h-1.5 w-full bg-[#063F32] print:hidden" />

        <div className="p-6 font-mono text-xs text-[#172B25] sm:p-7 print:p-2 print:text-black">
          <div className="pb-4 text-center">
            <p className="font-sans text-base font-bold tracking-[0.08em] text-[#063F32] print:text-black">
              KASIR TOKO
            </p>
            <p className="mt-0.5 text-[11px] text-[#77847E] print:text-black">
              KODE UNIT: {session.shopId}
            </p>
          </div>

          <div className="space-y-1 border-y border-dashed border-[#B8C5BE] py-3 text-[11.5px]">
            <div className="flex justify-between gap-2">
              <span className="text-[#77847E] print:text-black">NO. NOTA</span>
              <span className="font-semibold">{t.invoiceNumber}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#77847E] print:text-black">TANGGAL</span>
              <span>{formatDateTime(t.createdAt)}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#77847E] print:text-black">KASIR</span>
              <span>{session.name}</span>
            </div>
          </div>

          {/* Receipt Items */}
          <table className="my-3 w-full">
            <tbody className="divide-y divide-[#EDF1EF] print:divide-none">
              {t.items.map((i) => (
                <tr key={i.id} className="align-top">
                  <td className="py-2 pr-3">
                    <span className="block font-semibold text-[#172B25] print:text-black">
                      {i.productName}
                    </span>
                    <span className="text-[11px] text-[#77847E] print:text-black">
                      {i.quantity} × {formatRupiah(i.price.toString())}
                    </span>
                  </td>
                  <td className="py-2 text-right font-semibold tabular-nums">
                    {formatRupiah(i.subtotal.toString())}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals Block */}
          <div className="space-y-1.5 border-t border-dashed border-[#B8C5BE] pt-3 tabular-nums">
            <div className="flex justify-between text-[11px] text-[#77847E] print:text-black">
              <span>TOTAL KUANTITAS</span>
              <span>{totalUnits} item</span>
            </div>
            <div className="flex justify-between pt-1 text-sm font-bold text-[#063F32] print:text-black">
              <span>TOTAL</span>
              <span>{formatRupiah(t.totalAmount.toString())}</span>
            </div>
            <div className="flex justify-between text-[11.5px]">
              <span className="uppercase text-[#77847E] print:text-black">
                BAYAR ({t.paymentMethod})
              </span>
              <span>{formatRupiah(t.paymentAmount.toString())}</span>
            </div>
            <div className="flex justify-between text-[11.5px]">
              <span className="text-[#77847E] print:text-black">KEMBALI</span>
              <span className="font-semibold">{formatRupiah(t.changeAmount.toString())}</span>
            </div>
          </div>

          <div className="mt-5 border-t border-[#EDF1EF] pt-4 text-center text-[11px] text-[#77847E] print:border-dashed print:border-black print:text-black">
            <p>Terima kasih atas kunjungan Anda.</p>
            <p className="mt-0.5">Simpan nota ini sebagai bukti transaksi.</p>
          </div>
        </div>
      </article>

      {/* Screen Navigation Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 print:hidden">
        <PrintButton />
        <Link href="/pos" className={btn.secondary}>
          Transaksi Baru
        </Link>
        <Link href="/transactions/history" className={btn.secondary}>
          Riwayat Transaksi
        </Link>
      </div>
    </div>
  );
}
