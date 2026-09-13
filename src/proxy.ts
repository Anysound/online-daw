import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

/**
 * В Next 16 файл middleware переименован в proxy. Работает он так же и
 * нужен здесь для одного: на каждом запросе освежать токен доступа Supabase.
 * Без этого сессия протухает примерно через час и пользователя выкидывает.
 */
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    // Всё, кроме статики, изображений и шрифтов.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)",
  ],
};
