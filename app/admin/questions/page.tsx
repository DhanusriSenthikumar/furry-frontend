"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import type { Question } from "@/lib/types";

function formatDate(value: string): string {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? ""
    : parsed.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/**
 * The staff answer queue: every customer question still waiting on a reply,
 * oldest first, answered in place. Answers publish straight to the product page.
 */
export default function AdminQuestionsPage() {
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function load() {
    api
      .get<Question[]>("/questions/unanswered")
      .then(setQuestions)
      .catch(() => setQuestions([]));
  }

  useEffect(load, []);

  async function submitAnswer(questionId: string) {
    const body = (drafts[questionId] ?? "").trim();
    if (!body) return;
    setError(null);
    setBusyId(questionId);
    try {
      await api.post(`/questions/${questionId}/answer`, { body });
      setDrafts((d) => {
        const next = { ...d };
        delete next[questionId];
        return next;
      });
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not post the answer.");
    } finally {
      setBusyId(null);
    }
  }

  async function dismiss(questionId: string) {
    if (!confirm("Delete this question without answering it?")) return;
    setError(null);
    try {
      await api.delete(`/questions/${questionId}`);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not delete the question.");
    }
  }

  if (questions === null) {
    return <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading…</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Customer questions</h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          {questions.length === 0
            ? "Nothing waiting — every question has been answered."
            : `${questions.length} question${questions.length === 1 ? "" : "s"} waiting for a reply.`}
        </p>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex flex-col gap-4">
        {questions.map((question) => (
          <div key={question.id} className="flex flex-col gap-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              {question.product_slug ? (
                <Link
                  href={`/products/${question.product_slug}`}
                  className="text-sm font-semibold text-amber-700 hover:underline dark:text-amber-400"
                >
                  {question.product_name || "Product"}
                </Link>
              ) : (
                <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  {question.product_name || "Product"}
                </span>
              )}
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                {question.user_name} · {formatDate(question.created_at)}
              </span>
            </div>

            <p className="text-sm text-zinc-900 dark:text-zinc-50">{question.body}</p>

            <textarea
              value={drafts[question.id] ?? ""}
              onChange={(e) => setDrafts((d) => ({ ...d, [question.id]: e.target.value }))}
              placeholder="Write the answer customers will see on the product page…"
              rows={2}
              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
            />

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => submitAnswer(question.id)}
                disabled={busyId === question.id || !(drafts[question.id] ?? "").trim()}
                className="rounded-full bg-amber-600 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
              >
                {busyId === question.id ? "Posting…" : "Post answer"}
              </button>
              <button
                type="button"
                onClick={() => dismiss(question.id)}
                className="text-sm text-zinc-400 hover:text-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
