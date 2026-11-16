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
  return <main className="mx-auto w-full max-w-3xl p-8">
    <h1 className="text-3xl font-bold">{project.title}</h1>
    <p className="mt-2">By {project.authorName} · {project.technologies}</p>
    <p className="mt-6">{project.description}</p>
    <h2 className="mt-6 text-xl font-semibold">Feedback</h2>
    <ul className="mt-2 space-y-2">{project.feedback.map((item) => <li key={item.id}>{item.authorName}: {item.content}</li>)}</ul>
    <Link href="/projects" className="mt-6 inline-block underline">Back to all projects</Link>
  </main>;
}
