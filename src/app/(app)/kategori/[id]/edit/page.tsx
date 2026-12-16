import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { updateKategoriAction } from "@/actions/kategori";
import { KategoriForm } from "@/components/kategori-form";
import { PageHeader } from "@/components/layout-parts";
import { btn } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isUuid } from "@/lib/validation";

export const metadata: Metadata = { title: "Edit Kategori" };

export default async function EditKategoriPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireUser();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const kategori = await prisma.kategori.findFirst({ where: { id, shopId: session.shopId } });
  if (!kategori) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Taksonomi Katalog"
        title="Edit Kategori"
        subtitle={`Memperbarui kategori "${kategori.kategori}"`}
        className="mb-0"
        actions={
          <Link href="/kategori" className={btn.secondary}>
            ← Kembali ke Kategori
          </Link>
        }
      />
      <KategoriForm action={updateKategoriAction.bind(null, id)} defaults={kategori} />
    </div>
  );
}
