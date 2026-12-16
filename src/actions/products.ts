"use server";

import { del, put } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { digitsOnly, type ActionState } from "@/lib/utils";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png"];

const optionalPrice = z
  .string()
  .transform((v) => (v === "" ? null : Number.parseInt(v, 10)))
  .pipe(z.number().int().min(0).nullable());

const productSchema = z
  .object({
    nama: z.string().trim().min(1, "Nama wajib diisi").max(255),
    stock: z.coerce.number({ error: "Stok harus berupa angka" }).int().min(0, "Stok minimal 0"),
    kodeBarang: z.string().trim().min(1, "Kode barang wajib diisi").max(255),
    kategori: z.string().trim().min(1, "Kategori wajib diisi").max(255),
    bungkus: z.boolean(),
    satuan: z.boolean(),
    harga: optionalPrice,
    hargaBungkus: optionalPrice,
    hargaSatuan: optionalPrice,
  })
  .superRefine((d, ctx) => {
    if (d.kategori !== "rokok") {
      if (d.harga === null) ctx.addIssue({ code: "custom", path: ["harga"], message: "Harga wajib diisi untuk kategori ini." });
      return;
    }
    if (!d.bungkus && !d.satuan) {
      ctx.addIssue({ code: "custom", path: ["bungkus"], message: "Pilih minimal satu opsi penjualan untuk rokok." });
    }
    if (d.bungkus && d.hargaBungkus === null) {
      ctx.addIssue({ code: "custom", path: ["hargaBungkus"], message: "Harga per bungkus wajib diisi jika opsi jual per bungkus dipilih untuk rokok." });
    }
    if (d.satuan && d.hargaSatuan === null) {
      ctx.addIssue({ code: "custom", path: ["hargaSatuan"], message: "Harga per batang wajib diisi jika opsi jual per batang dipilih untuk rokok." });
    }
    if (d.satuan && !d.bungkus) {
      ctx.addIssue({ code: "custom", path: ["hargaSatuan"], message: "Harga satuan hanya valid jika opsi jual per bungkus juga dipilih untuk kategori rokok." });
    }
  });

function readForm(formData: FormData) {
  return {
    nama: String(formData.get("nama") ?? ""),
    stock: String(formData.get("stock") ?? ""),
    kodeBarang: String(formData.get("kodeBarang") ?? ""),
    kategori: String(formData.get("kategori") ?? ""),
    bungkus: formData.get("bungkus") === "on",
    satuan: formData.get("satuan") === "on",
    harga: digitsOnly(formData.get("harga")),
    hargaBungkus: digitsOnly(formData.get("hargaBungkus")),
    hargaSatuan: digitsOnly(formData.get("hargaSatuan")),
  };
}

function getImage(formData: FormData): File | null {
  const f = formData.get("gambar");
  return f instanceof File && f.size > 0 ? f : null;
}

async function uploadImage(file: File, shopId: string): Promise<string> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error("Upload gambar belum dikonfigurasi (BLOB_READ_WRITE_TOKEN kosong).");
  }
  const ext = file.type === "image/png" ? "png" : "jpg";
  const blob = await put(`products/${shopId}/${crypto.randomUUID()}.${ext}`, file, {
    access: "public",
    contentType: file.type,
  });
  return blob.url;
}

async function removeImage(url: string | null): Promise<void> {
  if (!url || !url.startsWith("https://") || !process.env.BLOB_READ_WRITE_TOKEN) return;
  try {
    await del(url);
  } catch (e: unknown) {
    console.error("Failed to delete blob", e);
  }
}

async function saveProduct(id: string | null, formData: FormData): Promise<ActionState> {
  const session = await requireUser();
  const parsed = productSchema.safeParse(readForm(formData));
  if (!parsed.success) return { ok: false, errors: z.flattenError(parsed.error).fieldErrors };
  const d = parsed.data;

  const image = getImage(formData);
  if (image) {
    if (!IMAGE_TYPES.includes(image.type)) return { ok: false, errors: { gambar: ["Gambar harus berformat jpg, jpeg, atau png."] } };
    if (image.size > MAX_IMAGE_BYTES) return { ok: false, errors: { gambar: ["Ukuran gambar maksimal 2MB."] } };
  }

  const kategoriExists = await prisma.kategori.findFirst({ where: { shopId: session.shopId, kategori: d.kategori } });
  if (!kategoriExists) return { ok: false, errors: { kategori: ["Kategori yang dipilih tidak valid."] } };

  const dup = await prisma.product.findFirst({
    where: { shopId: session.shopId, kodeBarang: d.kodeBarang, ...(id ? { NOT: { id } } : {}) },
  });
  if (dup) return { ok: false, errors: { kodeBarang: ["Kode barang ini sudah ada untuk akun Anda."] } };

  const existing = id ? await prisma.product.findFirst({ where: { id, shopId: session.shopId } }) : null;
  if (id && !existing) return { ok: false, message: "Produk tidak ditemukan." };

  const isRokok = d.kategori === "rokok";
  const pricing = {
    bungkus: isRokok && d.bungkus,
    satuan: isRokok && d.bungkus && d.satuan,
    harga: isRokok ? null : d.harga,
    hargaBungkus: isRokok && d.bungkus ? d.hargaBungkus : null,
    hargaSatuan: isRokok && d.bungkus && d.satuan ? d.hargaSatuan : null,
  };

  let gambar: string | null = existing?.gambar ?? null;
  try {
    if (image) {
      gambar = await uploadImage(image, session.shopId);
      await removeImage(existing?.gambar ?? null);
    } else if (formData.get("removeGambar") === "true") {
      await removeImage(existing?.gambar ?? null);
      gambar = null;
    }
  } catch (e: unknown) {
    return { ok: false, errors: { gambar: [e instanceof Error ? e.message : "Gagal mengunggah gambar."] } };
  }

  const data = { nama: d.nama, stock: d.stock, kodeBarang: d.kodeBarang, kategori: d.kategori, gambar, ...pricing };
  if (id) {
    await prisma.product.update({ where: { id }, data });
  } else {
    await prisma.product.create({ data: { ...data, shopId: session.shopId } });
  }

  revalidatePath("/products");
  redirect(`/products?success=${encodeURIComponent(id ? "Produk berhasil diperbarui!" : "Produk berhasil ditambahkan!")}`);
}

export async function createProductAction(_p: ActionState, formData: FormData): Promise<ActionState> {
  return saveProduct(null, formData);
}

export async function updateProductAction(id: string, _p: ActionState, formData: FormData): Promise<ActionState> {
  return saveProduct(z.uuid().parse(id), formData);
}

export async function deleteProductAction(id: string): Promise<void> {
  const session = await requireUser();
  const product = await prisma.product.findFirst({ where: { id: z.uuid().parse(id), shopId: session.shopId } });
  if (!product) {
    redirect(`/products?error=${encodeURIComponent("Anda tidak memiliki akses untuk menghapus produk ini.")}`);
  }
  await removeImage(product.gambar);
  await prisma.product.delete({ where: { id: product.id } });
  revalidatePath("/products");
  redirect(`/products?success=${encodeURIComponent("Produk berhasil dihapus!")}`);
}
