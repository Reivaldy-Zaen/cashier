import "server-only";
import type { Product } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function getKategoriNames(shopId: string): Promise<string[]> {
  const rows = await prisma.kategori.findMany({ where: { shopId }, select: { kategori: true }, orderBy: { kategori: "asc" } });
  return rows.map((r) => r.kategori);
}

export async function searchProducts(shopId: string, search: string, kategori: string, withCode = true): Promise<Product[]> {
  const num = /^\d+$/.test(search) ? Number.parseInt(search, 10) : null;
  return prisma.product.findMany({
    where: {
      shopId,
      ...(kategori ? { kategori } : {}),
      ...(search
        ? {
            OR: [
              { nama: { contains: search, mode: "insensitive" } },
              ...(withCode ? [{ kodeBarang: { contains: search, mode: "insensitive" as const } }, { kategori: { contains: search, mode: "insensitive" as const } }] : []),
              ...(num !== null ? [{ harga: num }, { stock: num }] : []),
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
  });
}

export function generateKodeBarang(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const len = 4 + Math.floor(Math.random() * 2);
  let s = "";
  for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `${s}-${1 + Math.floor(Math.random() * 9)}`;
}

export async function uniqueKodeBarang(shopId: string): Promise<string> {
  for (;;) {
    const kode = generateKodeBarang();
    const exists = await prisma.product.findFirst({ where: { shopId, kodeBarang: kode }, select: { id: true } });
    if (!exists) return kode;
  }
}

export function displayPrice(p: Pick<Product, "kategori" | "harga" | "hargaBungkus" | "hargaSatuan">): number {
  return p.harga ?? (p.kategori === "rokok" ? (p.hargaBungkus ?? p.hargaSatuan ?? 0) : 0);
}
