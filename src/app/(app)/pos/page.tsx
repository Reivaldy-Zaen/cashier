import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout-parts";
import { PosClient, type PosProduct } from "@/components/pos-client";
import { btn } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getKategoriNames } from "@/lib/products";

export const metadata: Metadata = { title: "Transaksi" };

export default async function PosPage() {
  const session = await requireUser();
  const [products, kategoris] = await Promise.all([
    prisma.product.findMany({
      where: { shopId: session.shopId },
      orderBy: { nama: "asc" },
      select: {
        id: true,
        nama: true,
        kategori: true,
        stock: true,
        gambar: true,
        harga: true,
        bungkus: true,
        satuan: true,
        hargaBungkus: true,
        hargaSatuan: true,
      },
    }),
    getKategoriNames(session.shopId),
  ]);
  const data: PosProduct[] = products;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Terminal Kasir · Operator ${session.name}`}
        title="Transaksi"
        subtitle="Ketuk produk untuk menambahkan ke nota aktif, lalu selesaikan pembayaran"
        className="mb-0"
        actions={
          <Link href="/transactions/history" className={btn.secondary}>
            Riwayat Nota
          </Link>
        }
      />
      <PosClient products={data} kategoris={kategoris} />
    </div>
  );
}
