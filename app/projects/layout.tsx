export default function ProjectsLayout({ children }: LayoutProps<"/projects">) {
  return (
    <>
      <aside aria-label="Project notes" className="mx-auto w-full max-w-6xl px-5 pt-8 sm:px-8">
        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:flex sm:items-center sm:justify-between sm:gap-8">
          <label htmlFor="browsing-notes" className="text-sm font-semibold text-slate-800">Browsing notes</label>
          <input id="browsing-notes" type="text" placeholder="Keep a thought while you explore…" className="mt-3 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-blue-500 focus:bg-white focus:outline-2 focus:outline-blue-100 sm:mt-0 sm:max-w-md" />
        </div>
      </aside>
      {children}
    </>
  );
}
