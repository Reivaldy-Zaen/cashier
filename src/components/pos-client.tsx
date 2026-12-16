"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { checkoutAction } from "@/actions/transactions";
import { cn, formatRupiah } from "@/lib/utils";

export interface PosProduct {
  id: string;
  nama: string;
  kategori: string | null;
  stock: number;
  gambar: string | null;
  harga: number | null;
  bungkus: boolean;
  satuan: boolean;
  hargaBungkus: number | null;
  hargaSatuan: number | null;
}

type PurchaseType = "batangan" | "bungkus" | null;

interface CartItem {
  key: string;
  product: PosProduct;
  name: string;
  price: number;
  quantity: number;
  purchaseType: PurchaseType;
}

export const PAYMENT_METHODS = [
  { value: "cash", label: "Tunai" },
  { value: "transfer", label: "Transfer" },
  { value: "qris", label: "QRIS" },
];

const QUICK_DENOMINATIONS = [10_000, 20_000, 50_000, 100_000];

function TileMonogram({ name }: { name: string }) {
  const code = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#EDF2EF] font-mono text-xs font-semibold tracking-widest text-[#075B45]">
      {code || "SKU"}
    </div>
  );
}

export function PosClient({
  products,
  kategoris,
}: {
  products: PosProduct[];
  kategoris: string[];
}) {
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [paymentRaw, setPaymentRaw] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  // Fast keyboard '/' focus for cashier ergonomics
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "SELECT"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === "Escape" && mobileSheetOpen) {
        setMobileSheetOpen(false);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileSheetOpen]);

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    return products.filter(
      (p) =>
        (!kategori || p.kategori === kategori) &&
        (!s ||
          p.nama.toLowerCase().includes(s) ||
          String(p.harga ?? "").includes(s) ||
          String(p.stock).includes(s)),
    );
  }, [products, search, kategori]);

  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const totalQty = cart.reduce((sum, i) => sum + i.quantity, 0);
  const payment = Number(paymentRaw.replace(/\D/g, "")) || 0;
  const change = payment - total;

  // Stock consumed per product (bungkus and batangan both draw from the same stock, as in the original app).
  const used = (id: string) =>
    cart.filter((c) => c.product.id === id).reduce((s, c) => s + c.quantity, 0);

  function setFormattedPayment(amount: number) {
    setError(null);
    if (amount <= 0) {
      setPaymentRaw("");
      return;
    }
    setPaymentRaw(new Intl.NumberFormat("id-ID").format(amount));
  }

  function add(p: PosProduct, purchaseType: PurchaseType) {
    setError(null);
    if (used(p.id) >= p.stock) {
      setError(`Stok ${p.nama} tidak mencukupi`);
      return;
    }
    const isRokok = p.kategori === "rokok";
    const price = isRokok
      ? (purchaseType === "batangan" ? p.hargaSatuan : p.hargaBungkus) ?? 0
      : p.harga ?? 0;
    const name = isRokok
      ? `${p.nama} (${purchaseType === "batangan" ? "Batangan" : "Bungkus"})`
      : p.nama;
    const key = `${p.id}:${purchaseType ?? ""}`;
    setCart((c) => {
      const existing = c.find((i) => i.key === key);
      if (existing) {
        return c.map((i) => (i.key === key ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...c, { key, product: p, name, price, quantity: 1, purchaseType }];
    });
  }

  function setQty(key: string, delta: number) {
    setError(null);
    setCart((c) =>
      c
        .map((i) => {
          if (i.key !== key) return i;
          if (delta > 0 && used(i.product.id) >= i.product.stock) {
            setError(`Stok ${i.product.nama} tidak mencukupi`);
            return i;
          }
          return { ...i, quantity: i.quantity + delta };
        })
        .filter((i) => i.quantity > 0),
    );
  }

  function checkout() {
    setError(null);
    if (cart.length === 0) return setError("Keranjang masih kosong");
    if (payment < total) return setError("Nominal pembayaran kurang dari total belanja");
    startTransition(async () => {
      const res = await checkoutAction({
        items: cart.map((i) => ({
          id: i.product.id,
          quantity: i.quantity,
          purchaseType: i.purchaseType,
        })),
        paymentMethod,
        paymentAmount: payment,
      });
      if (!res.success) {
        setError(res.message);
        return;
      }
      setCart([]);
      setPaymentRaw("");
      setMobileSheetOpen(false);
      router.push(`/transactions/${res.transactionId}/nota`);
    });
  }

  const registerPanel = (
    <div className="flex flex-col overflow-hidden rounded-[10px] border border-[#DCE3DF] bg-white">
      {/* Dark Forest Green Register Tape Header */}
      <div className="flex items-center justify-between bg-[#063F32] px-5 py-4 text-white">
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#E7F5EF]/65">
            Nota Belanja Aktif
          </p>
          <h2 className="mt-0.5 text-base font-semibold tracking-tight">
            Keranjang{" "}
            <span className="ml-1 font-mono text-sm font-normal text-[#E7F5EF]/80">
              ({totalQty} item)
            </span>
          </h2>
        </div>

        {cart.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setCart([]);
              setPaymentRaw("");
              setError(null);
            }}
            className="press-feedback rounded-[5px] border border-white/15 px-2.5 py-1 text-xs font-medium text-[#E7F5EF]/80 hover:bg-white/10 hover:text-white"
          >
            Kosongkan
          </button>
        )}
      </div>

      {/* Line Items List */}
      {cart.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <p className="text-sm font-medium text-[#172B25]">Belum ada produk dipilih</p>
          <p className="mt-1 text-xs text-[#77847E]">
            Klik kartu produk di sebelah kiri untuk memasukkan item ke keranjang.
          </p>
        </div>
      ) : (
        <ul className="max-h-[300px] divide-y divide-[#EDF1EF] overflow-y-auto px-5">
          {cart.map((i) => (
            <li key={i.key} className="animate-flash py-3.5 text-sm">
              <div className="flex items-start justify-between gap-2">
                <p className="font-medium leading-snug text-[#172B25]">{i.name}</p>
                <button
                  type="button"
                  onClick={() => setQty(i.key, -i.quantity)}
                  aria-label={`Hapus ${i.name}`}
                  className="shrink-0 text-xs font-medium text-[#77847E] hover:text-[#9E2A2B]"
                >
                  Hapus
                </button>
              </div>

              <div className="mt-2 flex items-center justify-between gap-3">
                <span className="font-mono text-xs tabular-nums text-[#77847E]">
                  {formatRupiah(i.price)} × {i.quantity}
                </span>

                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center rounded-[6px] border border-[#DCE3DF] bg-[#F6F8F7]">
                    <button
                      type="button"
                      onClick={() => setQty(i.key, -1)}
                      aria-label="Kurangi jumlah"
                      className="press-feedback flex h-7 w-7 items-center justify-center font-mono text-sm font-medium text-[#172B25] hover:bg-white"
                    >
                      −
                    </button>
                    <span className="w-7 text-center font-mono text-xs font-semibold tabular-nums text-[#172B25]">
                      {i.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty(i.key, 1)}
                      aria-label="Tambah jumlah"
                      className="press-feedback flex h-7 w-7 items-center justify-center font-mono text-sm font-medium text-[#172B25] hover:bg-white"
                    >
                      +
                    </button>
                  </div>

                  <span className="min-w-[84px] text-right font-mono text-xs font-semibold tabular-nums text-[#172B25]">
                    {formatRupiah(i.price * i.quantity)}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Payment & Calculation Section */}
      <div className="space-y-4 border-t border-[#DCE3DF] bg-[#F6F8F7]/65 p-5 text-sm">
        {/* Segmented Payment Method Pills */}
        <div>
          <span className="mb-1.5 block text-xs font-semibold tracking-[0.02em] text-[#172B25]">
            Metode Pembayaran
          </span>
          <div className="grid grid-cols-3 gap-1.5 rounded-[7px] border border-[#DCE3DF] bg-white p-1">
            {PAYMENT_METHODS.map((m) => {
              const selected = paymentMethod === m.value;
              return (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => {
                    setPaymentMethod(m.value);
                    if (m.value !== "cash" && total > 0 && payment === 0) {
                      setFormattedPayment(total);
                    }
                  }}
                  className={cn(
                    "press-feedback rounded-[5px] py-1.5 text-xs font-semibold transition-colors",
                    selected
                      ? "bg-[#063F32] text-white"
                      : "text-[#77847E] hover:bg-[#F6F8F7] hover:text-[#172B25]",
                  )}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Nominal Input + Quick Denomination Chips */}
        <div>
          <div className="mb-1.5 flex items-baseline justify-between">
            <label htmlFor="pos-payment-input" className="text-xs font-semibold tracking-[0.02em] text-[#172B25]">
              Nominal Diterima
            </label>
            {payment > 0 && (
              <button
                type="button"
                onClick={() => setPaymentRaw("")}
                className="text-[11px] font-medium text-[#77847E] hover:text-[#172B25]"
              >
                Bersihkan
              </button>
            )}
          </div>

          <div className="flex h-11 items-center rounded-[7px] border border-[#DCE3DF] bg-white focus-within:border-[#079B68] focus-within:ring-2 focus-within:ring-[#E7F5EF]">
            <span className="border-r border-[#EDF1EF] px-3 font-mono text-xs font-medium text-[#77847E]">
              Rp
            </span>
            <input
              id="pos-payment-input"
              inputMode="numeric"
              value={paymentRaw}
              onChange={(e) => {
                setError(null);
                const d = e.target.value.replace(/\D/g, "");
                setPaymentRaw(d ? new Intl.NumberFormat("id-ID").format(Number(d)) : "");
              }}
              placeholder="0"
              className="h-full w-full rounded-r-[7px] bg-transparent px-3 font-mono text-base font-semibold tabular-nums text-[#172B25] outline-none"
            />
          </div>

          {total > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setFormattedPayment(total)}
                className="press-feedback rounded-[5px] border border-[#B9DFC9] bg-[#E7F5EF] px-2.5 py-1 text-[11px] font-semibold text-[#063F32] hover:bg-[#d7efe5]"
              >
                Uang Pas
              </button>
              {QUICK_DENOMINATIONS.map((denom) => (
                <button
                  key={denom}
                  type="button"
                  onClick={() => setFormattedPayment(payment + denom)}
                  className="press-feedback rounded-[5px] border border-[#DCE3DF] bg-white px-2 py-1 font-mono text-[11px] font-medium text-[#172B25] hover:border-[#B8C5BE] hover:bg-[#F6F8F7]"
                >
                  +{denom / 1000}rb
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Totals Summary */}
        <div className="space-y-2 border-t border-dashed border-[#C8D3CD] pt-3.5">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-medium text-[#77847E]">Total Tagihan</span>
            <span className="font-mono text-lg font-semibold tabular-nums text-[#172B25]">
              {formatRupiah(total)}
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-medium text-[#77847E]">
              {payment > 0 && change < 0 ? "Kurang Bayar" : "Kembalian"}
            </span>
            <span
              className={cn(
                "font-mono text-sm font-semibold tabular-nums",
                payment > 0 && change < 0 ? "text-[#9E2A2B]" : "text-[#075B45]",
              )}
            >
              {payment > 0 && change < 0
                ? formatRupiah(Math.abs(change))
                : formatRupiah(Math.max(0, change))}
            </span>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="animate-flash rounded-[7px] border border-[#F1CFCD] bg-[#FDF3F2] px-3 py-2 text-xs font-medium text-[#9E2A2B]"
          >
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={checkout}
          disabled={pending || cart.length === 0}
          className="press-feedback flex h-12 w-full items-center justify-center gap-2 rounded-[8px] bg-[#079B68] px-4 text-sm font-semibold text-white hover:bg-[#075B45] disabled:pointer-events-none disabled:opacity-50"
        >
          {pending && (
            <span
              aria-hidden="true"
              className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-r-transparent"
            />
          )}
          <span>{pending ? "Memproses Transaksi..." : "Proses Pembayaran"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div className="grid gap-6 pb-20 xl:grid-cols-[1fr_392px] xl:pb-0">
        {/* Left Catalog Selection Zone */}
        <div className="space-y-4">
          {/* Fast Search Bar */}
          <div className="flex flex-col gap-3 rounded-[10px] border border-[#DCE3DF] bg-white p-3.5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <input
                ref={searchInputRef}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama barang atau harga..."
                className="h-10 w-full rounded-[7px] border border-[#DCE3DF] bg-[#F6F8F7]/65 pl-3.5 pr-16 text-sm text-[#172B25] placeholder:text-[#77847E] outline-none transition-colors focus:border-[#079B68] focus:bg-white focus:ring-2 focus:ring-[#E7F5EF]"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded px-1.5 py-0.5 text-xs font-medium text-[#77847E] hover:text-[#172B25]"
                >
                  Reset
                </button>
              ) : (
                <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-[#DCE3DF] bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#77847E] sm:inline-block">
                  /
                </kbd>
              )}
            </div>

            <span className="font-mono text-xs tabular-nums text-[#77847E]">
              {filtered.length} produk siap dipilih
            </span>
          </div>

          {/* One-Tap Category Filter Rail */}
          {kategoris.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setKategori("")}
                className={cn(
                  "press-feedback shrink-0 rounded-[6px] px-3.5 py-1.5 text-xs font-medium transition-colors",
                  kategori === ""
                    ? "bg-[#063F32] text-white"
                    : "border border-[#DCE3DF] bg-white text-[#77847E] hover:border-[#B8C5BE] hover:text-[#172B25]",
                )}
              >
                Semua Kategori
              </button>
              {kategoris.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKategori(k)}
                  className={cn(
                    "press-feedback shrink-0 rounded-[6px] px-3.5 py-1.5 text-xs font-medium capitalize transition-colors",
                    kategori === k
                      ? "bg-[#063F32] text-white"
                      : "border border-[#DCE3DF] bg-white text-[#77847E] hover:border-[#B8C5BE] hover:text-[#172B25]",
                  )}
                >
                  {k}
                </button>
              ))}
            </div>
          )}

          {/* Product Tiles */}
          {filtered.length === 0 ? (
            <div className="rounded-[10px] border border-dashed border-[#C8D3CD] bg-white px-6 py-16 text-center">
              <p className="editorial-overline mb-1.5">Pencarian Katalog</p>
              <p className="text-base font-semibold text-[#172B25]">Produk tidak ditemukan</p>
              <p className="mt-1 text-xs text-[#77847E]">
                Periksa kembali ejaan nama barang atau pilih kategori lainnya.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 2xl:grid-cols-4">
              {filtered.map((p) => {
                const isRokok = p.kategori === "rokok";
                const inCartCount = used(p.id);
                const remaining = p.stock - inCartCount;
                const out = remaining <= 0;

                if (isRokok) {
                  return (
                    <div
                      key={p.id}
                      className={cn(
                        "flex flex-col overflow-hidden rounded-[9px] border bg-white transition-colors",
                        inCartCount > 0 ? "border-[#079B68]" : "border-[#DCE3DF]",
                        out && "opacity-55",
                      )}
                    >
                      <div className="relative h-24 w-full border-b border-[#EDF1EF]">
                        {p.gambar ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.gambar} alt={p.nama} className="h-full w-full object-cover" />
                        ) : (
                          <TileMonogram name={p.nama} />
                        )}
                        {inCartCount > 0 && (
                          <span className="absolute right-2 top-2 rounded-[5px] bg-[#063F32] px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                            {inCartCount}×
                          </span>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-3">
                        <div>
                          <p className="line-clamp-1 text-sm font-semibold text-[#172B25]">
                            {p.nama}
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] text-[#77847E]">
                            Sisa stok: {remaining}
                          </p>
                        </div>

                        <div className="mt-2.5 flex flex-col gap-1.5">
                          {p.bungkus && p.hargaBungkus != null && (
                            <button
                              type="button"
                              disabled={out}
                              onClick={() => add(p, "bungkus")}
                              className="press-feedback flex items-center justify-between rounded-[6px] bg-[#063F32] px-2.5 py-1.5 text-[11px] font-medium text-white hover:bg-[#075B45] disabled:opacity-45"
                            >
                              <span>+ Bungkus</span>
                              <span className="font-mono tabular-nums">
                                {formatRupiah(p.hargaBungkus)}
                              </span>
                            </button>
                          )}
                          {p.satuan && p.hargaSatuan != null && (
                            <button
                              type="button"
                              disabled={out}
                              onClick={() => add(p, "batangan")}
                              className="press-feedback flex items-center justify-between rounded-[6px] border border-[#B9DFC9] bg-[#E7F5EF] px-2.5 py-1.5 text-[11px] font-semibold text-[#063F32] hover:bg-[#d7efe5] disabled:opacity-45"
                            >
                              <span>+ Batang</span>
                              <span className="font-mono tabular-nums">
                                {formatRupiah(p.hargaSatuan)}
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={out}
                    onClick={() => add(p, null)}
                    className={cn(
                      "press-feedback group flex flex-col overflow-hidden rounded-[9px] border bg-white text-left transition-all",
                      inCartCount > 0
                        ? "border-[#079B68] ring-1 ring-[#079B68]/30"
                        : "border-[#DCE3DF] hover:border-[#075B45]",
                      out && "cursor-not-allowed opacity-50",
                    )}
                  >
                    <div className="relative h-24 w-full border-b border-[#EDF1EF]">
                      {p.gambar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.gambar} alt={p.nama} className="h-full w-full object-cover" />
                      ) : (
                        <TileMonogram name={p.nama} />
                      )}
                      {inCartCount > 0 && (
                        <span className="absolute right-2 top-2 rounded-[5px] bg-[#063F32] px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                          {inCartCount}×
                        </span>
                      )}
                    </div>

                    <div className="flex w-full flex-1 flex-col justify-between p-3">
                      <div>
                        <p className="line-clamp-1 text-sm font-semibold text-[#172B25] group-hover:text-[#063F32]">
                          {p.nama}
                        </p>
                        <p className="mt-0.5 text-[11px] capitalize text-[#77847E]">
                          {p.kategori ?? "Umum"} ·{" "}
                          <span className={remaining <= 5 ? "font-medium text-[#9E2A2B]" : ""}>
                            stok {remaining}
                          </span>
                        </p>
                      </div>

                      <div className="mt-3 flex w-full items-center justify-between border-t border-[#EDF1EF] pt-2">
                        <span className="font-mono text-xs font-semibold tabular-nums text-[#063F32]">
                          {formatRupiah(p.harga)}
                        </span>
                        <span className="text-[11px] font-semibold text-[#079B68] group-hover:translate-x-0.5 transition-transform">
                          {out ? "Habis" : "+ Tambah"}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Desktop Sticky Receipt Register Dock */}
        <aside className="hidden xl:block xl:sticky xl:top-6 xl:self-start">{registerPanel}</aside>
      </div>

      {/* Mobile / Tablet Sticky Checkout Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#DCE3DF] bg-white/95 px-4 py-3 backdrop-blur-md xl:hidden print:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium text-[#77847E]">
              {totalQty > 0 ? `${totalQty} item di keranjang` : "Keranjang kosong"}
            </p>
            <p className="font-mono text-base font-semibold tabular-nums text-[#063F32]">
              {formatRupiah(total)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobileSheetOpen(true)}
            className="press-feedback rounded-[7px] bg-[#063F32] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#075B45]"
          >
            {totalQty > 0 ? "Buka Nota & Bayar" : "Lihat Nota"}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Slide-Up Register Modal */}
      {mobileSheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Keranjang dan pembayaran"
          className="animate-modal-backdrop fixed inset-0 z-50 flex items-end justify-center bg-[#063F32]/45 p-3 backdrop-blur-[1.5px] sm:items-center xl:hidden"
          onClick={() => setMobileSheetOpen(false)}
        >
          <div
            className="animate-modal-panel max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[10px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex justify-end">
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                className="rounded-[6px] bg-white px-3 py-1.5 text-xs font-semibold text-[#172B25]"
              >
                Tutup ✕
              </button>
            </div>
            {registerPanel}
          </div>
        </div>
      )}
    </>
  );
}
