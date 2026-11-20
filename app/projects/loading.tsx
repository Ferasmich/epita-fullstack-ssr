// Shown while a page under /projects waits for its data.
export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">
      <div className="rounded-xl border border-slate-200 bg-white p-8">
        <p role="status" className="text-sm font-medium text-slate-600">Loading projects…</p>
      </div>
    </main>
  );
}
