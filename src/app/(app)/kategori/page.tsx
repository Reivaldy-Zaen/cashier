import type { Metadata } from "next";
import Link from "next/link";
import { deleteKategoriAction } from "@/actions/kategori";
import { EmptyState, Flash, PageHeader, sp, type SearchParams } from "@/components/layout-parts";
import { DeleteButton, btn } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Kategori" };

export default async function KategoriPage({ searchParams }: { searchParams: SearchParams }) {
  const session = await requireUser();
  const q = await searchParams;
  const search = sp(q.search)?.trim() ?? "";

  const [kategoris, productCounts] = await Promise.all([
    prisma.kategori.findMany({
      where: {
        shopId: session.shopId,
        ...(search
          ? {
              OR: [
                { kategori: { contains: search, mode: "insensitive" } },
                { description: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.groupBy({
      by: ["kategori"],
      where: { shopId: session.shopId },
      _count: { _all: true },
    }),
  ]);

  const countMap = new Map<string, number>();
  for (const row of productCounts) {
    if (row.kategori) countMap.set(row.kategori.toLowerCase(), row._count._all);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Taksonomi Katalog"
        title="Kategori"
        subtitle="Kelompokkan lini barang dagangan untuk mempermudah pencarian kasir dan analisis penjualan"
        className="mb-0"
        actions={
          <Link href="/kategori/new" className={btn.primary}>
            + Tambah Kategori
          </Link>
        }
      />

      <Flash success={sp(q.success)} error={sp(q.error)} />

      {/* Distinct Editorial 4/8 Directory Split */}
      <div className="grid gap-7 lg:grid-cols-12">
        {/* Left Column — Filter & Merchandising Note */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-[10px] border border-[#DCE3DF] bg-white p-5">
            <p className="editorial-overline mb-3">Filter Direktori</p>
            <form action="/kategori" method="get" className="space-y-2.5">
              <input
                name="search"
                defaultValue={search}
                placeholder="Cari nama atau deskripsi..."
                className="h-10 w-full rounded-[7px] border border-[#DCE3DF] bg-[#F6F8F7]/60 px-3.5 text-sm text-[#172B25] placeholder:text-[#77847E] outline-none transition-colors focus:border-[#079B68] focus:bg-white focus:ring-2 focus:ring-[#E7F5EF]"
              />
              <div className="flex gap-2">
                <button type="submit" className={`${btn.primary} flex-1`}>
                  Cari Kategori
                </button>
                {search && (
                  <Link href="/kategori" className={btn.secondary}>
                    Reset
                  </Link>
                )}
              </div>
            </form>

            <div className="mt-5 flex items-baseline justify-between border-t border-[#EDF1EF] pt-4 text-xs">
              <span className="text-[#77847E]">Kategori tercatat</span>
              <span className="font-mono text-sm font-semibold tabular-nums text-[#172B25]">
                {kategoris.length} grup
              </span>
            </div>
          </div>

          <div className="rounded-[10px] border border-[#C9E4D6] bg-[#E7F5EF]/65 p-5">
            <p className="editorial-overline text-[#063F32]">Konvensi Khusus</p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#172B25]">
              Kategori dengan nama <strong className="font-semibold text-[#063F32]">&quot;rokok&quot;</strong>{" "}
              secara otomatis mengaktifkan dukungan harga ganda (per bungkus &amp; eceran per batang) pada
              form produk dan kasir.
            </p>
          </div>
        </aside>

        {/* Right Column — Numbered Taxonomy Index */}
        <section className="lg:col-span-8">
          {kategoris.length === 0 ? (
            <EmptyState
              eyebrow="Direktori Kategori"
              title={search ? "Kategori tidak ditemukan" : "Belum ada kategori produk"}
              description={
                search
                  ? `Tidak ada kategori yang memuat kata kunci "${search}".`
                  : "Buat kategori pertama (misalnya: sembako, minuman, rokok) sebelum mendaftarkan produk."
              }
            >
              {search ? (
                <Link href="/kategori" className={btn.secondary}>
                  Tampilkan Semua
                </Link>
              ) : (
                <Link href="/kategori/new" className={btn.primary}>
                  Tambah Kategori Pertama
                </Link>
              )}
            </EmptyState>
          ) : (
            <div className="divide-y divide-[#EDF1EF] overflow-hidden rounded-[10px] border border-[#DCE3DF] bg-white">
              {kategoris.map((k, index) => {
                const ordinal = String(index + 1).padStart(2, "0");
                const skuCount = countMap.get(k.kategori.toLowerCase()) ?? 0;
                const isRokok = k.kategori.toLowerCase() === "rokok";

                return (
                  <div
                    key={k.id}
                    className="flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-[#F6F8F7]/65 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-4">
                      <span className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-[#77847E]">
                        {ordinal}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-semibold capitalize text-[#172B25]">
                            {k.kategori}
                          </h3>
                          <span className="rounded-[4px] bg-[#F0F4F2] px-2 py-0.5 font-mono text-[11px] text-[#77847E]">
                            {skuCount} SKU
                          </span>
                          {isRokok && (
                            <span className="rounded-[4px] bg-[#E7F5EF] px-2 py-0.5 text-[10.5px] font-semibold text-[#063F32]">
                              Multi-satuan aktif
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-[#77847E]">{k.description}</p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-end gap-2 pl-8 sm:pl-0">
                      <Link href={`/kategori/${k.id}/edit`} className={btn.subtle}>
                        Edit
                      </Link>
                      <DeleteButton
                        action={deleteKategoriAction.bind(null, k.id)}
                        confirmText={`Hapus kategori "${k.kategori}" dari daftar taksonomi toko?`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
