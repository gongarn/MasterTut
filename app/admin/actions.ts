"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { login, logout } from "@/lib/auth";

const loginSchema = z.object({
  password: z.string().min(1, "Введите пароль").max(200, "Слишком длинный пароль"),
});

export type LoginState = { error: string };

export async function loginAction(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const raw = formData.get("password");
  const parsed = loginSchema.safeParse({ password: typeof raw === "string" ? raw : "" });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Введите пароль" };
  }

  const success = await login(parsed.data.password);
  if (!success) {
    return { error: "Неверный пароль. Проверьте раскладку и попробуйте снова." };
  }

  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await logout();
  redirect("/admin/login");
}
