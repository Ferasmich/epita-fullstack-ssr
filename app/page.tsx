import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Home | ProjectShelf" };

export default function Home() {
  return <main className="mx-auto w-full max-w-3xl p-8">
    <h1 className="text-3xl font-bold">ProjectShelf</h1>
    <p className="mt-4">Explore student programming projects and learn from their ideas.</p>
    <Link href="/projects" className="mt-6 inline-block underline">Browse projects</Link>
  </main>;
}
