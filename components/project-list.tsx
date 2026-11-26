import Link from "next/link";
import type { Project } from "@/lib/projects";

export function ProjectList({ projects }: { projects: Project[] }) {
  return (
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
  );
}
