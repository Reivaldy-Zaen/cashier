"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { CustomSelect } from "@/components/custom-select";
import { Field, FieldError, FormMessage, SubmitButton, btn } from "@/components/ui";
import { initialActionState, type ActionState } from "@/lib/utils";

export interface ProductDefaults {
  nama: string;
  stock: number;
  kodeBarang: string;
  kategori: string | null;
  bungkus: boolean;
  satuan: boolean;
  harga: number | null;
  hargaBungkus: number | null;
  hargaSatuan: number | null;
  gambar: string | null;
}

const fmt = (v: string) =>
  v ? new Intl.NumberFormat("id-ID").format(Number(v.replace(/\D/g, "")) || 0) : "";

function PriceField({
  label,
  name,
  defaultValue,
  errors,
}: {
  label: string;
  name: string;
  defaultValue: number | null;
  errors?: string[];
}) {
  const [v, setV] = useState(defaultValue != null ? fmt(String(defaultValue)) : "");
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-xs font-semibold tracking-[0.02em] text-[#172B25]">
        {label}
      </label>
      <div className="flex h-10 items-center rounded-[7px] border border-[#DCE3DF] bg-white transition-colors hover:border-[#B8C5BE] focus-within:border-[#079B68] focus-within:ring-2 focus-within:ring-[#E7F5EF]">
        <span className="border-r border-[#EDF1EF] px-3 font-mono text-xs font-medium text-[#77847E]">
          Rp
        </span>
        <input
          id={name}
          name={name}
          inputMode="numeric"
          value={v}
          onChange={(e) => setV(fmt(e.target.value))}
          placeholder="0"
          className="h-full w-full rounded-r-[7px] bg-transparent px-3 font-mono text-sm tabular-nums text-[#172B25] outline-none"
        />
      </div>
      <FieldError errors={errors} />
    </div>
  );
}

