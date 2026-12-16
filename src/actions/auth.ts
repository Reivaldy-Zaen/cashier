"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession, destroySession } from "@/lib/auth";
import type { ActionState } from "@/lib/utils";

const loginSchema = z.object({
  identifikasi: z.string().trim().min(1, "Email atau nama pengguna wajib diisi"),
  password: z.string().min(1, "Kata sandi wajib diisi"),
});

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, errors: z.flattenError(parsed.error).fieldErrors };

  const { identifikasi, password } = parsed.data;
  const isEmail = z.email().safeParse(identifikasi).success;
  const user = await prisma.user.findFirst({
    where: isEmail ? { email: identifikasi } : { name: identifikasi },
  });

  if (!user || !user.shopId || !(await bcrypt.compare(password, user.password))) {
    return { ok: false, errors: { identifikasi: ["Email/Nama Pengguna atau Kata Sandi salah."] } };
  }

  await createSession({ uid: user.id, shopId: user.shopId, role: user.role, name: user.name });
  redirect(user.role === "admin" ? "/dashboard" : "/products");
}

const registerSchema = z.object({
  name: z.string().trim().min(1, "Nama wajib diisi").max(255),
  email: z.email("Email tidak valid").trim(),
  password: z.string().min(6, "Kata sandi minimal 6 karakter"),
});

export async function registerAdminAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, errors: z.flattenError(parsed.error).fieldErrors };
  const { name, email, password } = parsed.data;

  if (await prisma.user.findUnique({ where: { email } })) {
    return { ok: false, errors: { email: ["Email sudah digunakan."] } };
  }

  // Next shop code: ADN-{max+1}
  const admins = await prisma.user.findMany({
    where: { role: "admin", shopId: { startsWith: "ADN-" } },
    select: { shopId: true },
  });
  const maxNum = admins.reduce((max, a) => {
    const n = Number.parseInt((a.shopId ?? "").replace("ADN-", ""), 10);
    return Number.isFinite(n) && n > max ? n : max;
  }, 0);
  const shopId = `ADN-${maxNum + 1}`;

  const admin = await prisma.user.create({
    data: { name, email, shopId, password: await bcrypt.hash(password, 10), role: "admin" },
  });

  await createSession({ uid: admin.id, shopId, role: "admin", name: admin.name });
  redirect("/dashboard");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/login");
}
