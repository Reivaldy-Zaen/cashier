import type { Metadata } from "next";
import Link from "next/link";
import { createKategoriAction } from "@/actions/kategori";
import { KategoriForm } from "@/components/kategori-form";
import { PageHeader } from "@/components/layout-parts";
import { btn } from "@/components/ui";

export const metadata: Metadata = { title: "Tambah Kategori" };

export default function NewKategoriPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Taksonomi Katalog"
        title="Tambah Kategori"
        subtitle="Buat kelompok produk baru untuk pengaturan katalog inventaris"
        className="mb-0"
        actions={
          <Link href="/kategori" className={btn.secondary}>
            ← Kembali ke Kategori
          </Link>
        }
      />
      <KategoriForm action={createKategoriAction} />
    </div>
  );
}
