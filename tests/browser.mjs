import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFile, writeFile, mkdir } from "node:fs/promises";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3100";
const store = new URL("../data/feedback.json", import.meta.url);
const catalogue = new URL("../data/projects.json", import.meta.url);
const original = await readFile(store);
const originalCatalogue = await readFile(catalogue);
await mkdir(new URL("../test-results/", import.meta.url), { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext();
const page = await context.newPage();
const pageErrors = [], consoleErrors = [];
page.on("pageerror", (error) => pageErrors.push(error.message));
page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });
const waitText = (text) => page.getByText(text, { exact: true }).waitFor();
let checks = 0;
async function check(name, action) { await action(); checks++; console.log(`PASS ${name}`); }
try {
  await check("home navigation, loading, active link and server-provided catalogue", async () => {
    await page.goto(base);
    await page.getByRole("link", { name: "Explore Projects" }).click();
    await waitText("Loading projects...");
    await page.getByRole("heading", { name: "Projects", exact: true }).waitFor();
    await page.waitForResponse((r) => r.url() === `${base}/api/projects` && r.status() === 200);
    assert.ok(await page.getByRole("link", { name: "Projects", exact: true }).getAttribute("aria-current"));
  });
  await check("technology filtering, empty state and successful recovery", async () => {
    await page.getByLabel("Filter by technology").selectOption("Vue");
    await page.waitForResponse((r) => r.url().includes("technology=Vue"));
    await page.getByRole("heading", { name: "Garden Notes", exact: true }).waitFor();
    assert.equal(await page.getByRole("heading", { name: "Study Timer", exact: true }).count(), 0);
    await page.getByLabel("Filter by technology").selectOption("Rust"); await waitText("No projects use this technology yet.");
    await page.getByLabel("Filter by technology").selectOption(""); await page.getByRole("heading", { name: "Study Timer", exact: true }).waitFor();
  });
  await check("out-of-order project reads cannot replace the latest filter", async () => {
    let release;
    const gate = new Promise((resolve) => { release = resolve; });
    await page.route("**/api/projects?technology=Vue", async (route) => { await gate; try { await route.fulfill({ json: [{ id: 3, title: "Stale response", technologies: "Vue", summary: "Old" }] }); } catch {} });
    await page.getByLabel("Filter by technology").selectOption("Vue");
    await page.getByLabel("Filter by technology").selectOption("React");
    await page.getByRole("heading", { name: "Study Timer", exact: true }).waitFor();
    release(); await page.unrouteAll({ behavior: "wait" });
    assert.equal(await page.getByText("Stale response").count(), 0);
  });
  await check("project HTTP error, network failure and retry", async () => {
    await page.route("**/api/projects*", (route) => route.fulfill({ status: 500, json: { error: "Temporary API failure" } }));
    await page.getByRole("button", { name: "Refresh projects" }).click(); await page.getByRole("alert").filter({ hasText: "Temporary API failure" }).waitFor();
    await page.unrouteAll();
    await page.route("**/api/projects*", (route) => route.abort("failed"));
    await page.getByRole("button", { name: "Refresh projects" }).click(); await page.getByRole("alert").filter({ hasText: "Projects could not be loaded" }).waitFor();
    await page.unrouteAll(); await page.getByRole("button", { name: "Refresh projects" }).click(); await page.getByRole("heading", { name: "Study Timer", exact: true }).waitFor();
    await page.getByLabel("Filter by technology").selectOption("");
    await page.getByRole("heading", { name: "Book Corner", exact: true }).waitFor();
  });
  await check("all detail pages, metadata and notes persistence/reset", async () => {
    await page.getByLabel("Browsing notes").fill("Regression note");
    for (const title of ["Study Timer", "Book Corner", "Garden Notes"]) {
      await page.getByRole("link").filter({ hasText: title }).click();
      await page.getByRole("heading", { name: title, exact: true }).waitFor();
      await page.waitForFunction((value) => document.title.includes(value), title);
      assert.equal(await page.getByLabel("Browsing notes").inputValue(), "Regression note");
      await page.getByRole("link", { name: "Back to projects" }).click();
    }
    await page.getByRole("link", { name: "Home", exact: true }).click();
    await page.getByRole("link", { name: "Explore Projects" }).click();
    assert.equal(await page.getByLabel("Browsing notes").inputValue(), "");
  });
  await check("not-found pages", async () => {
    for (const path of ["/projects/999", "/projects/abc", "/missing"]) assert.equal((await page.goto(base + path)).status(), 404);
  });
  await check("feedback loading, empty state and read failure/recovery", async () => {
    let release; const gate = new Promise((resolve) => { release = resolve; });
    await page.route("**/api/projects/1/feedback", async (route) => { await gate; await route.fulfill({ json: [] }); });
    await page.goto(`${base}/projects/1`); await waitText("Loading feedback..."); release(); await waitText("No feedback yet. Be the first!");
    await page.unrouteAll();
    await page.route("**/api/projects/1/feedback", (route) => route.abort("failed"));
    await page.getByRole("button", { name: "Refresh feedback" }).click(); await page.getByRole("alert").filter({ hasText: "Feedback could not be loaded" }).waitFor();
    await page.unrouteAll(); await page.getByRole("button", { name: "Refresh feedback" }).click(); await waitText("The idea is clear and useful.");
  });
  await check("real server field validation and accessible messages", async () => {
    await page.getByRole("button", { name: "Send feedback" }).click();
    await waitText("Your name must contain 1 to 60 characters."); await waitText("Feedback must contain 1 to 1000 characters.");
    for (const label of ["Your name", "Feedback"]) {
      const field = page.getByLabel(label, { exact: true });
      assert.equal(await field.getAttribute("aria-invalid"), "true");
      assert.ok(await field.getAttribute("aria-describedby"));
    }
  });
  await check("write network failure retains inputs and enables retry", async () => {
    await page.getByLabel("Your name", { exact: true }).fill("Browser Demo");
    await page.getByLabel("Feedback", { exact: true }).fill("Browser verification feedback.");
    await page.route("**/api/projects/1/feedback", (route) => route.request().method() === "POST" ? route.abort("failed") : route.continue());
    await page.getByRole("button", { name: "Send feedback" }).click();
    await page.getByRole("alert").filter({ hasText: "Could not confirm submission" }).waitFor();
    assert.equal(await page.getByLabel("Your name", { exact: true }).inputValue(), "Browser Demo");
    assert.equal(await page.getByRole("button", { name: "Send feedback" }).isEnabled(), true);
    await page.unrouteAll();
  });
  await check("pending controls, successful write, immediate list update and persisted data", async () => {
    let release; const gate = new Promise((resolve) => { release = resolve; });
    await page.route("**/api/projects/1/feedback", async (route) => { if (route.request().method() === "POST") await gate; await route.continue(); });
    await page.getByRole("button", { name: "Send feedback" }).click();
    await page.getByRole("button", { name: "Sending..." }).waitFor();
    assert.equal(await page.getByRole("button", { name: "Sending..." }).isDisabled(), true);
    assert.equal(await page.getByLabel("Your name", { exact: true }).isDisabled(), true);
    release(); await waitText("Thanks! Your feedback was saved."); await waitText("Browser verification feedback.");
    assert.equal(await page.getByLabel("Your name", { exact: true }).inputValue(), ""); await page.unrouteAll();
    const html = await (await fetch(`${base}/projects/1`)).text(); assert.ok(html.includes("Browser verification feedback."), "Revalidated server HTML contains saved feedback");
    await page.reload(); await waitText("Browser verification feedback.");
  });
  await check("keyboard navigation and responsive layouts at 320/390/768/1440", async () => {
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const path of ["/", "/projects", "/projects/1"]) {
        await page.goto(base + path);
        if (path === "/projects") await page.getByText("Loading projects...", { exact: true }).waitFor({ state: "hidden" });
        if (path === "/projects/1") await page.getByText("Loading feedback...", { exact: true }).waitFor({ state: "hidden" });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `No horizontal overflow ${width} ${path}`);
        await page.screenshot({ path: `test-results/${width}-${path === "/" ? "home" : path.replaceAll("/", "-")}.png`, fullPage: true });
      }
    }
    await page.getByLabel("Your name", { exact: true }).focus(); await page.keyboard.press("Tab");
    assert.equal(await page.getByLabel("Feedback", { exact: true }).evaluate((node) => node === document.activeElement), true);
    await page.keyboard.press("Tab"); assert.equal(await page.getByRole("button", { name: "Send feedback" }).evaluate((node) => node === document.activeElement), true);
  });
  await check("no unexpected browser runtime, hydration or console errors", async () => {
    assert.deepEqual(pageErrors, []);
    const unexpected = consoleErrors.filter((text) => !/Failed to load resource|net::ERR_FAILED/.test(text));
    assert.deepEqual(unexpected, []);
    console.log(`Expected console resource errors from deliberate 404/422/500/network tests: ${consoleErrors.length}`);
  });
  await check("real server error boundary and retry after storage repair", async () => {
    await writeFile(catalogue, "invalid JSON for deliberate error-boundary test");
    await page.goto(`${base}/projects`);
    await page.getByRole("heading", { name: "Something went wrong", exact: true }).waitFor();
    await writeFile(catalogue, originalCatalogue);
    await page.getByRole("button", { name: "Try again" }).click();
    await page.getByRole("heading", { name: "Projects", exact: true }).waitFor();
  });
  console.log(`PASS ${checks} browser scenarios; 12 responsive screenshots saved in test-results/.`);
} finally {
  await writeFile(store, original); await writeFile(catalogue, originalCatalogue);
  await browser.close();
  console.log("Original data restored byte-for-byte.");
}
