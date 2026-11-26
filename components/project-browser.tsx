"use client";

import { useEffect, useState } from "react";
import type { Project } from "@/lib/projects";
import { ProjectList } from "@/components/project-list";

type State = { status: "loading" } | { status: "error"; message: string } | { status: "done"; projects: Project[] };
export function ProjectBrowser({ initialProjects }: { initialProjects: Project[] }) {
  const [technology, setTechnology] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<State>({ status: "loading" });
  const technologies = [...new Set(initialProjects.flatMap((project) => project.technologies.split(",").map((value) => value.trim())))];
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const query = technology ? `?technology=${encodeURIComponent(technology)}` : "";
        const response = await fetch(`/api/projects${query}`, { signal: controller.signal, cache: "no-store" });
        const body = await response.json();
        if (!response.ok) throw new Error(body.error ?? `The API answered ${response.status}`);
        if (!controller.signal.aborted) setState({ status: "done", projects: body });
      } catch (error) {
        if (!controller.signal.aborted) setState({ status: "error", message: error instanceof Error ? error.message : "Network error" });
      }
    }
    void load();
    return () => controller.abort();
  }, [technology, attempt]);
  return (
    <>
      <div className="mt-8 flex flex-wrap items-end gap-4">
        <div>
          <label htmlFor="technology" className="block text-sm font-semibold text-slate-800">Filter by technology</label>
          <select id="technology" value={technology} onChange={(event) => { setState({ status: "loading" }); setTechnology(event.target.value); }} className="mt-2 max-w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus-visible:outline-blue-600">
            <option value="">All technologies</option>
            {technologies.map((value) => <option key={value}>{value}</option>)}
            <option value="Rust">Rust (no projects yet)</option>
          </select>
        </div>
        <button type="button" onClick={() => { setState({ status: "loading" }); setAttempt(attempt + 1); }} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-blue-700 focus-visible:outline-blue-600">Refresh projects</button>
      </div>
      {state.status === "loading" && <p role="status" className="mt-6 text-slate-600">Loading projects...</p>}
      {state.status === "error" && <p role="alert" className="mt-6 text-red-700">Projects could not be loaded: {state.message}. Use Refresh projects to try again.</p>}
      {state.status === "done" && state.projects.length === 0 && <p role="status" className="mt-6 text-slate-600">No projects use this technology yet.</p>}
      {/* Keep the server-provided catalogue in the initial HTML while the first read runs. */}
      {state.status === "loading" && technology === "" && <ProjectList projects={initialProjects} />}
      {state.status === "done" && <ProjectList projects={state.projects} />}
    </>
  );
}
