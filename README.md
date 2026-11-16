# ProjectShelf — Milestone 1

Student project showcase for Full-Stack Frameworks and Server-Side Rendering (EPITA).
The full project plan is in [PROPOSAL.md](PROPOSAL.md).

## Run

```bash
npm ci
npm run lint
npm run build
npm start
```

Open http://localhost:3000. For development, use `npm run dev`.

## Scope

This milestone uses fictional projects and feedback in `data/projects.json`.
There is no API or database. Submission, editing, and database storage belong to later milestones.
Cache Components is disabled.

| Route | Behavior |
|---|---|
| `/` | Static introduction |
| `/projects` | Server-rendered list with a one-second simulated data delay |
| `/projects/[id]` | Prerendered detail pages with item-specific titles |

The root layout provides navigation with `aria-current`. The projects layout keeps
browsing notes while navigating between the list and details. Leaving the section
resets the notes. Unknown project IDs return 404.

## Manual checks

- Follow the home link to Projects; check the active navigation and loading message.
- Type browsing notes, open a project, and return using the page link: notes remain.
- Visit Home and return to Projects: notes reset.
- Open `/projects/1`, `/projects/2`, and `/projects/3`; check their content and browser titles.
- Open `/projects/999` and `/missing`; check the 404 page and navigation.
- In development, temporarily throw an error inside `ProjectsPage`, inspect the error boundary,
  remove the throw, and click Try again. Do not commit the temporary error.

## Submission

The teacher grades the commit tagged `milestone-1`. Run lint and build before tagging.
The proposal must also have been validated by the teacher.
