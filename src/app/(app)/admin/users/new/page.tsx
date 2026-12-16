import type { Metadata } from "next";
import Link from "next/link";
import { createEmployeeAction } from "@/actions/users";
import { EmployeeForm } from "@/components/employee-form";
import { PageHeader } from "@/components/layout-parts";
import { btn } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Tambah Karyawan" };

export default async function NewUserPage() {
  await requireAdmin();
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Manajemen Staf & Hak Akses"
        title="Tambah Karyawan"
        subtitle="Buat kredensial baru untuk operator kasir toko Anda"
        className="mb-0"
        actions={
          <Link href="/admin/users" className={btn.secondary}>
            ← Kembali ke Karyawan
          </Link>
        }
      />
      <EmployeeForm action={createEmployeeAction} />
    </div>
  );
}
