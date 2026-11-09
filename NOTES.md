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


## Lab 2 — Server Rendering and Client Rendering

### 1. Are movie titles present in the page source?

For `/movies`, all six movie titles are present in the initial HTML because the Server Component calls `getMovies()` before returning the rendered page.

For `/movies-client`, the initial HTML contains "Loading movies..." rather than the movie titles. The `useEffect()` hook fetches `/movies.json` in the browser after the component mounts, then updates React state.

### 2. What happens to the "Rendered at" timestamp without `force-dynamic`?

The timestamp shows when Next.js generated the static page during `npm run build`, not when a visitor requests the page.

Without `force-dynamic`, Next.js prerenders `/movies` at build time. Running the build again tomorrow would generate a new timestamp, which would remain unchanged across requests to that production build.

### 3. When is `force-dynamic` the right choice?

A movie-ticket booking application that must display current seat availability is one example.

Availability can change frequently, so rendering the page on each request may be necessary to retrieve fresh information. The additional server response time can be justified when outdated information would mislead users.

### 4. Does the console log prove that the code runs in the browser?

No. The `console.log()` inside `MoviesPage()` executes on the server.

We observed `[movies] rendered 6 movies` during `npm run build` when Next.js generated the static page. With `force-dynamic`, the log executes when the server processes requests.

We can prove this by checking the Next.js server terminal and comparing it with the browser's developer console.

### 5. Which rendering strategy is best for a public movie catalogue updated weekly?

I would choose static prerendering rather than forcing dynamic rendering for every request.

Because the catalogue changes only once a week, generating the HTML ahead of time provides fast responses and avoids unnecessary server work.

The catalogue can be regenerated when the content changes. Incremental Static Regeneration (ISR) would also be a suitable option if periodic automatic updates are required.

