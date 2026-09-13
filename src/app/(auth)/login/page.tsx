import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";
import { signIn } from "@/app/auth/actions";

export const metadata = { title: "Вход - Online DAW" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-zinc-100">Вход</h1>
        <p className="text-sm text-zinc-500 mt-1">
          Чтобы сохранять биты в облаке.
        </p>
      </div>

      {error === "link" ? (
        <p className="text-sm text-amber-300 bg-amber-950/40 border border-amber-900/60 rounded-lg px-3 py-2">
          Ссылка недействительна или устарела. Запросите новую.
        </p>
      ) : null}

      <AuthForm
        action={signIn}
        fields={["email", "password"]}
        submitLabel="Войти"
        next={next}
        passwordAutoComplete="current-password"
      />

      <div className="flex items-center justify-between text-xs text-zinc-500 pt-1">
        <Link href="/forgot-password" className="hover:text-cyan-400 transition-colors">
          Забыли пароль?
        </Link>
        <Link
          href={next ? `/signup?next=${encodeURIComponent(next)}` : "/signup"}
          className="hover:text-cyan-400 transition-colors"
        >
          Создать аккаунт
        </Link>
      </div>
    </div>
  );
}
