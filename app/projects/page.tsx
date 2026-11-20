import type { Metadata } from "next";
import Link from "next/link";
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
      <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <li key={project.id}>
            <Link href={`/projects/${project.id}`} className="group flex h-full flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-colors hover:border-blue-300 hover:bg-blue-50/30 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600">
              <h2 className="text-xl font-semibold tracking-tight text-slate-900 group-hover:text-blue-700">{project.title}</h2>
              <p className="mt-3 flex-1 text-sm leading-7 text-slate-600">{project.summary}</p>
              <ul aria-label="Technologies" className="mt-6 flex flex-wrap gap-2">
                {project.technologies.split(",").map((technology) => (
                  <li key={technology.trim()} className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">{technology.trim()}</li>
                ))}
              </ul>
              <span className="mt-6 text-sm font-semibold text-blue-700">View project <span aria-hidden="true">→</span></span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
