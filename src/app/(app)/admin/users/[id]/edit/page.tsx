import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { updateEmployeeAction } from "@/actions/users";
import { EmployeeForm } from "@/components/employee-form";
import { PageHeader } from "@/components/layout-parts";
import { btn } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Edit Karyawan" };

export default async function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const userId = Number.parseInt(id, 10);
  if (!Number.isInteger(userId)) notFound();
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) notFound();
  if (user.shopId !== admin.shopId || user.role !== "karyawan") {
    redirect(`/admin/users?error=${encodeURIComponent("Tidak diizinkan mengedit user ini.")}`);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Manajemen Staf & Hak Akses"
        title="Edit Karyawan"
        subtitle={`Memperbarui data akun ${user.name}`}
        className="mb-0"
        actions={
          <Link href="/admin/users" className={btn.secondary}>
            ← Kembali ke Karyawan
          </Link>
        }
      />
      <EmployeeForm
        action={updateEmployeeAction.bind(null, userId)}
        defaults={{ name: user.name, email: user.email }}
      />
    </div>
  );
}
