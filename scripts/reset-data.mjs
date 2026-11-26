import { copyFile } from "node:fs/promises";
await copyFile(new URL("../data/seed/feedback.json", import.meta.url), new URL("../data/feedback.json", import.meta.url));
console.log("Submitted feedback reset. Original fictional projects and feedback preserved.");
