import projects from "@/data/projects.json";
export type Project = (typeof projects)[number];

export async function getProjects(): Promise<Project[]> {
  // Simulate waiting for data so the loading state can be observed.
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return projects;
}

export async function getProject(id: string): Promise<Project | undefined> {
  const all = await getProjects();
  return all.find((project) => String(project.id) === id);
}
