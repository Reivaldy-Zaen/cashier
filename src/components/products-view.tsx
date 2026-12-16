"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteProductAction } from "@/actions/products";
import { CustomSelect } from "@/components/custom-select";
import { EmptyState } from "@/components/layout-parts";
import { DeleteButton, btn } from "@/components/ui";
import { cn, formatRupiah } from "@/lib/utils";

export interface ProductListItem {
  id: string;
  nama: string;
  kodeBarang: string;
  kategori: string | null;
  stock: number;
  gambar: string | null;
  harga: number | null;
  bungkus: boolean;
  satuan: boolean;
  hargaBungkus: number | null;
  hargaSatuan: number | null;
  displayPrice: number;
}

function StockIndicator({ stock }: { stock: number }) {
  if (stock <= 0) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-[5px] border border-[#F1CFCD] bg-[#FDF3F2] px-2 py-0.5 font-mono text-xs font-medium tabular-nums text-[#9E2A2B]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#9E2A2B]" />
        Habis (0)
      </span>
    );
  }
  if (stock <= 5) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-[5px] border border-[#ECD9B8] bg-[#FBF6EE] px-2 py-0.5 font-mono text-xs font-medium tabular-nums text-[#8A5A14]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#8A5A14]" />
        Menipis ({stock})
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium tabular-nums text-[#172B25]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#079B68]" />
      {stock} unit
    </span>
  );
}

function ProductMonogram({ name }: { name: string }) {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] ?? "")
    .join("")
    .toUpperCase();
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#EDF2EF] font-mono text-xs font-semibold tracking-wider text-[#075B45]">
      {letters || "PR"}
    </div>
  );
}

