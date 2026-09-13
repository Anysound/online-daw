"use client";

import { createContext, useContext, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

interface AuthContextValue {
  user: User | null;
}

const AuthContext = createContext<AuthContextValue>({ user: null });

export function useAuth() {
  return useContext(AuthContext);
}

/**
 * Источник истины о пользователе - сервер: он приходит пропсом из layout.
 * Подписка нужна только чтобы заметить вход или выход в другой вкладке и
 * перерисовать серверные компоненты. В zustand-сторе пользователя нет
 * специально: стор отвечает только за музыку.
 */
export function AuthProvider({
  user,
  children,
}: {
  user: User | null;
  children: React.ReactNode;
}) {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if ((session?.user?.id ?? null) !== (user?.id ?? null)) {
        router.refresh();
      }
    });

    return () => subscription.unsubscribe();
  }, [router, user?.id]);

  return <AuthContext.Provider value={{ user }}>{children}</AuthContext.Provider>;
}
