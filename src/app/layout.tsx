import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { getCurrentUser } from "@/lib/supabase/server";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Online DAW - Beat Maker",
  description: "Browser-based drum machine and beat maker built with React, TypeScript, and Tone.js",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Пользователя читаем на сервере: так в первом же HTML уже видно,
  // залогинен человек или нет, без мигания интерфейса.
  const user = await getCurrentUser();

  return (
    <html
      lang="ru"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-zinc-950">
        <AuthProvider user={user}>{children}</AuthProvider>
      </body>
    </html>
  );
}
