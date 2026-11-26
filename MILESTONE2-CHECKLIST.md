# Milestone 2 acceptance checklist

Source: [professor's Sessions 7–8 handout](https://github.com/khawlabrs/lab-files/blob/c2fb91e5a5fe4f4508af20f715303185c1cf5cbf/lab-files-4/session-04-lab-handout.md), “Milestone 2 work time”. Current upstream tree checked on 26 November 2026, same commit, no newer milestone handout found.

The 18 rows expand the official ten checklist items using the assignment's acceptance list. Results refer to local production verification on 26 November 2026. PASS means the stated local check ran successfully. NOT VERIFIED identifies work deliberately pending approval or testing outside the scope.

| # | Requirement | Implementation | Test performed | Expected | Actual | Status |
|---|---|---|---|---|---|---|
| 1 | Read and write routes | `app/api/projects/route.ts`, `app/api/projects/[id]/feedback/route.ts` | `npm run test:api` against `npm start` | Read catalogue/feedback; save feedback | 200 reads and 201 creation | PASS |
| 2 | Methods, URLs, bodies and statuses documented | `README.md`, `docs/MILESTONE2-API-DESIGN.md` | Run HTTP checks and README curl commands | Contract matches responses | All three method/URL contracts match | PASS |
| 3 | Server-only data layer in lib | `lib/projects.ts`, `lib/http.ts` | Source inspection, typecheck/build | Server-only imports; filesystem remains on server | Imports present; build succeeds | PASS |
| 4 | Read 200 and 400/404 | Both Route Handlers | API tests: filter, empty query, invalid IDs, missing project | Correct success/error distinctions | Expected statuses and JSON | PASS |
| 5 | Malformed JSON 400 | `lib/http.ts:readJson`, feedback POST | POST truncated JSON | 400, consistent error body | Correct 400 response | PASS |
| 6 | Invalid fields 422 | `lib/validation.ts`, feedback POST | Missing/type/whitespace/length/non-object tests; browser empty form | 422 with field errors | Both fields linked to visible errors | PASS |
| 7 | Write success status | `lib/projects.ts:createFeedback`, feedback POST | Real POST and subsequent GET | 201; returned data persisted | Correct trimmed values and new entry | PASS |
| 8 | Consistent JSON errors | `lib/http.ts`, both handlers | API checks for 400/404/405/422/500 and content type | `{error, fields?}`; JSON content type | Consistent responses | PASS |
| 9 | Generic unexpected 500, no internal fields/secrets | `lib/http.ts:serverError`, public data projections | Corrupt feedback store temporarily; GETs and POST; inspect returned keys | Generic error, server log only; public fields | Exact generic JSON; internal projectId omitted | PASS |
| 10 | Clients call read/write APIs | `components/project-browser.tsx`, `components/feedback-section.tsx` | Real browser filtering, feedback refresh and submission | Browser makes GETs/POST | Successful interactive operations | PASS |
| 11 | Client HTTP checks | Both Client Components | Browser intercepted HTTP 500; real server 422 | Check `response.ok`, show error | Error states and validation displayed | PASS |
| 12 | Loading/error/empty/success | Both Client Components; existing special files | Browser delayed reads, Rust filter, empty feedback fixture, network failures | Appropriate states and retry | All observed; empty feedback uses explicit browser fixture | PASS |
| 13 | Write updates UI | Feedback component; POST `revalidatePath` | Real browser POST, immediate list assertion, fresh server HTML and reload | New data visible without full reload | Immediate client update and regenerated HTML | PASS |
| 14 | README API table/curl | `README.md` | Execute each documented endpoint's curl example on local server | 200/200/201, expected JSON | Commands work | PASS |
| 15 | Server Components call lib directly | `app/projects/page.tsx`, `app/projects/[id]/page.tsx` | Source inspection and production build without a running app server | No self-API fetch | Direct data-layer calls; build succeeds | PASS |
| 16 | Production build | Unchanged Next.js 16.4.2; `next.config.ts` | `npm run build` | Exit 0 | Retry exits 0; security warning remains; initial attempt can exit 1 | PASS |
| 17 | Final work committed | Development branch | `git status --porcelain`, Git log and diff checks after final documentation commit | Clean tracked tree; implementation/docs committed | Clean tree; see final handoff for exact HEAD | PASS |
| 18 | Ready for submission tag | `milestone-2-development` | Local/remote tag checks, ancestry check, private repo/access checks | No tag conflict; main can fast-forward; correct repo | No M2 tag; main is ancestor; private repo; professor has write access | PASS |
| Official final item | Work pushed and `milestone-2` tag on last commit | Submission commands in report | No push/tag performed, as instructed | Owner approves, then main/code/tag are published | Pending approval; official submission incomplete | NOT VERIFIED |

Additional verification:

| Check | Test/evidence | Expected | Actual | Status |
|---|---|---|---|---|
| Baseline before integration | Lint, TypeScript, production build retry, `.local-tools/baseline.cjs` | Existing functionality works | Home, list, three detail pages, metadata, notes and 404s passed | PASS |
| Regression and responsive UI | `tests/browser.mjs` | Existing behaviour, keyboard focus, no overflow at 320/390/768/1440 | 13 scenarios and 12 screenshots; mobile detail/desktop list visually inspected | PASS |
| Server boundary retry | Temporarily invalid catalogue, then restored | Error boundary and successful retry | Both observed in production browser | PASS |
| Unsupported methods | `tests/api.mjs` | 405 JSON and supported-method advertisement | Tested standard mutation methods, HEAD and OPTIONS | PASS |
| Concurrent writes | Four simultaneous POSTs in API test | Unique per-project IDs, all entries retained | All four present | PASS |
| Rejected writes preserve data | Byte comparison in API test | No storage change | Exact bytes match | PASS |
| Test cleanup | Test `finally` blocks; reset command; original catalogue checksum; final rebuild | No test submissions or deliberate errors remain | Original catalogue preserved; submitted feedback `[]`; rebuilt clean demo | PASS |
| Milestone 1 history | Local/remote tag object, peeled commit and tree checks | Original tag and history unchanged | Object `259ac1a…`, commit `46e5441…`, tree `caca7bf…` unchanged | PASS |
| Backup | `.local-backups/20261126T140430Z/` | Source/Git archive verifies; complete history recoverable | 105 SHA-256 checks; complete Git bundle verified | PASS |
| Dependency security | `npm audit --json` and build warning | Identify dependency issues separately | Eight moderate findings; framework version preserved | PASS |
| Cross-browser and assistive technology audit | Not executed | Other engines and screen reader testing | Chromium only; labels/ARIA/keyboard checked, no screen reader session | NOT VERIFIED |
| Advanced implementation runtime | Read-only source audit only | No changes to advanced folder/database | Not run or migrated | NOT VERIFIED |

Tests use local demonstration files; run API and browser suites sequentially. Raw logs and screenshots are under ignored `test-results/`, not in submission history. The test programs are committed for reproduction. The required framework version has known advisories; a successful retry does not remove them.
