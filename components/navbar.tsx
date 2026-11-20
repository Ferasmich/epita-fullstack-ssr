import Link from "next/link";
import { NavLink } from "@/components/nav-link";

export function Navbar() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <nav aria-label="Main" className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <Link href="/" className="rounded text-lg font-bold tracking-tight text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600">
          Project<span className="text-blue-600">Shelf</span>
        </Link>
        <div className="flex items-center gap-1 sm:gap-2">
          <NavLink href="/">Home</NavLink>
          <NavLink href="/projects">Projects</NavLink>
        </div>
      </nav>
    </header>
  );
}
