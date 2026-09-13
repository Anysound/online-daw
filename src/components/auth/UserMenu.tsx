"use client";

import Link from "next/link";
import { useState } from "react";
import { signOut } from "@/app/auth/actions";
import { useAuth } from "./AuthProvider";

export function UserMenu() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className="px-3 py-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 text-sm transition-colors"
        >
          Войти
        </Link>
        <Link
          href="/signup"
          className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 text-sm transition-colors"
        >
          Регистрация
        </Link>
      </div>
    );
  }

  const initial = (user.email ?? "?").charAt(0).toUpperCase();

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-9 h-9 rounded-full bg-zinc-800 border border-zinc-700 hover:border-cyan-600 text-zinc-200 text-sm font-semibold transition-colors"
        title={user.email ?? undefined}
      >
        {initial}
      </button>

      {open ? (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <div className="absolute right-0 mt-2 w-56 z-20 rounded-xl bg-zinc-900 border border-zinc-800 shadow-xl overflow-hidden">
            <div className="px-3 py-2.5 border-b border-zinc-800">
              <p className="text-xs text-zinc-500">Вы вошли как</p>
              <p className="text-sm text-zinc-200 truncate">{user.email}</p>
            </div>

            <Link
              href="/projects"
              onClick={() => setOpen(false)}
              className="block px-3 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800 transition-colors"
            >
              Мои проекты
            </Link>

            <form action={signOut}>
              <button
                type="submit"
                className="w-full text-left px-3 py-2.5 text-sm text-zinc-400 hover:bg-zinc-800 hover:text-red-300 transition-colors"
              >
                Выйти
              </button>
            </form>
          </div>
        </>
      ) : null}
    </div>
  );
}
