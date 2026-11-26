# ProjectShelf — Milestone 2

A student project showcase for Full-Stack Frameworks and Server-Side Rendering (EPITA, Bachelor 3). Browse fictional programming projects and leave peer feedback. The project plan is in [PROPOSAL.md](PROPOSAL.md).

## Stack and setup

Node.js 24 LTS, Next.js **16.4.2** App Router, React 19.3, TypeScript and Tailwind CSS 4. JSON storage runs on the Node server. Cache Components stays disabled. Playwright is a development dependency for browser verification; Prisma is reserved for Milestone 3.

```bash
npm ci
npm run dev
```

Open http://localhost:3000. No database or environment file is required.

```bash
npm run lint
npm run typecheck
npm run build
npm start
```

Stop the running production server before rebuilding because both use `.next`.
During verification, the installed framework security gate sometimes stopped a first build with exit 1 after compilation. Retrying `npm run build` succeeded with the warning still visible. This does not resolve the known dependency advisories; see the report.
A one-second demonstration delay makes loading visible; optionally start with `DEMO_LATENCY_MS=0 npm start`.

## Pages and interactions

| Page | Behaviour |
|---|---|
| `/` | Static introduction with shared navigation |
| `/projects` | Server-rendered catalogue, then live client API reads, technology filter and refresh |
| `/projects/[id]` | Prerendered details with item metadata, feedback list, refresh and submission form |

The original responsive cards, shared navigation, nested layout, loading screen, error boundary and not-found handling are preserved. Browsing notes persist between list and details, and reset when leaving the projects section. Unknown project IDs return 404. All sample names and projects are fictional.

Both Client Components check HTTP responses. Reads have loading, error, empty and success states. Changing filters aborts previous reads. The feedback form shows server field errors, retains inputs on failure and disables controls while sending. Native labels, linked errors, a focused error summary, live feedback and keyboard navigation support accessibility. `noValidate` lets users receive the same server validation messages as API clients.

## API contract

| Method | URL | Input | Success | Error statuses |
|---|---|---|---|---|
| GET | `/api/projects` | Optional `technology` query, one trimmed value of 1–50 characters | 200, `Project[]` | 400, 500 |
| GET | `/api/projects/[id]/feedback` | Positive safe decimal integer ID | 200, `Feedback[]` | 400, 404, 500 |
| POST | `/api/projects/[id]/feedback` | JSON `{authorName, content}` | 201, created `Feedback` | 400, 404, 422, 500 |

`technology` matches a complete technology name, case-insensitively. A valid filter with no matches returns `[]`. IDs such as `abc`, `0`, `01`, decimals and unsafe integers give 400; a valid missing project gives 404. Unsupported POST on the catalogue and PUT/PATCH/DELETE on both routes return JSON 405 with `Allow`. HEAD is GET without a body; OPTIONS returns 204 with the supported methods.

Run against a local server on port 3000:

```bash
curl -i http://localhost:3000/api/projects
curl -i "http://localhost:3000/api/projects?technology=TypeScript"
curl -i http://localhost:3000/api/projects/1/feedback
curl -i -X POST http://localhost:3000/api/projects/1/feedback \
  -H 'Content-Type: application/json' \
  -d '{"authorName":"Demo Visitor","content":"A clear and useful student project."}'
```

Project response example (one entry in the array):

```json
{
  "id": 1,
  "title": "Study Timer",
  "technologies": "TypeScript, React",
  "summary": "A timer for organising study sessions.",
  "description": "A timer for organising study sessions. This fictional student project demonstrates a small, focused application.",
  "authorName": "Demo Student 1",
  "feedback": [{"id":1,"authorName":"Demo Reviewer","content":"The idea is clear and useful."}]
}
```

A successful POST returns 201 with the saved entry; the ID is assigned by the server and is unique within the project:

```json
{"id":2,"authorName":"Demo Visitor","content":"A clear and useful student project."}
```

A feedback GET returns an array of entries in that shape. The storage-only `projectId` is omitted. Incoming IDs and unknown fields are ignored.

Names must be strings of 1–60 characters after trimming. Feedback must be a string of 1–1000 characters after trimming. Missing fields, wrong types, arrays, null and other non-object bodies give 422:

```json
{"error":"Invalid feedback","fields":{"authorName":"Your name must contain 1 to 60 characters.","content":"Feedback must contain 1 to 1000 characters."}}
```

Malformed JSON gives 400 with `{"error":"The body must be valid JSON"}`. All handler errors use `{error: string, fields?: Record<string,string>}`. Unexpected errors are logged on the server and return only `{"error":"Something went wrong on the server"}` with 500. JSON responses use `application/json`.

## Client/server architecture and storage

`lib/projects.ts` starts with `import "server-only"`. Server pages call this data layer directly, never their own API. Route Handlers handle HTTP parsing/status codes, call validation and delegate storage. The types define public project and feedback fields explicitly.

The original `data/projects.json` is read-only sample data. New entries are stored in `data/feedback.json`; the data layer combines them with seed feedback. Writes are serialized in one Node process and replace the file using an atomic rename. A failed write does not truncate the existing file. This is a local coursework store: multiple processes, serverless persistence and database transactions are outside its guarantees. No login is required by the course; write endpoints are public and intended for fictional demonstration data.

`ProjectBrowser` fetches `/api/projects` on mount and filter/refresh changes. `FeedbackSection` fetches its project's feedback on mount and refresh, and posts the form to the same endpoint. A successful POST appends the returned record to local state immediately. The handler also calls `revalidatePath` so subsequent server detail renders include the saved feedback. A read version prevents an earlier GET from replacing a successful write. No full-page reload is needed. If a network error makes submission uncertain, refresh feedback before retrying to avoid an accidental duplicate.

Reset submitted feedback:

```bash
# Stop the server first. This removes all submitted demonstration feedback.
npm run reset-data
npm run build
npm start
```

`data/seed/feedback.json` is the empty submitted-feedback seed. Reset preserves the original projects and their fictional feedback. Rebuild clears static detail pages containing previous test submissions.

## Reproduce verification

```bash
npm ci
npx playwright install chromium
npm run lint
npm run typecheck
npm run build
npm start -- --port 3100
```

In a second terminal, run these **sequentially**, against this local checkout only:

```bash
npm run test:api
npm run test:browser
```

Both tests temporarily write local demonstration files and restore the original bytes in `finally`. They include deliberate storage/network failures; server log errors and browser resource errors during these scenarios are expected. Do not run these against a deployment or while editing data. Browser screenshots are saved under ignored `test-results/`. After testing, stop the server, run `npm run reset-data`, rebuild and restart for a clean demonstration.

See [MILESTONE2-CHECKLIST.md](MILESTONE2-CHECKLIST.md) for requirement evidence and [MILESTONE2-REPORT.md](MILESTONE2-REPORT.md) for the implementation audit and limitations.

## Submission boundary

Work is prepared locally on `milestone-2-development`. The historical `milestone-1` tag is preserved. Merge into `main`, pushing code and creating/pushing `milestone-2` require the owner's explicit submission approval. The official GitHub submission is incomplete until those steps finish.
