# ProjectShelf Milestone 2 implementation report

26 November 2026. Local implementation is complete; GitHub submission is pending the owner's review and explicit approval. See [the acceptance checklist](MILESTONE2-CHECKLIST.md) for file-by-file evidence.

## A. Executive summary

ProjectShelf now reads project data through an API and saves feedback through an accessible form. Both operations run from Client Components. The canonical Milestone 1 application is the foundation, with its existing interface, routes, metadata, notes, layouts and special files preserved. No database or Milestone 3 CRUD was added.

## B. Existing implementation audit

| Area | Canonical `projectshelf-milestone-1` | Advanced `projectshelf` | Decision |
|---|---|---|---|
| Git | Graded repository, main at `8d26c9e49c50e24271d57abd0a692e92c4224d95` before work | No own `.git` directory | Work only in canonical repository |
| Framework | Next.js/eslint-config-next 16.4.2; React 19.3 | Next.js/eslint-config-next 16.4.0; React 19.3 | Keep canonical framework versions |
| Storage | Fictional JSON catalogue with nested seed feedback | Prisma 6.19.3, SQLite, migrations, seed, timestamps and cascade relation | JSON for M2; preserve advanced DB for M3 |
| Routes | Home, project list, static dynamic-segment detail pages | Adds creation/edit pages and project/feedback CRUD APIs | Integrate only catalogue reads and feedback read/create |
| UI | Blue/slate responsive cards, wide content container, persistent browsing notes | Simpler zinc light/dark interface, narrower container; no projects nested notes layout | Preserve canonical UI; extract its card markup into `ProjectList` |
| Validation | No writes yet | Trims fields and checks required content/length; returns error arrays | Adapt feedback field contract and trim checks, add typed fields/422 errors |
| Interaction | Navigation and notes | Feedback form POST followed by GET reload | Adapt form/refresh pattern; add field errors, pending/success states and stale-read protection |

Reused code is limited to the advanced feedback form's structure and GET/POST flow, and the validator's `authorName`/`content` trimming pattern. These were adapted, not copied as complete files. Original canonical card markup was moved to a shared component without changing its visual design.

Source-confirmed advanced issues: malformed JSON and invalid fields both become 400; the error shape differs from the course's `{error, fields?}`; invalid IDs become 404 and numeric parsing accepts forms such as `1e0`; handlers have no generic JSON 500 catches; the Prisma module has no `server-only` marker; pages access Prisma directly rather than a replaceable data interface; some responses return all database scalar fields; feedback reloads have no stale-response guard; editing/deletion have weaker pending control. These are source findings, not claims that its runtime was tested. It also implements the database and full CRUD work assigned to Milestone 3.

The verified backup is `.local-backups/20261126T140430Z/`: source/config/hidden files plus `.git` in an archive, a complete Git bundle, a SHA-256 manifest and verification note. All 105 archived files were read back and matched their hashes. Generated `.next`, reinstallable dependencies and local testing tools were excluded. The advanced folder and all excluded coursework folders were left untouched.

## C. Official requirements

The latest available professor tree was checked read-only through GitHub: `c2fb91e5a5fe4f4508af20f715303185c1cf5cbf`. It matches the local Sessions 7–8 Lab 5 handout. There is no newer handout in that tree.

The [checklist](MILESTONE2-CHECKLIST.md) marks all 18 local acceptance requirements PASS. The official final requirement to push the work and tag the last commit is **NOT VERIFIED / pending approval**. No official submission completion is claimed.

## D. API architecture

The contract was written and committed before implementation in `docs/MILESTONE2-API-DESIGN.md`.

| Method | URL | Behaviour |
|---|---|---|
| GET | `/api/projects?technology=TypeScript` | Public catalogue, optional exact case-insensitive technology filter |
| GET | `/api/projects/[id]/feedback` | Seed feedback plus submitted feedback for that project |
| POST | `/api/projects/[id]/feedback` | Save trimmed `{authorName, content}` and return the created public record |

Reads return 200. Invalid query/ID or malformed JSON returns 400; missing projects return 404; valid JSON with invalid fields returns 422; creation returns 201. Unsupported standard mutation methods return JSON 405; HEAD and OPTIONS follow HTTP conventions. Unexpected failures return generic JSON 500 and are logged on the server.

The ID must be a positive safe decimal integer. Names are trimmed strings of 1–60 characters, feedback 1–1000. The server validates every write, generates IDs and discards unknown fields. All JSON errors share `{error, fields?}`. Public feedback contains only `id`, `authorName`, `content`.

## E. Frontend implementation

`ProjectBrowser` calls GET projects on mount and when the filter or refresh changes. It keeps initial server cards in the HTML and provides loading, error, empty and success states. AbortController prevents stale filter responses from replacing current results.

`FeedbackSection` adapts the existing advanced form to the canonical design. It calls GET feedback and POST feedback, checks `response.ok`, displays field errors linked to their controls, focuses the error summary, disables controls during submission and shows a success message. Failed requests keep the input. An uncertain network result asks the user to refresh before retrying.

A successful write appends the returned entry to client state. The handler calls `revalidatePath` to refresh the static server detail page on a later request. A read version prevents an older GET from replacing a new submission. No full-page reload is needed. The server-only `lib/projects.ts` is used directly by Server Components, with no self-API fetch.

