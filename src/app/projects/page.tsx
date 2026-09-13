import Link from "next/link";
import { redirect } from "next/navigation";
import { listProjects } from "./actions";
import { ProjectList } from "@/components/projects/ProjectList";

export const metadata = { title: "Мои проекты - Online DAW" };

export default async function ProjectsPage() {
  const result = await listProjects();

  // На всякий случай: middleware уже не пускает сюда без сессии.
  if (!result.ok) redirect("/login?next=/projects");

  return (
    <main className="min-h-screen bg-zinc-950 p-4 md:p-6 lg:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold text-zinc-100">Мои проекты</h1>
          <Link
            href="/"
            className="text-sm text-zinc-400 hover:text-cyan-400 transition-colors"
          >
            К секвенсору
          </Link>
        </div>

        <ProjectList initial={result.data} />
      </div>
    </main>
  );
}
