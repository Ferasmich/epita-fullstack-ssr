import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Home | ProjectShelf" };

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 sm:py-20">
      <section className="rounded-2xl border border-slate-200 bg-white px-6 py-12 sm:px-12 sm:py-20">
        <p className="text-sm font-semibold text-blue-700">Student project showcase</p>
        <h1 className="mt-5 max-w-2xl text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl">
          Small projects.<br />Fresh perspectives.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
          Discover what other students are building, explore their ideas, and learn from their work.
          ProjectShelf brings programming projects and peer feedback together in one place.
        </p>
        <Link href="/projects" className="mt-8 inline-flex rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600">
          Explore Projects <span aria-hidden="true" className="ml-3">→</span>
        </Link>
      </section>
    </main>
  );
}
