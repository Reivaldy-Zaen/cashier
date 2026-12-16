"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Field, FormMessage, SubmitButton, btn } from "@/components/ui";
import { initialActionState, type ActionState } from "@/lib/utils";

export function EmployeeForm({
  action,
  defaults,
}: {
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>;
  defaults?: { name: string; email: string };
}) {
  const [state, formAction] = useActionState(action, initialActionState);
  const editing = Boolean(defaults);

  return (
    <form
      action={formAction}
      className="max-w-xl overflow-hidden rounded-[10px] border border-[#DCE3DF] bg-white"
    >
      <div className="space-y-5 p-6 sm:p-7">
        <FormMessage message={state.message} />

        <Field
          label="Nama Lengkap Karyawan"
          name="name"
          defaultValue={defaults?.name}
          placeholder="Contoh: Budi Santoso"
          required
          errors={state.errors?.name}
        />

        <Field
          label="Alamat Email"
          name="email"
          type="email"
          defaultValue={defaults?.email}
          placeholder="nama@tokoanda.com"
          required
          errors={state.errors?.email}
        />

        <Field
          label={editing ? "Kata Sandi Baru" : "Kata Sandi Akses"}
          hint={editing ? "Kosongkan bila tidak diganti" : "Min. 8 karakter"}
          name="password"
          type="password"
          minLength={8}
          required={!editing}
          placeholder={editing ? "••••••••" : "Minimal 8 karakter"}
          errors={state.errors?.password}
        />
      </div>

      <div className="flex items-center justify-end gap-2.5 border-t border-[#DCE3DF] bg-[#F6F8F7] px-6 py-4">
        <Link href="/admin/users" className={btn.secondary}>
          Batal
        </Link>
        <SubmitButton pendingLabel="Menyimpan...">
          {editing ? "Simpan Perubahan" : "Buat Akun Karyawan"}
        </SubmitButton>
      </div>
    </form>
  );
}