## F. Tests actually performed

Environment: Node 24.21.0, npm 11.19.0, Next.js 16.4.2, Playwright 1.65.1 with Chromium.

- Before integration: clean Git status, `git fsck --full`, remote/tag verification, lint, TypeScript and build retry passed. Baseline browser checks passed for home/list/all three details, metadata, persistent/reset notes and 404s.
- Final lint and typecheck passed. Production build passed on retry with the framework security warning retained. The initial security-gated build can exit 1 after compilation; this is a dependency warning, not an application compile failure.
- `tests/api.mjs`: 54 real HTTP checks passed against the production server. Includes invalid IDs, missing resources, malformed JSON, field types/values/lengths, non-object bodies, filtering/empty results, 405 responses, JSON content types, saved/trimmed data, four simultaneous retained writes, HEAD/OPTIONS and deliberately induced generic 500s. Rejected requests did not modify stored bytes.
- `tests/browser.mjs`: 13 scenarios passed. Includes live client reads, loading, filtering, empty/error states, out-of-order reads, network failure/recovery, all existing detail pages, notes, titles, 404s, server field errors, pending controls, real successful write, immediate list update, new server HTML, persistence after reload, keyboard focus and real server-boundary retry.
- Twelve full-page screenshots cover home/list/detail at 320, 390, 768 and 1440 pixels. No horizontal overflow at those sizes. Mobile detail and desktop list were visually inspected. No unexpected runtime, hydration or console errors occurred before the deliberate server-boundary test; eight expected console resource errors came from intentional failure scenarios.
- All three README method/URL curl examples were executed against the local production server (port adjusted to 3100).
- Tests restore the exact original data in `finally`. Submitted feedback was reset, the original catalogue checksum checked and the production build regenerated for a clean demonstration.

Raw local logs/screenshots are ignored under `test-results/`. The test scripts are committed. Cross-browser engines and a screen reader session were not tested; this is not a complete accessibility audit. The empty feedback browser state uses an explicit intercepted empty-array fixture; normal read/write, validation and persistence tests use the real API.

## G. Security and reliability

Data access remains server-only. Public projections omit internal association fields. Unexpected client errors reveal no stack, path, environment or database details. React renders feedback as text. Writes use a single-process queue and atomic rename, so concurrent local submissions do not lose entries and failed writes do not truncate the store.

JSON remains a local, writable-disk demonstration store. It does not guarantee coordination across multiple processes or persistence on serverless hosting. No authentication is required by the course; this is not a production moderation system. Requests are not idempotent, so a lost response after a successful save can lead to duplicates if the user retries without checking.

`npm audit --json` reported **eight moderate vulnerabilities**, zero high and zero critical. Findings include Next.js and the TypeScript ESLint/minimatch tooling chain. The build also warns that Next.js 16.4.2 has known vulnerabilities. The audit suggests Next.js 16.4.6 as a fix; it was not installed because the assignment explicitly requires authorization to change the course framework version. No audit fix or force upgrade was run. These warnings remain open and must not be presented as resolved.

## H. Git status

Development branch: `milestone-2-development`. Baseline main remains `8d26c9e49c50e24271d57abd0a692e92c4224d95`. The implementation commit is `6b9c00e`; the final handoff identifies the later documentation commit as the intended submission HEAD. The tracked working tree is clean after the final documentation commit.

Milestone 1 remains the original annotated tag object `259ac1a32988c090b8b16fb099f2add11388d16a`, peeled commit `46e54411c17106bc271b5edf3317edf6214590d4`, tree `caca7bf3386c604c478f2367770ada4b2ab185b4`. Local and GitHub values match. No history or tag was rewritten.

The remote remains `https://github.com/Ferasmich/epita-fullstack-ssr.git`, private, default branch main. GitHub reports professor `khawlabrs` has write permission. No `milestone-2` tag exists locally or remotely. Main is an ancestor of development HEAD, so integration can fast-forward if neither side changes.

## I. Submission readiness

**Do not execute until the owner approves the final report.** Recheck the clean tree, remote main and absent tag before these commands. Stop if main advanced, the intended commit changed or a tag exists.

```bash
git switch main
git merge --ff-only milestone-2-development
git push origin main
git tag milestone-2
git push origin milestone-2
git log -1 --format="%h %s" milestone-2
```

These include the professor's three tag commands and push the final code. No merge, submission tag or push has been performed during this task. Deadline compliance is not established by the local preparation.

## J. Milestone 3 preparation

Keep the advanced Prisma schema, SQLite migration, seed, project creation/edit form, delete button and feedback edit/delete flows for later integration. The project-to-feedback relation and cascade model are useful starting points. Implement Prisma behind `getProjects`, `getProject`, `getFeedback` and `createFeedback`, convert database output to the existing public types, and use transactions. The current UI and GET/POST contracts can stay. Add the remaining CRUD routes only in Milestone 3, after correcting the audit findings and testing them.

## K. Remaining work

Owner review and explicit approval are needed for the main merge, code push and `milestone-2` tag/push. Dependency security warnings remain unresolved under the version-preservation instruction. Other browser engines, screen readers and the advanced implementation runtime were not verified. No mandatory local application feature is incomplete. The official GitHub submission is intentionally incomplete.
