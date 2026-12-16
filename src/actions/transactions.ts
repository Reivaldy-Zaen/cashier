"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.uuid(),
        quantity: z.number().int().min(1),
        purchaseType: z.enum(["batangan", "bungkus"]).nullable(),
      }),
    )
    .min(1, "Keranjang kosong"),
  paymentMethod: z.string().min(1),
  paymentAmount: z.number().min(0),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type CheckoutResult =
  | { success: true; message: string; transactionId: number }
  | { success: false; message: string };

class CheckoutError extends Error {}

export async function checkoutAction(input: CheckoutInput): Promise<CheckoutResult> {
  const session = await getSession();
  if (!session) return { success: false, message: "Sesi berakhir, silakan login kembali." };

  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, message: `Validasi gagal: ${parsed.error.issues.map((i) => i.message).join(", ")}` };
  }
  const { items, paymentMethod, paymentAmount } = parsed.data;

  try {
    const trx = await prisma.$transaction(async (tx) => {
      const lines: Array<{ productId: string; productName: string; quantity: number; price: number }> = [];

      for (const item of items) {
        const product = await tx.product.findFirst({ where: { id: item.id, shopId: session.shopId } });
        if (!product) throw new CheckoutError("Produk tidak ditemukan");

        let price = product.harga ?? 0;
        let productName = product.nama;
        if (product.kategori === "rokok") {
          if (item.purchaseType === "batangan") {
            if (!product.hargaSatuan) throw new CheckoutError(`Harga satuan tidak ditemukan untuk rokok ${product.nama}`);
            price = product.hargaSatuan;
            productName = `${product.nama} (Batangan)`;
          } else {
            if (!product.hargaBungkus) throw new CheckoutError(`Harga bungkus tidak ditemukan untuk rokok ${product.nama}`);
            price = product.hargaBungkus;
            productName = `${product.nama} (Bungkus)`;
          }
        }

        // Atomic conditional decrement prevents overselling under concurrency.
        const updated = await tx.product.updateMany({
          where: { id: product.id, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (updated.count === 0) throw new CheckoutError(`Stok tidak mencukupi untuk produk ${product.nama}`);

        lines.push({ productId: product.id, productName, quantity: item.quantity, price });
      }

      // Total is computed server-side (never trust client totals).
      const total = lines.reduce((s, l) => s + l.price * l.quantity, 0);
      if (paymentAmount < total) throw new CheckoutError("Nominal pembayaran kurang dari total belanja");

      const now = new Date();
      const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
      const invoiceNumber = `INV-${ymd}-${String(Math.floor(Math.random() * 999999) + 1).padStart(6, "0")}`;

      return tx.transaction.create({
        data: {
          invoiceNumber,
          shopId: session.shopId,
          totalAmount: new Prisma.Decimal(total),
          paymentAmount: new Prisma.Decimal(paymentAmount),
          changeAmount: new Prisma.Decimal(paymentAmount - total),
          paymentMethod,
          items: {
            create: lines.map((l) => ({
              productId: l.productId,
              productName: l.productName,
              quantity: l.quantity,
              price: new Prisma.Decimal(l.price),
              subtotal: new Prisma.Decimal(l.price * l.quantity),
            })),
          },
        },
      });
    });

    revalidatePath("/pos");
    revalidatePath("/products");
    return { success: true, message: "Transaksi berhasil", transactionId: trx.id };
  } catch (e: unknown) {
    if (e instanceof CheckoutError) return { success: false, message: e.message };
    console.error("Checkout Error:", e);
    return { success: false, message: "Terjadi kesalahan saat memproses transaksi." };
  }
}
