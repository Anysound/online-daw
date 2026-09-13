"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  deleteProject,
  listProjects,
  loadProject,
  saveProject,
} from "@/app/projects/actions";
import { getPatternSnapshot, useSequencerStore } from "@/store/sequencerStore";
import { isEmptyPattern } from "@/lib/pattern";
import type { ProjectSummary } from "@/store/types";

export function ProjectBar() {
  const { user } = useAuth();

  const projectId = useSequencerStore((s) => s.projectId);
  const projectName = useSequencerStore((s) => s.projectName);
  const dirty = useSequencerStore((s) => s.dirty);
  const setProjectName = useSequencerStore((s) => s.setProjectName);
  const loadSnapshot = useSequencerStore((s) => s.loadSnapshot);
  const markSaved = useSequencerStore((s) => s.markSaved);
  const newProject = useSequencerStore((s) => s.newProject);

  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [projects, setProjects] = useState<ProjectSummary[] | null>(null);

  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(null), 2500);
    return () => clearTimeout(timer);
  }, [status]);

  function handleSave() {
    setError(null);
    startTransition(async () => {
      const result = await saveProject({
        id: projectId,
        name: projectName,
        snapshot: getPatternSnapshot(),
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      markSaved(result.data);
      setProjects(null);
      setStatus("Сохранено");
    });
  }

  function handleOpenList() {
    const next = !open;
    setOpen(next);
    if (!next || projects) return;

    startTransition(async () => {
      const result = await listProjects();
      if (result.ok) setProjects(result.data);
      else setError(result.error);
    });
  }

  function handleLoad(id: string) {
    if (dirty && !confirm("Текущий бит не сохранён. Открыть другой проект?")) {
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await loadProject(id);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      loadSnapshot(result.data.snapshot, { id, name: result.data.name });
      setOpen(false);
    });
  }

  function handleDelete(id: string) {
    if (!confirm("Удалить проект? Это необратимо.")) return;
    startTransition(async () => {
      const result = await deleteProject(id);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setProjects((prev) => (prev ?? []).filter((p) => p.id !== id));
      if (projectId === id) markSavedReset();
    });
  }

  function markSavedReset() {
    useSequencerStore.setState({ projectId: null, dirty: true });
  }

  function handleNew() {
    if (dirty && !confirm("Текущий бит не сохранён. Начать новый?")) return;
    newProject();
  }

  const hasDraftToClaim =
    Boolean(user) && !projectId && !isEmptyPattern(getPatternSnapshot());

  return (
    <div className="flex items-center flex-wrap gap-2 bg-zinc-900/80 rounded-xl border border-zinc-800 px-4 py-3 backdrop-blur-sm">
      <input
        value={projectName}
        onChange={(e) => setProjectName(e.target.value)}
        maxLength={80}
        aria-label="Название проекта"
        className="min-w-0 flex-1 sm:flex-none sm:w-56 h-9 px-3 rounded-lg bg-black/40 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-cyan-500 transition-colors"
      />

      <span
        className={`text-[11px] font-mono uppercase tracking-wider ${
          dirty ? "text-amber-400" : "text-zinc-600"
        }`}
      >
        {dirty ? "Не сохранено" : projectId ? "Сохранено" : "Черновик"}
      </span>

      <div className="flex-1" />

      {user ? (
        <button
          onClick={handleSave}
          disabled={pending}
          className={`px-3 py-2 rounded-lg text-sm border transition-colors disabled:opacity-50 ${
            hasDraftToClaim
              ? "bg-cyan-500 hover:bg-cyan-400 text-black border-cyan-500 font-medium"
              : "bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border-zinc-700"
          }`}
        >
          {hasDraftToClaim ? "Сохранить в аккаунт" : "Сохранить"}
        </button>
      ) : (
        // Гость ничего не теряет: черновик лежит в localStorage и будет
        // на месте, когда он вернётся после регистрации.
        <Link
          href="/signup?next=/"
          className="px-3 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black text-sm font-medium transition-colors"
        >
          Сохранить бит
        </Link>
      )}

      {user ? (
        <div className="relative">
          <button
            onClick={handleOpenList}
            disabled={pending}
            className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm border border-zinc-700 transition-colors disabled:opacity-50"
          >
            Открыть
          </button>

          {open ? (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setOpen(false)}
                aria-hidden
              />
              <div className="absolute right-0 mt-2 w-72 z-20 rounded-xl bg-zinc-900 border border-zinc-800 shadow-xl overflow-hidden max-h-80 overflow-y-auto">
                {projects === null ? (
                  <p className="px-3 py-3 text-sm text-zinc-500">Загрузка…</p>
                ) : projects.length === 0 ? (
                  <p className="px-3 py-3 text-sm text-zinc-500">
                    Сохранённых проектов пока нет.
                  </p>
                ) : (
                  projects.map((project) => (
                    <div
                      key={project.id}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-zinc-800 transition-colors"
                    >
                      <button
                        onClick={() => handleLoad(project.id)}
                        className="flex-1 min-w-0 text-left"
                      >
                        <span className="block text-sm text-zinc-200 truncate">
                          {project.name}
                        </span>
                        <span className="block text-[11px] text-zinc-600">
                          {new Date(project.updatedAt).toLocaleString("ru-RU")}
                        </span>
                      </button>
                      <button
                        onClick={() => handleDelete(project.id)}
                        aria-label={`Удалить ${project.name}`}
                        className="text-zinc-600 hover:text-red-400 text-sm px-1 transition-colors"
                      >
                        ✕
                      </button>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : null}
        </div>
      ) : null}

      <button
        onClick={handleNew}
        className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-sm border border-zinc-700 transition-colors"
      >
        Новый
      </button>

      {status ? (
        <span className="text-xs text-emerald-400 w-full sm:w-auto">{status}</span>
      ) : null}
      {error ? (
        <span role="alert" className="text-xs text-red-400 w-full sm:w-auto">
          {error}
        </span>
      ) : null}
    </div>
  );
}
