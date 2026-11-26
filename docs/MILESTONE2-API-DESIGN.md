# Milestone 2 API design (before implementation)

Source: professor `khawlabrs/lab-files`, commit `c2fb91e5a5fe4f4508af20f715303185c1cf5cbf`, `lab-files-4/session-04-lab-handout.md`, Milestone 2 section. GitHub tree checked on 26 November 2026; no newer handout exists there.

| Method | URL | Request | Success | Errors |
|---|---|---|---|---|
| GET | `/api/projects` | Optional `technology` query, trimmed, 1–50 characters when supplied, one value | 200, array of public projects | 400 invalid query; 500 storage failure |
| GET | `/api/projects/[id]/feedback` | Positive safe decimal integer ID | 200, array of `{id, authorName, content}` | 400 invalid ID; 404 missing project; 500 storage failure |
| POST | `/api/projects/[id]/feedback` | JSON `{authorName, content}` | 201, saved `{id, authorName, content}` | 400 invalid ID or malformed JSON; 422 invalid fields; 404 missing project; 500 storage failure |

Feedback name: trimmed string, 1–60 characters. Content: trimmed string, 1–1000 characters. Reject non-object bodies, wrong types, empty strings and excess length. Ignore unrecognised fields and construct saved records explicitly. ID is assigned on the server.

Errors: `{error: string, fields?: Record<string,string>}`. Unsupported mutation methods return JSON 405 with Allow. HEAD follows GET without a response body; OPTIONS advertises supported methods. No update/delete/create-project features this milestone.

Storage: keep original fictional projects as the read-only catalogue; store submitted feedback separately in `data/feedback.json`. Combine seed and submitted feedback in the server-only data layer. Serialize writes and atomically rename a temporary file for one local Node process. JSON is a local demonstration store; use Prisma transactions and database storage in Milestone 3.

Client project filtering calls GET projects. Feedback refresh calls GET feedback; submission calls POST feedback. Read effects ignore stale results. Append the returned saved feedback to client state; invalidate the static detail path so a later visit also sees new feedback. Preserve the canonical Tailwind interface, notes, metadata, layouts and routes.
