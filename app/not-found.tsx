import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 sm:py-20">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-12">
        <p className="text-sm font-semibold text-blue-700">404 · Page not found</p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">Nothing on this shelf.</h1>
        <p className="mt-4 leading-7 text-slate-600">This page or project does not exist.</p>
        <Link href="/projects" className="mt-6 inline-flex rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600">
          Back to projects
        </Link>
      </div>
    </main>
  );
}
