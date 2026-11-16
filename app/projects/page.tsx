import type { Metadata } from "next";
import Link from "next/link";
import { getProjects } from "@/lib/projects";
export const metadata: Metadata = { title: "Projects" };
export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const projects = await getProjects();
  return <main className="mx-auto w-full max-w-3xl p-8">
    <h1 className="text-3xl font-bold">Projects</h1>
    <ul className="mt-6 space-y-4">{projects.map((project) => <li key={project.id} className="rounded border p-4">
      <h2 className="text-xl font-semibold"><Link href={`/projects/${project.id}`} className="hover:underline">{project.title}</Link></h2>
      <p className="mt-2">{project.summary}</p><p className="mt-2 text-sm">{project.technologies}</p>
    </li>)}</ul>
  </main>;
}
