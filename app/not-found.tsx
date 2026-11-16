import type { Metadata } from "next";
export const metadata: Metadata = { title: "Page not found" };
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-3xl p-8">
      <h1 className="text-3xl font-bold">Not found</h1>
      <p className="mt-2">This page or project does not exist.</p>
      <Link href="/projects" className="mt-6 inline-block underline">
        Back to the projects
      </Link>
    </main>
  );
}
