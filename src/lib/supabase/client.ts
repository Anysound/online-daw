"use client";

import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./env";

/**
 * Клиент для клиентских компонентов. Сессия читается из cookie, которые
 * выставил сервер, поэтому отдельного состояния хранить не нужно.
 */
export function createClient() {
  return createBrowserClient(SUPABASE_URL(), SUPABASE_ANON_KEY());
}
