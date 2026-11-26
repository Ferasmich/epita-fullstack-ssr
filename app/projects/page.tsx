import type { Metadata } from "next";
import { ProjectBrowser } from "@/components/project-browser";
import { getProjects } from "@/lib/projects";

export const metadata: Metadata = { title: "Projects" };
export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-16 pt-10 sm:px-8 sm:pt-12">
      <p className="text-sm font-semibold text-blue-700">Built by students</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Projects</h1>
      <p className="mt-4 max-w-2xl leading-7 text-slate-600">
        A collection of ideas brought to life with code. Explore a project to see how it works and what others think.
      </p>
      <ProjectBrowser initialProjects={projects} />
    </main>
  );
}
