"use client"; // Error boundaries must be Client Components

// Shown when a page under /projects fails, for example if the database is unreachable
export default function ProjectsError({ retry }: { error: Error; retry: () => void }) {
  return (
    <main className="mx-auto w-full max-w-3xl p-8">
      <h1 className="text-3xl font-bold">Something went wrong</h1>
      <p className="mt-2">The projects could not be loaded.</p>
      <button type="button" onClick={() => retry()} className="mt-6 underline">
        Try again
      </button>
    </main>
  );
}
