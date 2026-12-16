import type { Metadata } from "next";
import Link from "next/link";
import { createProductAction } from "@/actions/products";
import { PageHeader } from "@/components/layout-parts";
import { ProductForm } from "@/components/product-form";
import { btn } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getKategoriNames, uniqueKodeBarang } from "@/lib/products";

export const metadata: Metadata = { title: "Tambah Produk" };

export default async function NewProductPage() {
  const session = await requireUser();
  const [kategoris, kodeBarang] = await Promise.all([
    getKategoriNames(session.shopId),
    uniqueKodeBarang(session.shopId),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Manajemen Inventaris"
        title="Tambah Produk Baru"
        subtitle="Daftarkan SKU baru ke katalog inventaris dan terminal kasir"
        className="mb-0"
        actions={
          <Link href="/products" className={btn.secondary}>
            ← Kembali ke Produk
          </Link>
        }
      />
      <ProductForm
        action={createProductAction}
        kategoris={kategoris}
        defaults={{
          nama: "",
          stock: 0,
          kodeBarang,
          kategori: null,
          bungkus: false,
          satuan: false,
          harga: null,
          hargaBungkus: null,
          hargaSatuan: null,
          gambar: null,
        }}
      />
    </div>
  );
}
