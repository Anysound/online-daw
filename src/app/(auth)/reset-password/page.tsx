import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { updatePassword } from "@/app/auth/actions";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata = { title: "Новый пароль - Online DAW" };

export default async function ResetPasswordPage() {
  // Сюда попадают только по ссылке из письма: verifyOtp уже создал сессию.
  const user = await getCurrentUser();
  if (!user) redirect("/forgot-password");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-zinc-100">Новый пароль</h1>
        <p className="text-sm text-zinc-500 mt-1">{user.email}</p>
      </div>

      <AuthForm
        action={updatePassword}
        fields={["password", "confirm"]}
        submitLabel="Сохранить пароль"
        passwordAutoComplete="new-password"
        passwordHint="Минимум 8 символов."
      />
    </div>
  );
}
