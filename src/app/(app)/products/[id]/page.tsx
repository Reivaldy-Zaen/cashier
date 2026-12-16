import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteProductAction } from "@/actions/products";
import { PageHeader } from "@/components/layout-parts";
import { DeleteButton, btn } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDateTime, formatRupiah } from "@/lib/utils";
import { isUuid } from "@/lib/validation";

export const metadata: Metadata = { title: "Detail Produk" };

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireUser();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const p = await prisma.product.findFirst({ where: { id, shopId: session.shopId } });
  if (!p) notFound();

  const rows: Array<{ label: string; value: string; mono?: boolean; capitalize?: boolean }> = [
    { label: "Kode Barang (SKU)", value: p.kodeBarang, mono: true },
    { label: "Kategori", value: p.kategori ?? "Tanpa kategori", capitalize: true },
    { label: "Stok Tersedia", value: `${p.stock} unit`, mono: true },
    ...(p.kategori === "rokok"
      ? [
          {
            label: "Harga per Bungkus",
            value: p.bungkus ? formatRupiah(p.hargaBungkus) : "Tidak dijual",
            mono: p.bungkus,
          },
          {
            label: "Harga per Batang",
            value: p.satuan ? formatRupiah(p.hargaSatuan) : "Tidak dijual",
            mono: p.satuan,
          },
        ]
      : [{ label: "Harga Jual", value: formatRupiah(p.harga), mono: true }]),
    { label: "Pertama Dicatat", value: formatDateTime(p.createdAt), mono: true },
    { label: "Pembaruan Terakhir", value: formatDateTime(p.updatedAt), mono: true },
  ];

  const monogram = p.nama
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] ?? "")
    .join("")
    .toUpperCase();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Lembar Spesifikasi SKU · ${p.kodeBarang}`}
        title={p.nama}
        subtitle={`Status inventaris saat ini: ${p.stock <= 0 ? "Stok habis" : p.stock <= 5 ? "Stok menipis" : "Siap dijual"}`}
        className="mb-0"
        actions={
          <>
            <Link href="/products" className={btn.secondary}>
              ← Kembali
            </Link>
            <Link href={`/products/${p.id}/edit`} className={btn.primary}>
              Edit Produk
            </Link>
            <DeleteButton
              action={deleteProductAction.bind(null, p.id)}
              confirmText={`Hapus produk "${p.nama}" (${p.kodeBarang}) secara permanen?`}
              compact={false}
            />
          </>
        }
      />

      <div className="grid max-w-4xl overflow-hidden rounded-[10px] border border-[#DCE3DF] bg-white md:grid-cols-[280px_1fr]">
        <div className="flex flex-col justify-between border-b border-[#EDF1EF] bg-[#F6F8F7] p-6 md:border-b-0 md:border-r">
          {p.gambar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={p.gambar}
              alt={p.nama}
              className="aspect-square w-full rounded-[8px] border border-[#DCE3DF] object-cover"
            />
          ) : (
            <div className="flex aspect-square w-full flex-col items-center justify-center rounded-[8px] border border-[#DCE3DF] bg-[#E7F5EF]/50 text-[#063F32]">
              <span className="font-mono text-2xl font-semibold tracking-wider">
                {monogram || "SKU"}
              </span>
              <span className="mt-1 text-[11px] text-[#77847E]">Tanpa foto produk</span>
            </div>
          )}

          <div className="mt-4 pt-3 border-t border-[#DCE3DF]/70">
            <p className="editorial-overline">Status Stok</p>
            <p
              className={`mt-1 font-mono text-lg font-semibold tabular-nums ${
                p.stock <= 5 ? "text-[#9E2A2B]" : "text-[#063F32]"
              }`}
            >
              {p.stock} unit
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-7">
          <p className="editorial-overline mb-4 text-[#075B45]">Rincian Inventaris</p>
          <dl className="divide-y divide-[#EDF1EF] border-y border-[#EDF1EF] text-sm">
            {rows.map((r) => (
              <div key={r.label} className="flex items-baseline justify-between gap-4 py-3.5">
                <dt className="text-[#77847E]">{r.label}</dt>
                <dd
                  className={`text-right font-medium text-[#172B25] ${
                    r.mono ? "font-mono tabular-nums" : ""
                  } ${r.capitalize ? "capitalize" : ""}`}
                >
                  {r.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
