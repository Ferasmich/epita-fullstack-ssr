# Lab 1 — Project Exploration

## 1. Where are the HTML and body tags?

They are in `app/layout.tsx`, inside the `RootLayout` component.

## 2. Which file renders `/`?

`app/page.tsx` renders the home page.

## 3. Where are static files stored?

Static files are stored in `public/`. For example, `public/next.svg` is accessible at `/next.svg`.

## 4. What does `tsconfig.json` do?

It configures TypeScript compilation and type checking, including strict mode, module resolution, JSX handling, and import aliases.

## 5. What does `@/*` mean?

It is an import alias pointing to the project root.

Example:

```tsx
import { getMovies } from "@/lib/movies";
```

## 6. What does `layout.tsx` import from `next/font/google`?

It imports `Geist` and `Geist_Mono`. Next.js downloads and self-hosts these fonts during the build, optimizing font loading.

## 7. Difference between `layout.tsx` and `page.tsx`

`layout.tsx` defines shared UI that wraps its child routes. `page.tsx` defines the content of a particular route.

## 8. Where should a shared navbar go?

In `app/layout.tsx`, so it appears across all pages.

## 9. What is `globals.css`?

It defines global styles, including Tailwind CSS imports. It is imported by `app/layout.tsx`.

## 10. What is `AGENTS.md`?

It contains instructions for AI coding agents working with the project. Next.js does not require this file to run the application.