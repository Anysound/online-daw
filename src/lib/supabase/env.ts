function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(
      `Переменная окружения ${name} не задана. Скопируй .env.example в .env.local и заполни значения из Supabase (Project Settings -> API).`
    );
  }
  return value;
}

export const SUPABASE_URL = () =>
  required("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL);

export const SUPABASE_ANON_KEY = () =>
  required(
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

/**
 * Базовый URL приложения. Нужен для ссылок в письмах подтверждения и сброса
 * пароля. На Vercel preview-деплои получают собственный хост, поэтому берём
 * его из VERCEL_URL, если явный NEXT_PUBLIC_SITE_URL не задан.
 */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");

  const vercel = process.env.VERCEL_URL;
  if (vercel) return `https://${vercel}`;

  return "http://localhost:3000";
}
