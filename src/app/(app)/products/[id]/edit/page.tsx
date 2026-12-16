import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { updateProductAction } from "@/actions/products";
import { PageHeader } from "@/components/layout-parts";
import { ProductForm } from "@/components/product-form";
import { btn } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getKategoriNames } from "@/lib/products";
import { isUuid } from "@/lib/validation";

export const metadata: Metadata = { title: "Edit Produk" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireUser();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const [product, kategoris] = await Promise.all([
    prisma.product.findFirst({ where: { id, shopId: session.shopId } }),
    getKategoriNames(session.shopId),
  ]);
  if (!product) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Pembaruan SKU · ${product.kodeBarang}`}
        title="Edit Produk"
        subtitle={product.nama}
        className="mb-0"
        actions={
          <Link href="/products" className={btn.secondary}>
            ← Kembali ke Produk
          </Link>
        }
      />
      <ProductForm
        action={updateProductAction.bind(null, id)}
        kategoris={kategoris}
        defaults={product}
      />
    </div>
  );
}
