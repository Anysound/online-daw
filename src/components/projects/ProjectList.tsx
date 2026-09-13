"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteProject, loadProject } from "@/app/projects/actions";
import { useSequencerStore } from "@/store/sequencerStore";
import type { ProjectSummary } from "@/store/types";

export function ProjectList({ initial }: { initial: ProjectSummary[] }) {
  const router = useRouter();
  const loadSnapshot = useSequencerStore((s) => s.loadSnapshot);

  const [projects, setProjects] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function handleOpen(project: ProjectSummary) {
    setError(null);
    setBusyId(project.id);
    startTransition(async () => {
      const result = await loadProject(project.id);
      setBusyId(null);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      // Стор сохраняется в localStorage, поэтому на главной проект уже открыт.
      loadSnapshot(result.data.snapshot, {
        id: project.id,
        name: result.data.name,
      });
      router.push("/");
    });
  }

  function handleDelete(project: ProjectSummary) {
    if (!confirm(`Удалить «${project.name}»? Это необратимо.`)) return;
    setBusyId(project.id);
    startTransition(async () => {
      const result = await deleteProject(project.id);
      setBusyId(null);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setProjects((prev) => prev.filter((p) => p.id !== project.id));
    });
  }

  if (projects.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-zinc-500 mb-4">Сохранённых проектов пока нет.</p>
        <Link
          href="/"
          className="inline-block px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black text-sm font-medium transition-colors"
        >
          Собрать первый бит
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {error ? (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      ) : null}

      {projects.map((project) => (
        <div
          key={project.id}
          className="flex items-center gap-3 bg-zinc-900/80 rounded-xl border border-zinc-800 px-4 py-3"
        >
          <button
            onClick={() => handleOpen(project)}
            disabled={busyId === project.id}
            className="flex-1 min-w-0 text-left disabled:opacity-50"
          >
            <span className="block text-sm text-zinc-100 truncate">
              {project.name}
            </span>
            <span className="block text-xs text-zinc-600 mt-0.5">
              Изменён {new Date(project.updatedAt).toLocaleString("ru-RU")}
            </span>
          </button>

          <button
            onClick={() => handleOpen(project)}
            disabled={busyId === project.id}
            className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm border border-zinc-700 transition-colors disabled:opacity-50"
          >
            Открыть
          </button>
          <button
            onClick={() => handleDelete(project)}
            disabled={busyId === project.id}
            aria-label={`Удалить ${project.name}`}
            className="px-2 py-1.5 text-zinc-600 hover:text-red-400 transition-colors disabled:opacity-50"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
