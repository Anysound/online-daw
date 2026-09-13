import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";
import { requestPasswordReset } from "@/app/auth/actions";

export const metadata = { title: "Восстановление пароля - Online DAW" };

export default function ForgotPasswordPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-zinc-100">Сброс пароля</h1>
        <p className="text-sm text-zinc-500 mt-1">
          Пришлём ссылку для установки нового пароля.
        </p>
      </div>

      <AuthForm
        action={requestPasswordReset}
        fields={["email"]}
        submitLabel="Отправить ссылку"
      />

      <p className="text-xs text-zinc-500 pt-1">
        <Link href="/login" className="hover:text-cyan-400 transition-colors">
          Вернуться ко входу
        </Link>
      </p>
    </div>
  );
}
