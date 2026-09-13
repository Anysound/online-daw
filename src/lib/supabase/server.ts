import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./env";

/**
 * Клиент для Server Components, Server Actions и Route Handlers.
 * В Next 16 cookies() асинхронный, поэтому функция тоже async.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(SUPABASE_URL(), SUPABASE_ANON_KEY(), {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Вызов из Server Component: писать cookie нельзя, и это нормально -
          // токен обновит middleware на следующем запросе.
        }
      },
    },
  });
}

/**
 * Текущий пользователь по данным Supabase Auth.
 * Всегда getUser(), а не getSession(): getSession() доверяет содержимому
 * cookie, getUser() проверяет токен на сервере Supabase.
 */
export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}
