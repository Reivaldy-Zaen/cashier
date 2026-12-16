import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import { getDashboardData, parsePeriod } from "@/lib/dashboard";

/** JSON port of Laravel `GET /api/dashboard` (DashboardController@index wantsJson branch). */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const session = await getSession();
  if (!session) return NextResponse.json({ message: "Unauthenticated." }, { status: 401 });

  const sp = request.nextUrl.searchParams;
  const { tahun, bulan } = parsePeriod(sp.get("tahun") ?? undefined, sp.get("bulan") ?? undefined);
  try {
    const d = await getDashboardData(session.shopId, tahun, bulan);
    return NextResponse.json({
      total_penjualan: d.totalPenjualan,
      total_transaksi: d.totalTransaksi,
      top_produk: d.topProduk,
      bulanan: d.bulanan.penjualan,
    });
  } catch (e: unknown) {
    console.error("Dashboard API error", e);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
