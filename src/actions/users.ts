"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import type { ActionState } from "@/lib/utils";

const base = {
  name: z.string().trim().min(1, "Nama wajib diisi").max(255),
  email: z.email("Email tidak valid").trim().max(255),
};
const createSchema = z.object({ ...base, password: z.string().min(8, "Kata sandi minimal 8 karakter") });
const updateSchema = z.object({
  ...base,
  password: z.union([z.literal(""), z.string().min(8, "Kata sandi minimal 8 karakter")]),
});

export async function createEmployeeAction(_p: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = createSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, errors: z.flattenError(parsed.error).fieldErrors };
  const { name, email, password } = parsed.data;

  if (await prisma.user.findUnique({ where: { email } })) {
    return { ok: false, errors: { email: ["Email sudah digunakan."] } };
  }
  await prisma.user.create({
    data: { name, email, shopId: admin.shopId, role: "karyawan", password: await bcrypt.hash(password, 10) },
  });
  revalidatePath("/admin/users");
  redirect(`/admin/users?success=${encodeURIComponent("Akun karyawan berhasil ditambahkan.")}`);
}

export async function updateEmployeeAction(
  id: number,
  _p: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = updateSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, errors: z.flattenError(parsed.error).fieldErrors };
  const { name, email, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || user.shopId !== admin.shopId || user.role !== "karyawan") {
    return { ok: false, message: "Tidak diizinkan mengupdate user ini." };
  }
  const dup = await prisma.user.findFirst({ where: { email, NOT: { id } } });
  if (dup) return { ok: false, errors: { email: ["Email sudah digunakan."] } };

  await prisma.user.update({
    where: { id },
    data: { name, email, ...(password ? { password: await bcrypt.hash(password, 10) } : {}) },
  });
  revalidatePath("/admin/users");
  redirect(`/admin/users?success=${encodeURIComponent("Akun karyawan berhasil diperbarui.")}`);
}

export async function deleteEmployeeAction(id: number): Promise<void> {
  const admin = await requireAdmin();
  const res = await prisma.user.deleteMany({ where: { id, shopId: admin.shopId, role: "karyawan" } });
  revalidatePath("/admin/users");
  redirect(
    res.count
      ? `/admin/users?success=${encodeURIComponent("Akun karyawan berhasil dihapus.")}`
      : `/admin/users?error=${encodeURIComponent("Anda tidak berhak menghapus user ini.")}`,
  );
}