export function ProductsWorkspace({
  products,
  kategoris,
  initialSearch,
  initialKategori,
}: {
  products: ProductListItem[];
  kategoris: string[];
  initialSearch: string;
  initialKategori: string;
}) {
  const router = useRouter();
  const [searchValue, setSearchValue] = useState(initialSearch);
  const [kategoriValue, setKategoriValue] = useState(initialKategori);
  const [viewMode, setViewMode] = useState<"ledger" | "grid">("ledger");
  const [pending, startTransition] = useTransition();

  function applyFilter(nextSearch: string, nextKategori: string) {
    startTransition(() => {
      const params = new URLSearchParams();
      if (nextSearch.trim()) params.set("search", nextSearch.trim());
      if (nextKategori) params.set("kategori_filter", nextKategori);
      const qs = params.toString();
      router.push(qs ? `/products?${qs}` : "/products");
    });
  }

  function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    applyFilter(searchValue, kategoriValue);
  }

  const hasFilter = Boolean(initialSearch || initialKategori);

  return (
    <div className="space-y-5">
      {/* Filter & View Switcher Toolbar */}
      <div className="flex flex-col gap-3 rounded-[10px] border border-[#DCE3DF] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <form
          onSubmit={handleFormSubmit}
          action="/products"
          method="get"
          className="flex flex-1 flex-wrap items-center gap-2.5"
        >
          <div className="relative min-w-[220px] flex-1">
            <input
              name="search"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Cari nama produk, kode SKU, harga, atau jumlah stok..."
              className="h-10 w-full rounded-[7px] border border-[#DCE3DF] bg-[#F6F8F7]/60 px-3.5 text-sm text-[#172B25] placeholder:text-[#77847E] outline-none transition-colors focus:border-[#079B68] focus:bg-white focus:ring-2 focus:ring-[#E7F5EF]"
            />
          </div>

          <CustomSelect
            name="kategori_filter"
            ariaLabel="Filter berdasarkan kategori"
            value={kategoriValue}
            onChange={(val) => {
              setKategoriValue(val);
              applyFilter(searchValue, val);
            }}
            capitalize
            className="w-48"
            options={[
              { value: "", label: "Semua Kategori" },
              ...kategoris.map((k) => ({ value: k, label: k })),
            ]}
          />

          <button type="submit" disabled={pending} className={btn.primary}>
            {pending ? "Mencari..." : "Cari"}
          </button>

          {hasFilter && (
            <Link
              href="/products"
              onClick={() => {
                setSearchValue("");
                setKategoriValue("");
              }}
              className={btn.secondary}
            >
              Reset
            </Link>
          )}
        </form>

        {/* View Mode Switcher */}
        <div
          role="group"
          aria-label="Mode tampilan inventaris"
          className="inline-flex self-start rounded-[7px] border border-[#DCE3DF] bg-[#F6F8F7] p-0.5 lg:self-auto"
        >
          <button
            type="button"
            onClick={() => setViewMode("ledger")}
            className={cn(
              "rounded-[5px] px-3 py-1.5 text-xs font-medium transition-colors",
              viewMode === "ledger"
                ? "bg-white text-[#063F32] shadow-[0_1px_2px_rgba(6,63,50,0.08)]"
                : "text-[#77847E] hover:text-[#172B25]",
            )}
          >
            Daftar Inventaris
          </button>
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={cn(
              "rounded-[5px] px-3 py-1.5 text-xs font-medium transition-colors",
              viewMode === "grid"
                ? "bg-white text-[#063F32] shadow-[0_1px_2px_rgba(6,63,50,0.08)]"
                : "text-[#77847E] hover:text-[#172B25]",
            )}
          >
            Katalog Visual
          </button>
        </div>
      </div>

      {/* Category Quick Filter Rail */}
      {kategoris.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => {
              setKategoriValue("");
              applyFilter(searchValue, "");
            }}
            className={cn(
              "press-feedback shrink-0 rounded-[6px] px-3 py-1.5 text-xs font-medium transition-colors",
              kategoriValue === ""
                ? "bg-[#063F32] text-white"
                : "border border-[#DCE3DF] bg-white text-[#77847E] hover:border-[#B8C5BE] hover:text-[#172B25]",
            )}
          >
            Semua
          </button>
          {kategoris.map((k) => {
            const active = kategoriValue === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setKategoriValue(k);
                  applyFilter(searchValue, k);
                }}
                className={cn(
                  "press-feedback shrink-0 rounded-[6px] px-3 py-1.5 text-xs font-medium capitalize transition-colors",
                  active
                    ? "bg-[#063F32] text-white"
                    : "border border-[#DCE3DF] bg-white text-[#77847E] hover:border-[#B8C5BE] hover:text-[#172B25]",
                )}
              >
                {k}
              </button>
            );
          })}
        </div>
      )}

      {/* Results Area */}
      {products.length === 0 ? (
        <EmptyState
          eyebrow="Inventaris Produk"
          title={hasFilter ? "Tidak ada produk yang cocok" : "Inventaris toko masih kosong"}
          description={
            hasFilter
              ? "Ubah kata kunci pencarian atau pilih kategori lain untuk melihat daftar SKU."
              : "Tambahkan produk pertama beserta stok dan harga jual untuk mulai bertransaksi di kasir."
          }
        >
          {hasFilter ? (
            <Link
              href="/products"
              onClick={() => {
                setSearchValue("");
                setKategoriValue("");
              }}
              className={btn.secondary}
            >
              Tampilkan Semua Produk
            </Link>
          ) : (
            <Link href="/products/new" className={btn.primary}>
              Tambah Produk Baru
            </Link>
          )}
        </EmptyState>
      ) : viewMode === "ledger" ? (
        /* Structured Inventory Ledger View */
        <div
          className={cn(
            "overflow-hidden rounded-[10px] border border-[#DCE3DF] bg-white transition-opacity duration-150",
            pending && "opacity-60",
          )}
        >
          {/* Desktop Ledger Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#DCE3DF] bg-[#F6F8F7] text-[11px] font-semibold uppercase tracking-[0.11em] text-[#77847E]">
                <tr>
                  <th className="px-5 py-3.5">Produk &amp; Kode SKU</th>
                  <th className="px-4 py-3.5">Kategori</th>
                  <th className="px-4 py-3.5">Skema Harga</th>
                  <th className="px-4 py-3.5">Ketersediaan</th>
                  <th className="px-5 py-3.5 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1EF]">
                {products.map((p) => {
                  const isRokok = p.kategori === "rokok";
                  return (
                    <tr key={p.id} className="group transition-colors hover:bg-[#F6F8F7]/65">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3.5">
                          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-[7px] border border-[#DCE3DF]">
                            {p.gambar ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={p.gambar} alt={p.nama} className="h-full w-full object-cover" />
                            ) : (
                              <ProductMonogram name={p.nama} />
                            )}
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/products/${p.id}`}
                              className="block truncate font-semibold text-[#172B25] group-hover:text-[#063F32] hover:underline"
                            >
                              {p.nama}
                            </Link>
                            <span className="font-mono text-xs text-[#77847E]">{p.kodeBarang}</span>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="inline-block rounded-[5px] bg-[#F0F4F2] px-2.5 py-1 text-xs font-medium capitalize text-[#172B25]">
                          {p.kategori ?? "Tanpa kategori"}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 font-mono tabular-nums">
                        {isRokok ? (
                          <div className="space-y-0.5 text-xs">
                            {p.bungkus && p.hargaBungkus != null && (
                              <p className="font-semibold text-[#172B25]">
                                {formatRupiah(p.hargaBungkus)}{" "}
                                <span className="font-sans font-normal text-[#77847E]">/ bks</span>
                              </p>
                            )}
                            {p.satuan && p.hargaSatuan != null && (
                              <p className="text-[#77847E]">
                                {formatRupiah(p.hargaSatuan)}{" "}
                                <span className="font-sans">/ btg</span>
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="font-semibold text-[#172B25]">
                            {formatRupiah(p.displayPrice)}
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        <StockIndicator stock={p.stock} />
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <Link href={`/products/${p.id}`} className={btn.subtle}>
                            Detail
                          </Link>
                          <Link href={`/products/${p.id}/edit`} className={btn.subtle}>
                            Edit
                          </Link>
                          <DeleteButton
                            action={deleteProductAction.bind(null, p.id)}
                            confirmText={`Hapus produk "${p.nama}" (${p.kodeBarang}) dari daftar inventaris?`}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Responsive Structured Rows */}
          <ul className="divide-y divide-[#EDF1EF] md:hidden">
            {products.map((p) => (
              <li key={p.id} className="space-y-3 p-4">
                <div className="flex items-start gap-3">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-[7px] border border-[#DCE3DF]">
                    {p.gambar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.gambar} alt={p.nama} className="h-full w-full object-cover" />
                    ) : (
                      <ProductMonogram name={p.nama} />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-[#77847E]">{p.kodeBarang}</span>
                      <span className="rounded bg-[#F0F4F2] px-2 py-0.5 text-[11px] font-medium capitalize text-[#172B25]">
                        {p.kategori}
                      </span>
                    </div>
                    <Link href={`/products/${p.id}`} className="mt-0.5 block font-semibold text-[#172B25]">
                      {p.nama}
                    </Link>
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-sm font-semibold tabular-nums text-[#063F32]">
                        {formatRupiah(p.displayPrice)}
                        {p.kategori === "rokok" && p.bungkus ? " / bks" : ""}
                      </span>
                      <StockIndicator stock={p.stock} />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-[#EDF1EF] pt-2.5">
                  <Link href={`/products/${p.id}`} className={btn.subtle}>
                    Detail
                  </Link>
                  <Link href={`/products/${p.id}/edit`} className={btn.subtle}>
                    Edit
                  </Link>
                  <DeleteButton
                    action={deleteProductAction.bind(null, p.id)}
                    confirmText={`Hapus produk "${p.nama}" dari inventaris?`}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        /* Secondary Compact Visual Catalog Grid */
        <div
          className={cn(
            "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 transition-opacity duration-150",
            pending && "opacity-60",
          )}
        >
          {products.map((p) => (
            <article
              key={p.id}
              className="flex flex-col overflow-hidden rounded-[10px] border border-[#DCE3DF] bg-white transition-colors hover:border-[#B8C5BE]"
            >
              <div className="relative h-40 w-full border-b border-[#EDF1EF]">
                {p.gambar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.gambar} alt={p.nama} className="h-full w-full object-cover" />
                ) : (
                  <ProductMonogram name={p.nama} />
                )}
                <span className="absolute left-3 top-3 rounded-[5px] bg-white/95 px-2 py-0.5 font-mono text-[11px] font-medium text-[#172B25] backdrop-blur-sm">
                  {p.kodeBarang}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#77847E]">
                    {p.kategori ?? "-"}
                  </span>
                  <StockIndicator stock={p.stock} />
                </div>

                <Link href={`/products/${p.id}`} className="font-semibold text-[#172B25] hover:text-[#063F32]">
                  {p.nama}
                </Link>

                <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#063F32]">
                  {formatRupiah(p.displayPrice)}
                  {p.kategori === "rokok" && p.bungkus ? (
                    <span className="font-sans text-xs font-normal text-[#77847E]"> / bks</span>
                  ) : null}
                </p>

                <div className="mt-auto flex items-center justify-end gap-2 border-t border-[#EDF1EF] pt-3.5 mt-4">
                  <Link href={`/products/${p.id}`} className={btn.subtle}>
                    Detail
                  </Link>
                  <Link href={`/products/${p.id}/edit`} className={btn.subtle}>
                    Edit
                  </Link>
                  <DeleteButton
                    action={deleteProductAction.bind(null, p.id)}
                    confirmText={`Hapus produk "${p.nama}"?`}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
