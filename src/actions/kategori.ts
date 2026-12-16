"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import type { ActionState } from "@/lib/utils";

const kategoriSchema = z.object({
  kategori: z.string().trim().min(1, "Kategori wajib diisi").max(255),
  description: z.string().trim().min(1, "Description wajib diisi").max(255),
});

async function save(id: string | null, formData: FormData): Promise<ActionState> {
  const session = await requireUser();
  const parsed = kategoriSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, errors: z.flattenError(parsed.error).fieldErrors };

  const kategori = parsed.data.kategori.toLowerCase();
  const description = parsed.data.description.toLowerCase();

  const dup = await prisma.kategori.findFirst({
    where: { shopId: session.shopId, kategori, ...(id ? { NOT: { id } } : {}) },
  });
  if (dup) return { ok: false, errors: { kategori: ["Nama kategori ini sudah ada untuk akun Anda."] } };

  if (id) {
    const res = await prisma.kategori.updateMany({
      where: { id, shopId: session.shopId },
      data: { kategori, description },
    });
    if (res.count === 0) return { ok: false, message: "Kategori tidak ditemukan." };
  } else {
    await prisma.kategori.create({ data: { shopId: session.shopId, kategori, description } });
  }

  revalidatePath("/kategori");
  redirect(`/kategori?success=${encodeURIComponent(id ? "Kategori berhasil diperbarui!" : "Kategori berhasil ditambahkan!")}`);
}

export async function createKategoriAction(_p: ActionState, formData: FormData): Promise<ActionState> {
  return save(null, formData);
}

export async function updateKategoriAction(
  id: string,
  _p: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return save(z.uuid().parse(id), formData);
}

export async function deleteKategoriAction(id: string): Promise<void> {
  const session = await requireUser();
  await prisma.kategori.deleteMany({ where: { id: z.uuid().parse(id), shopId: session.shopId } });
  revalidatePath("/kategori");
  redirect(`/kategori?success=${encodeURIComponent("Kategori berhasil dihapus!")}`);
}
