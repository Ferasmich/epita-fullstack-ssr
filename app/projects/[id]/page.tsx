import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, getProjects } from "@/lib/projects";

export const dynamicParams = false;
export async function generateStaticParams() {
  return (await getProjects()).map((project) => ({ id: String(project.id) }));
}
export async function generateMetadata({ params }: PageProps<"/projects/[id]">): Promise<Metadata> {
  const { id } = await params;
  const project = await getProject(id);
  return project ? { title: project.title, description: project.summary } : {};
}
export default async function ProjectPage({ params }: PageProps<"/projects/[id]">) {
  const { id } = await params;
  const project = await getProject(id);
  if (!project) notFound();
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-16 pt-8 sm:px-8">
      <Link href="/projects" className="inline-flex rounded text-sm font-medium text-slate-600 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600">
        <span aria-hidden="true" className="mr-2">←</span> Back to projects
      </Link>
      <article className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-10">
        <p className="text-sm font-semibold text-blue-700">Student project</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{project.title}</h1>
        <p className="mt-3 text-sm text-slate-500">By {project.authorName}</p>
        <ul aria-label="Technologies" className="mt-6 flex flex-wrap gap-2">
          {project.technologies.split(",").map((technology) => (
            <li key={technology.trim()} className="rounded-md bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700">{technology.trim()}</li>
          ))}
        </ul>
        <section className="mt-8 border-t border-slate-100 pt-8">
          <h2 className="text-lg font-semibold text-slate-900">About this project</h2>
          <p className="mt-3 max-w-3xl leading-8 text-slate-600">{project.description}</p>
        </section>
        <section className="mt-8 border-t border-slate-100 pt-8">
          <h2 className="text-lg font-semibold text-slate-900">Feedback</h2>
          <ul className="mt-4 space-y-3">
            {project.feedback.map((item) => (
              <li key={item.id} className="rounded-lg border border-slate-100 bg-slate-50 p-5">
                <p className="text-sm leading-7 text-slate-600">{item.content}</p>
                <p className="mt-3 text-xs font-semibold text-slate-700">{item.authorName}</p>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </main>
  );
}
