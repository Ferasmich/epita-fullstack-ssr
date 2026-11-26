# ProjectShelf Milestone 2 implementation report

26 November 2026. Local implementation and security remediation are complete. The owner authorized official submission after mandatory checks. This report records verification before publication; the final handoff and live GitHub refs establish the published commit. See [the acceptance checklist](MILESTONE2-CHECKLIST.md) for file-by-file evidence.

## A. Executive summary

ProjectShelf now reads project data through an API and saves feedback through an accessible form. Both operations run from Client Components. The canonical Milestone 1 application is the foundation, with its existing interface, routes, metadata, notes, layouts and special files preserved. No database or Milestone 3 CRUD was added.

## B. Existing implementation audit

| Area | Canonical `projectshelf-milestone-1` | Advanced `projectshelf` | Decision |
|---|---|---|---|
| Git | Graded repository, main at `8d26c9e49c50e24271d57abd0a692e92c4224d95` before work | No own `.git` directory | Work only in canonical repository |
| Framework | Next.js/eslint-config-next 16.4.2; React 19.3 | Next.js/eslint-config-next 16.4.0; React 19.3 | Authorized security patch to Next.js/eslint-config-next 16.4.6 |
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

The [checklist](MILESTONE2-CHECKLIST.md) marks all 18 local acceptance requirements PASS. Publication is authorized after final verification. The final GitHub push/tag requirement is checked directly against the remote after the atomic push; it cannot be proven by this file committed before that push.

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

Environment: Node 24.21.0, npm 11.19.0, Next.js **16.4.6** (previously 16.4.2), Playwright 1.65.1 with Chromium. Current regression results below must be distinguished from the historical baseline.

- Before integration: clean Git status, `git fsck --full`, remote/tag verification, lint, TypeScript and build retry passed. Baseline browser checks passed for home/list/all three details, metadata, persistent/reset notes and 404s.
- Clean `npm ci`, lint and typecheck passed with the updated lockfile. Two independent production builds, each starting with a fresh `.next` output directory, passed on their first attempt without security warnings, suppression, retry allowances or changed security settings. A final production build after test-data cleanup also passed. The earlier 16.4.2 release attempt failed with `SecurityFatalError` and was stopped; it is not counted as a successful security verification.
- `tests/api.mjs`: 54 real HTTP checks passed against the production server. Includes invalid IDs, missing resources, malformed JSON, field types/values/lengths, non-object bodies, filtering/empty results, 405 responses, JSON content types, saved/trimmed data, four simultaneous retained writes, HEAD/OPTIONS and deliberately induced generic 500s. Rejected requests did not modify stored bytes.
- `tests/browser.mjs`: 13 scenarios passed. Includes live client reads, loading, filtering, empty/error states, out-of-order reads, network failure/recovery, all existing detail pages, notes, titles, 404s, server field errors, pending controls, real successful write, immediate list update, new server HTML, persistence after reload, keyboard focus and real server-boundary retry.
- Twelve full-page screenshots cover home/list/detail at 320, 390, 768 and 1440 pixels. No horizontal overflow at those sizes. Mobile detail and desktop list were visually inspected. No unexpected runtime, hydration or console errors occurred before the deliberate server-boundary test; eight expected console resource errors came from intentional failure scenarios.
- All three README method/URL curl examples were executed against the local production server (port adjusted to 3100).
- Tests restore the exact original data in `finally`. Submitted feedback was reset, the original catalogue checksum checked and the production build regenerated for a clean demonstration.

Raw local logs/screenshots are ignored under `test-results/`. The test scripts are committed. Cross-browser engines and a screen reader session were not tested; this is not a complete accessibility audit. The empty feedback browser state uses an explicit intercepted empty-array fixture; normal read/write, validation and persistence tests use the real API.

## G. Security and reliability

Data access remains server-only. Public projections omit internal association fields. Unexpected client errors reveal no stack, path, environment or database details. React renders feedback as text. Writes use a single-process queue and atomic rename, so concurrent local submissions do not lose entries and failed writes do not truncate the store.

