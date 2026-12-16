"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Field, FormMessage, SubmitButton, btn } from "@/components/ui";
import { initialActionState, type ActionState } from "@/lib/utils";

export function KategoriForm({
  action,
  defaults,
}: {
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>;
  defaults?: { kategori: string; description: string };
}) {
  const [state, formAction] = useActionState(action, initialActionState);
  return (
    <form
      action={formAction}
      className="max-w-xl overflow-hidden rounded-[10px] border border-[#DCE3DF] bg-white"
    >
      <div className="space-y-5 p-6 sm:p-7">
        <FormMessage message={state.message} />

        <Field
          label="Nama Kategori"
          name="kategori"
          defaultValue={defaults?.kategori}
          placeholder="Contoh: sembako, minuman, rokok"
          required
          maxLength={255}
          errors={state.errors?.kategori}
        />

        <Field
          label="Deskripsi Kategori"
          name="description"
          defaultValue={defaults?.description}
          placeholder="Ringkasan jenis produk dalam kelompok ini"
          required
          maxLength={255}
          errors={state.errors?.description}
        />

        <div className="rounded-[7px] border border-[#C9E4D6] bg-[#E7F5EF]/60 px-3.5 py-2.5 text-xs leading-relaxed text-[#063F32]">
          Catatan: Gunakan nama <strong>&quot;rokok&quot;</strong> apabila produk di dalamnya perlu
          dijual per bungkus sekaligus per batang.
        </div>
      </div>

      <div className="flex items-center justify-end gap-2.5 border-t border-[#DCE3DF] bg-[#F6F8F7] px-6 py-4">
        <Link href="/kategori" className={btn.secondary}>
          Batal
        </Link>
        <SubmitButton pendingLabel="Menyimpan...">Simpan Kategori</SubmitButton>
      </div>
    </form>
  );
}
