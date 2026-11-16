import { NavLink } from "@/components/nav-link";

export function Navbar() {
  return <header className="border-b"><nav aria-label="Main" className="mx-auto flex max-w-3xl gap-6 p-4">
    <NavLink href="/">ProjectShelf</NavLink>
    <NavLink href="/projects">Projects</NavLink>
  </nav></header>;
}
