import type { Metadata } from "next";
import Link from "next/link";
import { CustomSelect } from "@/components/custom-select";
import { EmptyState, Flash, PageHeader, sp, type SearchParams } from "@/components/layout-parts";
import { btn } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDateTime, formatRupiah } from "@/lib/utils";

export const metadata: Metadata = { title: "Riwayat Transaksi" };

const PER_PAGE = 10;

const METHOD_LABELS: Record<string, string> = {
  cash: "Tunai",
  transfer: "Transfer",
  qris: "QRIS",
};

export default async function HistoryPage({ searchParams }: { searchParams: SearchParams }) {
  const session = await requireUser();
  const q = await searchParams;
  const date = sp(q.date_filter) ?? "";
  const method = sp(q.payment_method_filter) ?? "";
  const page = Math.max(1, Number.parseInt(sp(q.page) ?? "1", 10) || 1);

  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date);
  const where = {
    shopId: session.shopId,
    ...(validDate
      ? {
          createdAt: {
            gte: new Date(`${date}T00:00:00+07:00`),
            lt: new Date(new Date(`${date}T00:00:00+07:00`).getTime() + 86_400_000),
          },
        }
      : {}),
    ...(method ? { paymentMethod: method } : {}),
  };

  const [total, transactions] = await Promise.all([
    prisma.transaction.count({ where }),
    prisma.transaction.findMany({
      where,
      include: { _count: { select: { items: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    }),
  ]);

  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const link = (p: number) =>
    `?${new URLSearchParams({
      date_filter: date,
      payment_method_filter: method,
      page: String(p),
    }).toString()}`;

  const pageSubtotal = transactions.reduce((sum, t) => sum + Number(t.totalAmount), 0);
  const hasFilter = Boolean(date || method);
  const startRow = total === 0 ? 0 : (page - 1) * PER_PAGE + 1;
  const endRow = Math.min(total, page * PER_PAGE);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Jurnal Audit Penjualan"
        title="Riwayat Transaksi"
        subtitle="Telusuri arsip nota, metode pembayaran, dan rincian transaksi yang telah selesai"
        className="mb-0"
        actions={
          <Link href="/pos" className={btn.primary}>
            + Transaksi Baru
          </Link>
        }
      />

      <Flash error={sp(q.error)} />

      {/* Audit Filter Bar & Summary */}
      <div className="flex flex-col justify-between gap-4 rounded-[10px] border border-[#DCE3DF] bg-white p-4 lg:flex-row lg:items-center">
        <form action="/transactions/history" method="get" className="flex flex-wrap items-center gap-2.5">
          <div>
            <label htmlFor="date_filter" className="sr-only">
              Filter tanggal
            </label>
            <input
              id="date_filter"
              type="date"
              name="date_filter"
              defaultValue={date}
              className="h-10 rounded-[7px] border border-[#DCE3DF] bg-[#F6F8F7]/60 px-3.5 font-mono text-xs text-[#172B25] outline-none transition-colors focus:border-[#079B68] focus:bg-white focus:ring-2 focus:ring-[#E7F5EF]"
            />
          </div>

          <CustomSelect
            name="payment_method_filter"
            defaultValue={method}
            ariaLabel="Filter metode pembayaran"
            className="w-44"
            options={[
              { value: "", label: "Semua Metode" },
              { value: "cash", label: "Tunai (Cash)" },
              { value: "transfer", label: "Transfer" },
              { value: "qris", label: "QRIS" },
            ]}
          />

          <button type="submit" className={btn.primary}>
            Filter Jurnal
          </button>

          {hasFilter && (
            <Link href="/transactions/history" className={btn.secondary}>
              Reset
            </Link>
          )}
        </form>

        <div className="flex flex-wrap items-center gap-4 border-t border-[#EDF1EF] pt-3 text-xs lg:border-t-0 lg:pt-0">
          <div>
            <span className="text-[#77847E]">Arsip cocok: </span>
            <span className="font-mono font-semibold tabular-nums text-[#172B25]">
              {total} nota
            </span>
          </div>
          {transactions.length > 0 && (
            <div className="border-l border-[#DCE3DF] pl-4">
              <span className="text-[#77847E]">Nilai halaman ini: </span>
              <span className="font-mono font-semibold tabular-nums text-[#063F32]">
                {formatRupiah(pageSubtotal)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Transaction Audit Table */}
      {transactions.length === 0 ? (
        <EmptyState
          eyebrow="Arsip Transaksi"
          title={hasFilter ? "Tidak ada transaksi pada filter ini" : "Belum ada riwayat transaksi"}
          description={
            hasFilter
              ? "Coba pilih tanggal lain atau tampilkan seluruh metode pembayaran."
              : "Setiap pembayaran yang diselesaikan melalui menu Transaksi akan tercatat otomatis di sini."
          }
        >
          {hasFilter ? (
            <Link href="/transactions/history" className={btn.secondary}>
              Reset Filter
            </Link>
          ) : (
            <Link href="/pos" className={btn.primary}>
              Mulai Transaksi Pertama
            </Link>
          )}
        </EmptyState>
      ) : (
        <div className="overflow-hidden rounded-[10px] border border-[#DCE3DF] bg-white">
          {/* Desktop Audit Ledger */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#DCE3DF] bg-[#F6F8F7] text-[11px] font-semibold uppercase tracking-[0.11em] text-[#77847E]">
                <tr>
                  <th className="px-5 py-3.5">Nomor Invoice</th>
                  <th className="px-4 py-3.5">Waktu Pencatatan</th>
                  <th className="px-4 py-3.5">Muatan</th>
                  <th className="px-4 py-3.5">Metode</th>
                  <th className="px-4 py-3.5 text-right">Total Tagihan</th>
                  <th className="px-4 py-3.5 text-right">Diterima</th>
                  <th className="px-4 py-3.5 text-right">Kembali</th>
                  <th className="px-5 py-3.5 text-right">Arsip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1EF]">
                {transactions.map((t) => (
                  <tr key={t.id} className="transition-colors hover:bg-[#F6F8F7]/65">
                    <td className="px-5 py-3.5">
                      <Link
                        href={`/transactions/${t.id}/nota`}
                        className="font-mono text-xs font-semibold text-[#063F32] hover:underline"
                      >
                        {t.invoiceNumber}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-[#77847E]">
                      {formatDateTime(t.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-[#172B25]">
                      {t._count.items} baris
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-block rounded-[4px] bg-[#E7F5EF] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#063F32]">
                        {METHOD_LABELS[t.paymentMethod] ?? t.paymentMethod}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-semibold tabular-nums text-[#172B25]">
                      {formatRupiah(t.totalAmount.toString())}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-[#77847E]">
                      {formatRupiah(t.paymentAmount.toString())}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-[#77847E]">
                      {formatRupiah(t.changeAmount.toString())}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link href={`/transactions/${t.id}/nota`} className={btn.subtle}>
                        Lihat Nota
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Responsive Journal Cards */}
          <ul className="divide-y divide-[#EDF1EF] md:hidden">
            {transactions.map((t) => (
              <li key={t.id} className="space-y-2.5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#063F32]">
                    {t.invoiceNumber}
                  </span>
                  <span className="rounded-[4px] bg-[#E7F5EF] px-2 py-0.5 text-[10.5px] font-semibold uppercase text-[#063F32]">
                    {METHOD_LABELS[t.paymentMethod] ?? t.paymentMethod}
                  </span>
                </div>

                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-xs text-[#77847E]">
                    {formatDateTime(t.createdAt)} · {t._count.items} item
                  </span>
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#172B25]">
                    {formatRupiah(t.totalAmount.toString())}
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-[#EDF1EF] pt-2 text-xs text-[#77847E]">
                  <span className="font-mono">
                    Bayar {formatRupiah(t.paymentAmount.toString())} · Kembali{" "}
                    {formatRupiah(t.changeAmount.toString())}
                  </span>
                  <Link href={`/transactions/${t.id}/nota`} className={btn.subtle}>
                    Nota →
                  </Link>
                </div>
              </li>
            ))}
          </ul>

          {/* Table Footer Pagination */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-[#DCE3DF] bg-[#F6F8F7]/65 px-5 py-3.5 text-xs sm:flex-row">
            <span className="text-[#77847E]">
              Menampilkan <strong className="font-mono text-[#172B25]">{startRow}–{endRow}</strong> dari{" "}
              <strong className="font-mono text-[#172B25]">{total}</strong> transaksi
            </span>

            {pages > 1 && (
              <div className="flex items-center gap-2">
                {page > 1 ? (
                  <Link href={link(page - 1)} className={btn.subtle}>
                    ← Sebelumnya
                  </Link>
                ) : (
                  <span className="px-2.5 py-1 text-[#77847E]/50">← Sebelumnya</span>
                )}
                <span className="rounded-[5px] border border-[#DCE3DF] bg-white px-2.5 py-1 font-mono font-medium text-[#172B25]">
                  {page} / {pages}
                </span>
                {page < pages ? (
                  <Link href={link(page + 1)} className={btn.subtle}>
                    Berikutnya →
                  </Link>
                ) : (
                  <span className="px-2.5 py-1 text-[#77847E]/50">Berikutnya →</span>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
