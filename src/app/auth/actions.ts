"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/supabase/env";

export type AuthFormState = { error?: string; message?: string };

const MIN_PASSWORD_LENGTH = 8;

function readCredentials(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  return { email, password };
}

function validate(email: string, password: string): string | null {
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Введите корректный email.";
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Пароль должен быть не короче ${MIN_PASSWORD_LENGTH} символов.`;
  }
  return null;
}

/** Не отдаём наружу сырые тексты Supabase: они меняются и бывают по-английски. */
function humanize(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Неверный email или пароль.";
  if (m.includes("email not confirmed"))
    return "Email ещё не подтверждён. Проверьте почту.";
  if (m.includes("rate limit") || m.includes("too many"))
    return "Слишком много попыток. Попробуйте через несколько минут.";
  if (m.includes("password") && m.includes("pwned"))
    return "Этот пароль встречается в утечках. Выберите другой.";
  if (m.includes("weak password")) return "Слишком простой пароль.";
  return "Что-то пошло не так. Попробуйте ещё раз.";
}

function safeNext(value: FormDataEntryValue | null): string {
  const next = String(value ?? "/");
  // Только относительные пути, иначе open redirect.
  return next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

export async function signIn(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const { email, password } = readCredentials(formData);
  if (!email || !password) {
    return { error: "Заполните email и пароль." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) return { error: humanize(error.message) };

  revalidatePath("/", "layout");
  redirect(safeNext(formData.get("next")));
}

export async function signUp(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const { email, password } = readCredentials(formData);

  const invalid = validate(email, password);
  if (invalid) return { error: invalid };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${siteUrl()}/auth/confirm` },
  });

  if (error) return { error: humanize(error.message) };

  // Если подтверждение email выключено, сессия появляется сразу.
  if (data.session) {
    revalidatePath("/", "layout");
    redirect(safeNext(formData.get("next")));
  }

  // Если email уже занят, Supabase намеренно возвращает тот же ответ, что и
  // для нового адреса (защита от перебора). Сообщение поэтому нейтральное.
  return {
    message: `Письмо со ссылкой для подтверждения отправлено на ${email}. Перейдите по ссылке, чтобы завершить регистрацию.`,
  };
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function requestPasswordReset(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  if (!email) return { error: "Введите email." };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl()}/auth/confirm?next=/reset-password`,
  });

  if (error) return { error: humanize(error.message) };

  // Ответ одинаковый независимо от того, есть такой пользователь или нет.
  return {
    message:
      "Если аккаунт с таким адресом существует, письмо со ссылкой уже отправлено.",
  };
}

export async function updatePassword(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (password.length < MIN_PASSWORD_LENGTH) {
    return { error: `Пароль должен быть не короче ${MIN_PASSWORD_LENGTH} символов.` };
  }
  if (password !== confirm) {
    return { error: "Пароли не совпадают." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Ссылка для сброса устарела. Запросите новую." };
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: humanize(error.message) };

  revalidatePath("/", "layout");
  redirect("/");
}
