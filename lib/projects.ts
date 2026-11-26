import "server-only";
import { readFile, writeFile, rename, rm } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

export type Feedback = { id: number; authorName: string; content: string };
export type FeedbackInput = Pick<Feedback, "authorName" | "content">;
export type Project = {
  id: number;
  title: string;
  technologies: string;
  summary: string;
  description: string;
  authorName: string;
  feedback: Feedback[];
};
type StoredFeedback = Feedback & { projectId: number };
const dataPath = (file: string) => path.join(process.cwd(), "data", file);
async function read<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(dataPath(file), "utf8"));
}
function publicFeedback(item: Feedback): Feedback {
  return { id: item.id, authorName: item.authorName, content: item.content };
}
export function parseId(value: string): number | null {
  const id = Number(value);
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(id) ? id : null;
}
export async function getProjects(): Promise<Project[]> {
  // Keep the Milestone 1 loading demonstration; set DEMO_LATENCY_MS=0 to disable.
  await new Promise((resolve) => setTimeout(resolve, Number(process.env.DEMO_LATENCY_MS ?? 1000)));
  const [projects, added] = await Promise.all([
    read<Project[]>("projects.json"), read<StoredFeedback[]>("feedback.json"),
  ]);
  return projects.map((project) => ({
    id: project.id, title: project.title, technologies: project.technologies,
    summary: project.summary, description: project.description, authorName: project.authorName,
    feedback: [...project.feedback, ...added.filter((item) => item.projectId === project.id)].map(publicFeedback),
  }));
}
export async function getProject(id: string): Promise<Project | undefined> {
  const parsed = parseId(id);
  if (parsed === null) return undefined;
  return (await getProjects()).find((project) => project.id === parsed);
}
export async function getFeedback(projectId: number): Promise<Feedback[] | undefined> {
  return (await getProject(String(projectId)))?.feedback;
}
// Serialize read-modify-write operations in this Node process, including after a failed write.
let writes: Promise<unknown> = Promise.resolve();
export function createFeedback(projectId: number, input: FeedbackInput): Promise<Feedback | undefined> {
  const operation = writes.then(async () => {
    const project = await getProject(String(projectId));
    if (!project) return undefined;
    const added = await read<StoredFeedback[]>("feedback.json");
    const id = Math.max(0, ...project.feedback.map((item) => item.id)) + 1;
    const feedback: Feedback = { id, authorName: input.authorName, content: input.content };
    const temporary = dataPath(`feedback.${randomUUID()}.tmp`);
    try {
      await writeFile(temporary, JSON.stringify([...added, { ...feedback, projectId }], null, 2) + "\n", { flag: "wx" });
      await rename(temporary, dataPath("feedback.json"));
    } finally {
      await rm(temporary, { force: true });
    }
    return feedback;
  });
  writes = operation.catch(() => undefined);
  return operation;
}
