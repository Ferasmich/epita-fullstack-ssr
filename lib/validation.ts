import type { FeedbackInput } from "@/lib/projects";

export function validateFeedback(body: unknown):
  { ok: true; data: FeedbackInput } | { ok: false; fields: Record<string, string> } {
  const input = typeof body === "object" && body !== null && !Array.isArray(body)
    ? body as Record<string, unknown> : {};
  // Adapted from the advanced ProjectShelf validator: trim strings, then check lengths.
  const authorName = typeof input.authorName === "string" ? input.authorName.trim() : "";
  const content = typeof input.content === "string" ? input.content.trim() : "";
  const fields: Record<string, string> = {};
  if (!authorName || authorName.length > 60) fields.authorName = "Your name must contain 1 to 60 characters.";
  if (!content || content.length > 1000) fields.content = "Feedback must contain 1 to 1000 characters.";
  return Object.keys(fields).length ? { ok: false, fields } : { ok: true, data: { authorName, content } };
}
