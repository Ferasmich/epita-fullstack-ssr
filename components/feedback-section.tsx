"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Feedback } from "@/lib/projects";

type Props = { projectId: number; initialFeedback: Feedback[] };
const inputClass = "mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus-visible:outline-blue-600 disabled:opacity-60";

// Adapted from the advanced ProjectShelf feedback form and GET refresh flow.
export function FeedbackSection({ projectId, initialFeedback }: Props) {
  const [feedback, setFeedback] = useState(initialFeedback);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const readVersion = useRef(0);
  const errorRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    const version = ++readVersion.current;
    async function load() {
      try {
        const response = await fetch(`/api/projects/${projectId}/feedback`, { signal: controller.signal, cache: "no-store" });
        const body = await response.json();
        if (!response.ok) throw new Error(body.error ?? `The API answered ${response.status}`);
        if (!controller.signal.aborted && version === readVersion.current) setFeedback(body);
      } catch {
        if (!controller.signal.aborted && version === readVersion.current) setListError("Feedback could not be loaded. Check your connection and refresh feedback.");
      } finally {
        if (!controller.signal.aborted && version === readVersion.current) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [projectId, attempt]);

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    // An earlier read must not replace feedback that was just saved.
    ++readVersion.current;
    setLoading(false);
    setPending(true); setError(""); setFields({}); setMessage("");
    try {
      const response = await fetch(`/api/projects/${projectId}/feedback`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ authorName: data.get("authorName"), content: data.get("content") }),
      });
      const body = await response.json();
      if (!response.ok) {
        setError(body.error ?? `The API answered ${response.status}`);
        setFields(body.fields ?? {});
        requestAnimationFrame(() => errorRef.current?.focus());
      } else {
        setFeedback((items) => [...items, body]);
        setListError("");
        form.reset();
        setMessage("Thanks! Your feedback was saved.");
      }
    } catch {
      setError("Could not confirm submission. Check your connection and refresh feedback before trying again.");
    } finally {
      setPending(false);
    }
  }
  return (
    <section aria-labelledby="feedback-heading" className="mt-8 border-t border-slate-100 pt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="feedback-heading" className="text-lg font-semibold text-slate-900">Feedback ({feedback.length})</h2>
        <button type="button" disabled={pending} onClick={() => { setLoading(true); setListError(""); setAttempt(attempt + 1); }} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-blue-700 focus-visible:outline-blue-600 disabled:opacity-60">Refresh feedback</button>
      </div>
      {loading && <p role="status" className="mt-4 text-sm text-slate-600">Loading feedback...</p>}
      {listError && <p role="alert" className="mt-4 text-sm text-red-700">{listError}</p>}
      {!loading && !listError && feedback.length === 0 && <p className="mt-4 text-slate-600">No feedback yet. Be the first!</p>}
      <ul className="mt-4 space-y-3">
        {feedback.map((item) => <li key={item.id} className="rounded-lg border border-slate-100 bg-slate-50 p-5">
          <p className="break-words text-sm leading-7 text-slate-600">{item.content}</p>
          <p className="mt-3 break-words text-xs font-semibold text-slate-700">{item.authorName}</p>
        </li>)}
      </ul>
      <form onSubmit={handleAdd} noValidate aria-busy={pending} className="mt-8 space-y-4">
        <h3 className="font-semibold text-slate-900">Add feedback</h3>
        <p className="text-sm text-slate-600">Use a demonstration name. All fields are required.</p>
        <p ref={errorRef} tabIndex={-1} role="alert" className="text-sm text-red-700">{error}</p>
        <div>
          <label htmlFor="feedback-name" className="text-sm font-medium text-slate-800">Your name</label>
          <input id="feedback-name" name="authorName" required maxLength={60} disabled={pending} aria-invalid={Boolean(fields.authorName)} aria-describedby={fields.authorName ? "feedback-name-error" : undefined} className={inputClass} />
          {fields.authorName && <p id="feedback-name-error" className="mt-1 text-sm text-red-700">{fields.authorName}</p>}
        </div>
        <div>
          <label htmlFor="feedback-content" className="text-sm font-medium text-slate-800">Feedback</label>
          <textarea id="feedback-content" name="content" required maxLength={1000} rows={4} disabled={pending} aria-invalid={Boolean(fields.content)} aria-describedby={fields.content ? "feedback-content-error" : undefined} className={inputClass} />
          {fields.content && <p id="feedback-content-error" className="mt-1 text-sm text-red-700">{fields.content}</p>}
        </div>
        <button type="submit" disabled={pending} className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 disabled:opacity-60">{pending ? "Sending..." : "Send feedback"}</button>
        <p role="status" className="text-sm text-blue-700">{message}</p>
      </form>
    </section>
  );
}
