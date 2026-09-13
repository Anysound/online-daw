"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { sanitizeProjectName, sanitizeSnapshot } from "@/lib/pattern";
import type { PatternSnapshot, ProjectSummary } from "@/store/types";

export type ProjectResult<T> = { ok: true; data: T } | { ok: false; error: string };

const NOT_SIGNED_IN = "Нужно войти в аккаунт.";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

export async function listProjects(): Promise<ProjectResult<ProjectSummary[]>> {
  const { supabase, user } = await requireUser();
  if (!user) return { ok: false, error: NOT_SIGNED_IN };

  const { data, error } = await supabase
    .from("projects")
    .select("id, name, updated_at")
    .order("updated_at", { ascending: false })
    .limit(100);

  if (error) return { ok: false, error: "Не удалось загрузить список проектов." };

  return {
    ok: true,
    data: (data ?? []).map((row) => ({
      id: row.id as string,
      name: row.name as string,
      updatedAt: row.updated_at as string,
    })),
  };
}

export async function loadProject(
  id: string
): Promise<ProjectResult<{ snapshot: PatternSnapshot; name: string }>> {
  const { supabase, user } = await requireUser();
  if (!user) return { ok: false, error: NOT_SIGNED_IN };

  const { data, error } = await supabase
    .from("projects")
    .select("id, name, bpm, swing, tracks")
    .eq("id", id)
    .maybeSingle();

  if (error) return { ok: false, error: "Не удалось открыть проект." };
  if (!data) return { ok: false, error: "Проект не найден." };

  return {
    ok: true,
    data: {
      // Данные из jsonb приводим к валидной форме: в базе мог оказаться
      // паттерн из старой версии схемы.
      snapshot: sanitizeSnapshot({
        bpm: data.bpm,
        swing: data.swing,
        tracks: data.tracks,
      }),
      name: data.name as string,
    },
  };
}

export async function saveProject(input: {
  id: string | null;
  name: string;
  snapshot: PatternSnapshot;
}): Promise<ProjectResult<{ id: string; name: string }>> {
  const { supabase, user } = await requireUser();
  if (!user) return { ok: false, error: NOT_SIGNED_IN };

  const name = sanitizeProjectName(input.name);
  // Клиенту не доверяем: паттерн нормализуем перед записью.
  const snapshot = sanitizeSnapshot(input.snapshot);

  const payload = {
    name,
    bpm: snapshot.bpm,
    swing: snapshot.swing,
    tracks: snapshot.tracks,
  };

  if (input.id) {
    // user_id не передаём: RLS не даст обновить чужую строку, а свою найдёт по id.
    const { data, error } = await supabase
      .from("projects")
      .update(payload)
      .eq("id", input.id)
      .select("id, name")
      .maybeSingle();

    if (error) return { ok: false, error: "Не удалось сохранить проект." };
    if (data) {
      revalidatePath("/projects");
      return { ok: true, data: { id: data.id as string, name: data.name as string } };
    }
    // Строки нет (удалили в другой вкладке) - создаём заново.
  }

  const { data, error } = await supabase
    .from("projects")
    .insert({ ...payload, user_id: user.id })
    .select("id, name")
    .single();

  if (error) {
    if (error.message.includes("Project limit")) {
      return { ok: false, error: "Достигнут лимит в 100 проектов." };
    }
    return { ok: false, error: "Не удалось сохранить проект." };
  }

  revalidatePath("/projects");
  return { ok: true, data: { id: data.id as string, name: data.name as string } };
}

export async function deleteProject(id: string): Promise<ProjectResult<null>> {
  const { supabase, user } = await requireUser();
  if (!user) return { ok: false, error: NOT_SIGNED_IN };

  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) return { ok: false, error: "Не удалось удалить проект." };

  revalidatePath("/projects");
  return { ok: true, data: null };
}