JSON remains a local, writable-disk demonstration store. It does not guarantee coordination across multiple processes or persistence on serverless hosting. No authentication is required by the course; this is not a production moderation system. Requests are not idempotent, so a lost response after a successful save can lead to duplicates if the user retries without checking.

### Authorized patch and root cause

The course originally specified Next.js 16.4.2. It was not retained for submission because the production build exited 1 with `SecurityFatalError` after compiling. The owner explicitly authorized a compatible 16.4-series security patch. Next.js and eslint-config-next are now pinned to **16.4.6**; matching `@next/env`, the Next ESLint plugin and platform SWC packages changed through the lockfile. React, Tailwind, TypeScript, Playwright, application source and architecture did not change. No major/minor upgrade or `npm audit fix --force` was used.

The mechanism is part of the official framework: `packages/next/src/lib/upgrade/nudge.ts` in the [official v16.4.2 source](https://github.com/vercel/next.js/blob/v16.4.2/packages/next/src/lib/upgrade/nudge.ts) contains `SecurityFatalError`, `allowNudgeRetry` and `getUpgradeAssessment`, matching the installed implementation. The default `experimental.agentUpgrade` policy is security. `prepare-upgrade` queries npm's advisory bulk endpoint; an affected installed version triggers the security nudge. It throws `SecurityFatalError` with exit code 1. The previous retry success used the framework's temporary retry receipt; it did not fix the vulnerability. This remediation did not use that mechanism or disable any check. Both independent fresh-output builds passed after the patch.

The [official November security release](https://nextjs.org/blog/november-2026-security-release) identifies 16.4.5 as patched. Current GitHub advisory records also list 16.4.5 as fixed for all seven Next.js findings below. The [official v16.4.6 release](https://github.com/vercel/next.js/releases/tag/v16.4.6) is stable (`draft=false`, `prerelease=false`, published 9 November 2026); npm metadata points to `vercel/next.js` and provides the package integrity hash. Thus the explicitly authorized 16.4.6 includes the security fixes and stays in the same patch series. It is not claimed to be the first patched version.

| Advisory | CVE | Issue | Affected installed package / patched version |
|---|---|---|---|
| [GHSA-mfr8-8qww-v76h](https://github.com/advisories/GHSA-mfr8-8qww-v76h) | CVE-2026-119790 | Root-param disclosure with unstable_cache/use cache | next 16.4.2; patched 16.4.5 |
| [GHSA-vc7v-qv4w-wrv8](https://github.com/advisories/GHSA-vc7v-qv4w-wrv8) | CVE-2026-119351 | Nested-cache root-param disclosure | next 16.4.2; patched 16.4.5 |
| [GHSA-7qx7-33qx-rqx2](https://github.com/advisories/GHSA-7qx7-33qx-rqx2) | CVE-2026-119347 | SVG image rejection bypass | next 16.4.2; patched 16.4.5 |
| [GHSA-f3mh-rxg3-f5g2](https://github.com/advisories/GHSA-f3mh-rxg3-f5g2) | CVE-2026-119346 | HttpOnly cookie exposure in Edge responses | next 16.4.2; patched 16.4.5 |
| [GHSA-pc58-hwjq-p385](https://github.com/advisories/GHSA-pc58-hwjq-p385) | CVE-2026-119348 | Cross-client response injection/disclosure | next 16.4.2; patched 16.4.5 |
| [GHSA-rhh4-g77r-r9qj](https://github.com/advisories/GHSA-rhh4-g77r-r9qj) | CVE-2026-119349 | Binary cache-key disclosure/poisoning | next 16.4.2; patched 16.4.5 |
| [GHSA-vvgp-ww4w-46vf](https://github.com/advisories/GHSA-vvgp-ww4w-46vf) | CVE-2026-119350 | Shared-shell cache poisoning | next 16.4.2; patched 16.4.5 |
| [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) | CVE-2026-118764 | minimatch glob amplification denial of service | development minimatch 10.2.6; patched 11.0.1 |

The failure reports a version-level security assessment, not a single application-specific exploit. These seven Next advisory ranges explain why 16.4.2 was classified affected. Several depend on features this app does not use (Cache Components, Edge cookie writes, image optimization or forwarding external Response objects). That source-based observation does not override the package-level audit or justify suppressing the security gate. npm/GitHub currently classify the records moderate; the vendor post labels the unstable_cache case high, so the counts below explicitly follow npm's current audit output.

| Audit | Before (16.4.2) | After (16.4.6) |
|---|---|---|
| Full dependency tree | 8 moderate; 0 high/critical | 7 moderate; 0 high/critical |
| Production only (`--omit=dev`) | 1 moderate package (next) | **0 vulnerabilities** |

Counts represent affected package entries, not distinct CVEs. All seven remaining entries are development-only: `minimatch`, `typescript-eslint`, `@typescript-eslint/eslint-plugin`, `@typescript-eslint/parser`, `@typescript-eslint/type-utils`, `@typescript-eslint/typescript-estree`, and `@typescript-eslint/utils`. The latter six inherit the minimatch finding through the lint dependency chain. The potential denial of service requires problematic glob processing in developer tooling; these packages are not used by the public application API. This is a scope assessment, not a claim that the tooling vulnerability is fixed. Updating that chain is deferred to keep remediation minimal; the owner permits documented and assessed moderate findings. No high or critical findings remain.

Fresh before/after full and production audits, advisory/CVE records, install output, builds, API/browser logs and final clean-demo checks are under ignored `test-results/security-remediation/`. No security configuration, check implementation or application feature was removed or changed.

## H. Git status

The original implementation snapshot `99086891b686c6bb4b968a2ade2e3c8801a37b48` remains in history. The security remediation and this evidence are committed separately on `milestone-2-development`; the final handoff identifies the new exact commit. Publication fast-forwards `main` from `8d26c9e49c50e24271d57abd0a692e92c4224d95` and atomically pushes main plus the lightweight `milestone-2` tag. The clean tree and original remote state are checked immediately before submission.

Milestone 1 remains the original annotated tag object `259ac1a32988c090b8b16fb099f2add11388d16a`, peeled commit `46e54411c17106bc271b5edf3317edf6214590d4`, tree `caca7bf3386c604c478f2367770ada4b2ab185b4`. Local and GitHub values match. No history or tag was rewritten.

The remote remains `https://github.com/Ferasmich/epita-fullstack-ssr.git`, private, default branch main. GitHub reports professor `khawlabrs` has write permission. Before submission, `milestone-2` is absent and main is an ancestor of development HEAD. After pushing, the final handoff verifies the live main/tag commit and required files directly against GitHub.

## I. Submission readiness

The owner has explicitly approved remediation and submission after successful mandatory checks. Recheck the clean tree, remote main and absent tag before these commands. Stop on unexpected changes or failed verification.

```bash
git switch main
git merge --ff-only milestone-2-development
git tag milestone-2
git push --atomic origin main refs/tags/milestone-2
git log -1 --format="%h %s" milestone-2
```

An unsupported atomic push is a stop condition requiring a report before any separate pushes. Never force-push or change milestone-1. The final handoff records the actual publication result and exact remote commit; deadline compliance is not inferred from successful publication.

## J. Milestone 3 preparation

Keep the advanced Prisma schema, SQLite migration, seed, project creation/edit form, delete button and feedback edit/delete flows for later integration. The project-to-feedback relation and cascade model are useful starting points. Implement Prisma behind `getProjects`, `getProject`, `getFeedback` and `createFeedback`, convert database output to the existing public types, and use transactions. The current UI and GET/POST contracts can stay. Add the remaining CRUD routes only in Milestone 3, after correcting the audit findings and testing them.

## K. Remaining work

Seven moderate development-tool audit findings remain documented above; production audit findings and the framework security build failure are resolved. Other browser engines, screen readers and the advanced implementation runtime were not verified. JSON storage remains single-process local demonstration storage. No mandatory application feature is incomplete. Publication is authorized, subject to the final clean-tree, live-ref, privacy and collaborator checks; the final handoff records remote verification.
