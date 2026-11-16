export default function ProjectsLayout({ children }: LayoutProps<"/projects">) {
  return <>
    <aside aria-label="Project notes" className="mx-auto w-full max-w-3xl px-8 pt-6">
      <label className="flex items-center gap-2">Browsing notes
        <input type="text" className="rounded border px-2 py-1" />
      </label>
    </aside>
    {children}
  </>;
}
