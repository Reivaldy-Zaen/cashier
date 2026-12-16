import type { Metadata } from "next";
import Link from "next/link";
import { deleteEmployeeAction } from "@/actions/users";
import { EmptyState, Flash, PageHeader, sp, type SearchParams } from "@/components/layout-parts";
import { DeleteButton, btn } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Karyawan" };

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "KR";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default async function UsersPage({ searchParams }: { searchParams: SearchParams }) {
  const admin = await requireAdmin();
  const q = await searchParams;
  const employees = await prisma.user.findMany({
    where: { role: "karyawan", shopId: admin.shopId },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, email: true, createdAt: true },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Manajemen Staf & Hak Akses"
        title="Karyawan"
        subtitle={`Kelola akun operator kasir yang terhubung dengan unit toko ${admin.shopId}`}
        className="mb-0"
        actions={
          <Link href="/admin/users/new" className={btn.primary}>
            + Tambah Karyawan
          </Link>
        }
      />

      <Flash success={sp(q.success)} error={sp(q.error)} />

      <div className="grid gap-7 lg:grid-cols-12">
        {/* Left Governance Panel */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="overflow-hidden rounded-[10px] border border-[#DCE3DF] bg-white">
            <div className="bg-[#063F32] p-5 text-white">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#E7F5EF]/65">
                Identitas Unit Toko
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold tracking-tight">{admin.shopId}</p>
              <p className="mt-1 text-xs text-[#E7F5EF]/75">Admin utama: {admin.name}</p>
            </div>

            <div className="space-y-3 p-5 text-xs">
              <div className="flex items-baseline justify-between border-b border-[#EDF1EF] pb-3">
                <span className="text-[#77847E]">Akun karyawan aktif</span>
                <span className="font-mono text-sm font-semibold tabular-nums text-[#172B25]">
                  {employees.length} staf
                </span>
              </div>

              <div>
                <p className="font-semibold text-[#172B25]">Cakupan Akses Karyawan</p>
                <ul className="mt-2 space-y-1.5 text-[#77847E]">
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#079B68]" />
                    <span>Operasional Kasir &amp; Riwayat Nota</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#079B68]" />
                    <span>Pengelolaan Produk &amp; Kategori</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#DCE3DF]" />
                    <span>Manajemen Karyawan khusus Admin</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Staff Roster */}
        <section className="lg:col-span-8">
          {employees.length === 0 ? (
            <EmptyState
              eyebrow="Daftar Personel"
              title="Belum ada akun karyawan terdaftar"
              description="Tambahkan akun untuk staf kasir agar operasional transaksi harian memiliki pencatatan operator yang terpisah."
            >
              <Link href="/admin/users/new" className={btn.primary}>
                Daftarkan Karyawan Pertama
              </Link>
            </EmptyState>
          ) : (
            <div className="divide-y divide-[#EDF1EF] overflow-hidden rounded-[10px] border border-[#DCE3DF] bg-white">
              {employees.map((u) => (
                <div
                  key={u.id}
                  className="flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-[#F6F8F7]/65 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] border border-[#C9E4D6] bg-[#E7F5EF] font-mono text-xs font-semibold text-[#063F32]">
                      {initials(u.name)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-base font-semibold text-[#172B25]">{u.name}</h3>
                        <span className="rounded-[4px] bg-[#F0F4F2] px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#075B45]">
                          Karyawan
                        </span>
                      </div>
                      <p className="mt-0.5 truncate font-mono text-xs text-[#77847E]">{u.email}</p>
                      <p className="mt-0.5 text-[11px] text-[#77847E]">
                        Terdaftar {formatDateTime(u.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-end gap-2">
                    <Link href={`/admin/users/${u.id}/edit`} className={btn.subtle}>
                      Edit
                    </Link>
                    <DeleteButton
                      action={deleteEmployeeAction.bind(null, u.id)}
                      confirmText={`Cabut akses dan hapus akun karyawan "${u.name}" (${u.email})?`}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
