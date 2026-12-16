import type { Metadata } from "next";
import Link from "next/link";
import { Flash, PageHeader, sp, type SearchParams } from "@/components/layout-parts";
import { ProductsWorkspace, type ProductListItem } from "@/components/products-view";
import { btn } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { displayPrice, getKategoriNames, searchProducts } from "@/lib/products";

export const metadata: Metadata = { title: "Produk" };

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const session = await requireUser();
  const q = await searchParams;
  const search = sp(q.search)?.trim() ?? "";
  const kategoriFilter = sp(q.kategori_filter) ?? "";

  const [products, kategoris] = await Promise.all([
    searchProducts(session.shopId, search, kategoriFilter),
    getKategoriNames(session.shopId),
  ]);

  const items: ProductListItem[] = products.map((p) => ({
    id: p.id,
    nama: p.nama,
    kodeBarang: p.kodeBarang,
    kategori: p.kategori,
    stock: p.stock,
    gambar: p.gambar,
    harga: p.harga,
    bungkus: p.bungkus,
    satuan: p.satuan,
    hargaBungkus: p.hargaBungkus,
    hargaSatuan: p.hargaSatuan,
    displayPrice: displayPrice(p),
  }));

  const healthyCount = items.filter((p) => p.stock > 5).length;
  const lowStockCount = items.filter((p) => p.stock <= 5).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Manajemen Inventaris"
        title="Produk"
        subtitle="Kelola daftar SKU, pantau ketersediaan stok, dan atur skema harga jual toko"
        className="mb-0"
        actions={
          <Link href="/products/new" className={btn.primary}>
            + Tambah Produk
          </Link>
        }
      />

      <Flash success={sp(q.success)} error={sp(q.error)} />

      {/* Inventory Health Summary Ribbon */}
      <section
        aria-label="Ringkasan stok inventaris"
        className="grid grid-cols-1 divide-y divide-[#EDF1EF] overflow-hidden rounded-[10px] border border-[#DCE3DF] bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0"
      >
        <div className="px-5 py-4">
          <p className="editorial-overline">SKU Ditampilkan</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#172B25]">
            {items.length}{" "}
            <span className="font-sans text-xs font-normal text-[#77847E]">produk</span>
          </p>
        </div>

        <div className="px-5 py-4">
          <p className="editorial-overline">Stok Aman (&gt; 5)</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#075B45]">
            {healthyCount}{" "}
            <span className="font-sans text-xs font-normal text-[#77847E]">SKU siap jual</span>
          </p>
        </div>

        <div className="px-5 py-4">
          <p className="editorial-overline">Perlu Perhatian (≤ 5)</p>
          <p
            className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${
              lowStockCount > 0 ? "text-[#9E2A2B]" : "text-[#172B25]"
            }`}
          >
            {lowStockCount}{" "}
            <span className="font-sans text-xs font-normal text-[#77847E]">
              {lowStockCount > 0 ? "menipis / habis" : "stok terkendali"}
            </span>
          </p>
        </div>
      </section>

      <ProductsWorkspace
        products={items}
        kategoris={kategoris}
        initialSearch={search}
        initialKategori={kategoriFilter}
      />
    </div>
  );
}
