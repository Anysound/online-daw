import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";
import { signUp } from "@/app/auth/actions";

export const metadata = { title: "Регистрация - Online DAW" };

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-zinc-100">Регистрация</h1>
        <p className="text-sm text-zinc-500 mt-1">
          Паттерн, который вы уже собрали, сохранится в новый аккаунт.
        </p>
      </div>

      <AuthForm
        action={signUp}
        fields={["email", "password"]}
        submitLabel="Создать аккаунт"
        next={next}
        passwordAutoComplete="new-password"
        passwordHint="Минимум 8 символов."
      />

      <p className="text-xs text-zinc-500 pt-1">
        Уже есть аккаунт?{" "}
        <Link
          href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
          className="text-zinc-300 hover:text-cyan-400 transition-colors"
        >
          Войти
        </Link>
      </p>
    </div>
  );
}
