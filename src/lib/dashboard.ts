import "server-only";
import { prisma } from "@/lib/prisma";

export const TARGET_PENJUALAN = 1_000_000;
export const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export interface DashboardData {
  tahun: number;
  bulan: number;
  totalPenjualan: number;
  totalTransaksi: number;
  targetPenjualan: number;
  produkTerlaris: { productName: string; totalQty: number } | null;
  topProduk: Array<{ productName: string; totalQty: number; total: number }>;
  bulanan: { penjualan: number[]; target: number[] };
  tahunan: { labels: number[]; values: number[] };
  kategori: { labels: string[]; values: number[]; amounts: number[] };
}

const range = (y: number, m?: number) =>
  m
    ? { gte: new Date(Date.UTC(y, m - 1, 1)), lt: new Date(Date.UTC(y, m, 1)) }
    : { gte: new Date(Date.UTC(y, 0, 1)), lt: new Date(Date.UTC(y + 1, 0, 1)) };

export async function getDashboardData(shopId: string, tahun: number, bulan: number): Promise<DashboardData> {
  const monthRange = range(tahun, bulan);
  const trxMonth = { shopId, createdAt: monthRange };
  const itemMonth = { transaction: { shopId }, createdAt: monthRange };

  const [agg, top, yearTrx, kategoriRows, ...yearly] = await Promise.all([
    prisma.transaction.aggregate({ where: trxMonth, _sum: { totalAmount: true }, _count: true }),
    prisma.transactionItem.groupBy({
      by: ["productName"],
      where: itemMonth,
      _sum: { quantity: true, subtotal: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    }),
    prisma.transaction.findMany({
      where: { shopId, createdAt: range(tahun) },
      select: { createdAt: true, totalAmount: true },
    }),
    prisma.$queryRaw<Array<{ kategori: string | null; total_val: string }>>`
      SELECT p.kategori, COALESCE(SUM(ti.subtotal), 0)::text AS total_val
      FROM transaction_items ti
      JOIN products p ON p.id = ti.product_id
      JOIN transactions t ON t.id = ti.transaction_id
      WHERE t.user_id = ${shopId}
        AND ti.created_at >= ${range(tahun).gte} AND ti.created_at < ${range(tahun).lt}
      GROUP BY p.kategori`,
    ...[tahun - 2, tahun - 1, tahun].map((y) =>
      prisma.transaction.aggregate({ where: { shopId, createdAt: range(y) }, _sum: { totalAmount: true } }),
    ),
  ]);

  const monthly = Array.from({ length: 12 }, () => 0);
  for (const t of yearTrx) monthly[t.createdAt.getUTCMonth()] += Number(t.totalAmount);

  const amounts = kategoriRows.map((r) => Number(r.total_val));
  const sum = amounts.reduce((a, b) => a + b, 0);

  const topProduk = top.map((t) => ({
    productName: t.productName,
    totalQty: t._sum.quantity ?? 0,
    total: Number(t._sum.subtotal ?? 0),
  }));

  return {
    tahun,
    bulan,
    totalPenjualan: Number(agg._sum.totalAmount ?? 0),
    totalTransaksi: agg._count,
    targetPenjualan: TARGET_PENJUALAN,
    produkTerlaris: topProduk[0] ? { productName: topProduk[0].productName, totalQty: topProduk[0].totalQty } : null,
    topProduk,
    bulanan: {
      penjualan: monthly.map((v) => v / 1_000_000),
      target: monthly.map(() => TARGET_PENJUALAN / 1_000_000),
    },
    tahunan: {
      labels: [tahun - 2, tahun - 1, tahun],
      values: yearly.map((y) => Number(y._sum.totalAmount ?? 0) / 1_000_000),
    },
    kategori: {
      labels: kategoriRows.map((r) => r.kategori ?? "lainnya"),
      values: amounts.map((a) => (sum > 0 ? Math.round((a / sum) * 1000) / 10 : 0)),
      amounts,
    },
  };
}

export function parsePeriod(tahun: string | undefined, bulan: string | undefined): { tahun: number; bulan: number } {
  const now = new Date();
  const y = Number.parseInt(tahun ?? "", 10);
  const m = Number.parseInt(bulan ?? "", 10);
  return {
    tahun: Number.isInteger(y) && y > 1970 && y < 3000 ? y : now.getFullYear(),
    bulan: Number.isInteger(m) && m >= 1 && m <= 12 ? m : now.getMonth() + 1,
  };
}