export function ProductForm({
  action,
  kategoris,
  defaults,
}: {
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>;
  kategoris: string[];
  defaults: ProductDefaults;
}) {
  const [state, formAction] = useActionState(action, initialActionState);
  const [kategori, setKategori] = useState(defaults.kategori ?? "");
  const [bungkus, setBungkus] = useState(defaults.bungkus);
  const [satuan, setSatuan] = useState(defaults.satuan);
  const [preview, setPreview] = useState<string | null>(defaults.gambar);
  const [removeGambar, setRemoveGambar] = useState(false);

  const e = state.errors ?? {};
  const isRokok = kategori === "rokok";

  return (
    <form
      action={formAction}
      className="max-w-4xl overflow-hidden rounded-[10px] border border-[#DCE3DF] bg-white"
    >
      {state.message && (
        <div className="border-b border-[#EDF1EF] p-6 pb-0">
          <FormMessage message={state.message} />
        </div>
      )}

      {/* Section 01: Identitas SKU */}
      <div className="grid gap-6 p-6 sm:p-7 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="editorial-overline text-[#075B45]">01 · Identitas SKU</p>
          <h2 className="mt-1 text-base font-semibold text-[#172B25]">Informasi Dasar Produk</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#77847E]">
            Kode barang digunakan sebagai penanda unik inventaris toko Anda.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
          <Field
            label="Kode Barang"
            name="kodeBarang"
            defaultValue={defaults.kodeBarang}
            required
            errors={e.kodeBarang}
          />
          <Field
            label="Stok Tersedia"
            name="stock"
            type="number"
            min={0}
            defaultValue={defaults.stock}
            required
            errors={e.stock}
          />
          <Field
            label="Nama Produk"
            name="nama"
            defaultValue={defaults.nama}
            placeholder="Contoh: Beras Ramos 5kg"
            required
            errors={e.nama}
            className="sm:col-span-2"
          />
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold tracking-[0.02em] text-[#172B25]">
              Kategori Produk
            </label>
            <CustomSelect
              name="kategori"
              value={kategori}
              onChange={setKategori}
              placeholder="Pilih kategori produk"
              capitalize
              required
              options={kategoris.map((k) => ({ value: k, label: k }))}
            />
            <FieldError errors={e.kategori} />
            {kategoris.length === 0 && (
              <p className="mt-2 text-xs text-[#8A5A14]">
                Belum ada kategori terdaftar.{" "}
                <Link href="/kategori/new" className="font-semibold text-[#063F32] underline">
                  Tambah kategori terlebih dahulu
                </Link>
                .
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Section 02: Skema Harga */}
      <div className="grid gap-6 border-t border-[#EDF1EF] p-6 sm:p-7 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="editorial-overline text-[#075B45]">02 · Skema Harga</p>
          <h2 className="mt-1 text-base font-semibold text-[#172B25]">Harga Penjualan</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#77847E]">
            {isRokok
              ? "Kategori rokok mendukung penjualan per bungkus maupun eceran per batang."
              : "Tentukan harga jual satuan yang akan muncul otomatis di kasir."}
          </p>
        </div>

        <div className="lg:col-span-8">
          {isRokok ? (
            <div className="space-y-4 rounded-[8px] border border-[#DCE3DF] bg-[#F6F8F7] p-4">
              <div className="space-y-3">
                <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#172B25]">
                  <input
                    type="checkbox"
                    name="bungkus"
                    checked={bungkus}
                    onChange={(ev) => {
                      setBungkus(ev.target.checked);
                      if (!ev.target.checked) setSatuan(false);
                    }}
                    className="h-4 w-4 accent-[#063F32]"
                  />
                  <span>Aktifkan penjualan per bungkus</span>
                </label>

                {bungkus && (
                  <div className="pl-6">
                    <PriceField
                      label="Harga per Bungkus"
                      name="hargaBungkus"
                      defaultValue={defaults.hargaBungkus}
                      errors={e.hargaBungkus}
                    />
                  </div>
                )}
              </div>

              <div className="space-y-3 border-t border-[#DCE3DF] pt-3">
                <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#172B25]">
                  <input
                    type="checkbox"
                    name="satuan"
                    checked={satuan}
                    disabled={!bungkus}
                    onChange={(ev) => setSatuan(ev.target.checked)}
                    className="h-4 w-4 accent-[#063F32] disabled:opacity-40"
                  />
                  <span className={!bungkus ? "text-[#77847E]" : ""}>
                    Aktifkan penjualan eceran per batang
                  </span>
                  {!bungkus && (
                    <span className="text-xs font-normal text-[#77847E]">
                      (aktifkan opsi bungkus terlebih dahulu)
                    </span>
                  )}
                </label>

                {satuan && (
                  <div className="pl-6">
                    <PriceField
                      label="Harga per Batang"
                      name="hargaSatuan"
                      defaultValue={defaults.hargaSatuan}
                      errors={e.hargaSatuan}
                    />
                  </div>
                )}
              </div>
              <FieldError errors={e.bungkus} />
            </div>
          ) : (
            <div className="max-w-sm">
              <PriceField
                label="Harga Jual"
                name="harga"
                defaultValue={defaults.harga}
                errors={e.harga}
              />
            </div>
          )}
        </div>
      </div>

      {/* Section 03: Media Produk */}
      <div className="grid gap-6 border-t border-[#EDF1EF] p-6 sm:p-7 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="editorial-overline text-[#075B45]">03 · Visual Produk</p>
          <h2 className="mt-1 text-base font-semibold text-[#172B25]">Foto Produk (Opsional)</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#77847E]">
            Format JPG atau PNG dengan ukuran berkas maksimal 2MB.
          </p>
        </div>

        <div className="space-y-3 lg:col-span-8">
          <div className="rounded-[8px] border border-dashed border-[#C4CFCA] bg-[#F6F8F7]/70 p-4">
            <input
              id="gambar"
              name="gambar"
              type="file"
              accept="image/jpeg,image/png"
              onChange={(ev) => {
                const f = ev.target.files?.[0];
                setPreview(f ? URL.createObjectURL(f) : defaults.gambar);
                setRemoveGambar(false);
              }}
              className="block w-full text-xs text-[#77847E] file:mr-3 file:cursor-pointer file:rounded-[6px] file:border file:border-[#DCE3DF] file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-[#172B25] hover:file:bg-[#E7F5EF]"
            />
          </div>
          <FieldError errors={e.gambar} />

          {preview && !removeGambar && (
            <div className="flex items-end gap-4 pt-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview}
                alt="Pratinjau produk"
                className="h-28 w-28 rounded-[8px] border border-[#DCE3DF] object-cover"
              />
              {defaults.gambar && (
                <button
                  type="button"
                  onClick={() => setRemoveGambar(true)}
                  className="text-xs font-medium text-[#9E2A2B] hover:underline"
                >
                  Hapus foto saat disimpan
                </button>
              )}
            </div>
          )}
          <input type="hidden" name="removeGambar" value={removeGambar ? "true" : "false"} />
        </div>
      </div>

      {/* Form Footer Actions */}
      <div className="flex items-center justify-end gap-2.5 border-t border-[#DCE3DF] bg-[#F6F8F7] px-6 py-4">
        <Link href="/products" className={btn.secondary}>
          Batal
        </Link>
        <SubmitButton pendingLabel="Menyimpan...">Simpan Produk</SubmitButton>
      </div>
    </form>
  );
}
