"use client";

// The retry callback asks Next.js to render the failed section again.
export default function ProjectsError({ retry }: { error: Error; retry: () => void }) {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">
      <div className="rounded-xl border border-slate-200 bg-white p-8 sm:p-10">
        <div role="alert">
          <p className="text-sm font-semibold text-blue-700">Please try again</p>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">Something went wrong</h1>
          <p className="mt-3 leading-7 text-slate-600">The projects could not be loaded.</p>
        </div>
        <button type="button" onClick={() => retry()} className="mt-6 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600">
          Try again
        </button>
      </div>
    </main>
  );
}
