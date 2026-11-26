import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3100";
const file = new URL("../data/feedback.json", import.meta.url);
const original = await readFile(file);
let checks = 0;
async function request(path, status, options) {
  const response = await fetch(base + path, options);
  assert.equal(response.status, status, `${options?.method ?? "GET"} ${path}`);
  assert.match(response.headers.get("content-type"), /application\/json/);
  const body = await response.json();
  if (status >= 400) {
    assert.equal(typeof body.error, "string");
    assert.deepEqual(Object.keys(body).filter((key) => !["error", "fields"].includes(key)), []);
  }
  checks++;
  return body;
}
const feedback = "/api/projects/1/feedback";
const post = (body) => ({ method: "POST", headers: { "Content-Type": "application/json" }, body: typeof body === "string" ? body : JSON.stringify(body) });
try {
  assert.equal((await request("/api/projects", 200)).length, 3);
  assert.equal((await request("/api/projects?technology=typescript", 200)).length, 2);
  assert.deepEqual(await request("/api/projects?technology=Rust", 200), []);
  for (const query of ["", " ", "x".repeat(51), "React&technology=Vue"]) await request(`/api/projects?technology=${query}`, 400);
  await request(feedback, 200);
  for (const id of ["abc", "0", "-1", "1.5", "01", "1e0", "9007199254740992"]) {
    await request(`/api/projects/${id}/feedback`, 400);
    await request(`/api/projects/${id}/feedback`, 400, post({ authorName: "Demo", content: "Hello" }));
  }
  await request("/api/projects/999/feedback", 404);
  await request("/api/projects/999/feedback", 404, post({ authorName: "Demo", content: "Hello" }));
  await request(feedback, 400, post('{"content":'));
  for (const body of [{}, null, [], 5, { authorName: 123, content: true }, { authorName: " ", content: " " }, { authorName: "x".repeat(61), content: "x".repeat(1001) }]) {
    const result = await request(feedback, 422, post(body));
    assert.ok(result.fields.authorName); assert.ok(result.fields.content);
  }
  for (const method of ["POST", "PUT", "PATCH", "DELETE"]) await request("/api/projects", 405, { method });
  for (const method of ["PUT", "PATCH", "DELETE"]) await request(feedback, 405, { method });
  assert.deepEqual(await readFile(file), original, "Rejected requests must not alter storage");
  const before = await request(feedback, 200);
  const created = await request(feedback, 201, post({ authorName: "  API Demo  ", content: "  API test feedback  ", id: 100000, projectId: 3, secret: "ignored" }));
  assert.deepEqual(Object.keys(created).sort(), ["authorName", "content", "id"]);
  assert.equal(created.authorName, "API Demo"); assert.equal(created.content, "API test feedback"); assert.notEqual(created.id, 100000);
  const after = await request(feedback, 200);
  assert.equal(after.length, before.length + 1); assert.deepEqual(after.at(-1), created);
  const concurrent = await Promise.all(Array.from({ length: 4 }, (_, i) => request(feedback, 201, post({ authorName: "Concurrent Demo", content: `Concurrent ${i}` }))));
  assert.equal(new Set(concurrent.map((item) => item.id)).size, 4);
  assert.equal((await request(feedback, 200)).length, before.length + 5);
  for (const path of ["/api/projects", feedback]) {
    const response = await fetch(base + path, { method: "HEAD" }); assert.equal(response.status, 200); assert.equal(await response.text(), ""); checks++;
    const options = await fetch(base + path, { method: "OPTIONS" }); assert.equal(options.status, 204); assert.ok(options.headers.get("allow").includes("GET")); checks++;
  }
  await writeFile(file, "deliberately invalid JSON for error testing");
  for (const [path, options] of [["/api/projects"], [feedback], [feedback, post({ authorName: "Demo", content: "Failure test" })]]) {
    assert.deepEqual(await request(path, 500, options), { error: "Something went wrong on the server" });
  }
  console.log(`PASS ${checks} real HTTP checks; validation leaves storage unchanged; concurrent writes retained; generic 500 responses verified.`);
} finally {
  await writeFile(file, original);
  assert.deepEqual(await readFile(file), original);
  console.log("Original submitted-feedback data restored byte-for-byte.");
}
