# Online DAW

Браузерная драм-машина: 16-шаговый секвенсор, 8 дорожек, Tone.js.
Next.js (App Router) + TypeScript + Tailwind + Zustand.

## Запуск

```bash
npm install
cp .env.example .env.local   # заполнить значениями из Supabase
npm run dev
```

Открыть http://localhost:3000

## Авторизация и сохранение проектов

Аккаунт нужен только чтобы сохранять биты. Секвенсор работает без входа:
черновик лежит в `localStorage` и никуда не денется после регистрации.

Стек: Supabase Auth (email + пароль) и таблица `projects` в Postgres.

### Настройка Supabase

1. Создать проект на supabase.com.
2. Применить миграцию `supabase/migrations/20260912000000_init_projects.sql`
   (SQL Editor в дашборде или `supabase db push`).
3. Скопировать в `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     из Project Settings -> API
   - `NEXT_PUBLIC_SITE_URL` - публичный адрес приложения
4. Authentication -> Providers -> Email: включить **Confirm email**.
5. Authentication -> URL Configuration:
   - Site URL: адрес продакшена
   - Redirect URLs: `http://localhost:3000/**` и, для preview-деплоев Vercel,
     `https://*-<ваш-проект>.vercel.app/**`
6. Authentication -> Policies: включить проверку паролей по утечкам
   (HaveIBeenPwned) и минимальную длину 8.
7. Для продакшена подключить свой SMTP (Resend, Postmark): встроенная
   отправка Supabase ограничена несколькими письмами в час.

### Как это устроено

| Файл | Роль |
| --- | --- |
| `src/lib/supabase/client.ts` | клиент для клиентских компонентов |
| `src/lib/supabase/server.ts` | клиент для Server Components и Server Actions |
| `src/lib/supabase/middleware.ts` | обновление токена + редиректы |
| `src/proxy.ts` | точка входа proxy (бывший middleware) |
| `src/app/auth/actions.ts` | вход, регистрация, выход, сброс пароля |
| `src/app/auth/confirm/route.ts` | обработка ссылок из писем (`verifyOtp`) |
| `src/app/projects/actions.ts` | CRUD проектов |
| `src/lib/pattern.ts` | нормализация паттерна из localStorage и из БД |

Принципы, на которых это держится:

- **Данные защищает RLS, а не интерфейс.** Политики в миграции разрешают
  пользователю видеть и менять только свои строки. Прямой запрос с анонимным
  ключом чужие проекты не достанет.
- **Пользователь приходит с сервера.** `layout.tsx` вызывает `getUser()` и
  передаёт результат в `AuthProvider`. В zustand-сторе пользователя нет:
  стор отвечает только за музыку.
- **`getUser()`, а не `getSession()`.** Первый проверяет токен на сервере
  Supabase, второй доверяет содержимому cookie.
- **Клиенту не доверяем.** Всё, что приходит в `saveProject`, проходит через
  `sanitizeSnapshot` - и паттерн из localStorage тоже.

### Что дальше

- OAuth (Google) - одна кнопка поверх того же Supabase Auth
- публичные ссылки на биты (`is_public` + отдельная RLS-политика на select)
- экспорт в WAV и загрузка в Supabase Storage
