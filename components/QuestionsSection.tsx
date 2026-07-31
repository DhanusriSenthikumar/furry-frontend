"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError } from "@/lib/api";
import type { Question } from "@/lib/types";

function formatDate(value: string): string {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? ""
    : parsed.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/**
 * Customer questions with staff answers. Unanswered questions stay visible —
 * seeing that someone else already asked is useful even before a reply lands,
 * and it stops the same question being asked five times.
 */
export default function QuestionsSection({
  productId,
  accent = "amber",
}: {
  productId: string;
  accent?: "amber" | "emerald";
}) {
  const { user } = useAuth();
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [asked, setAsked] = useState(false);

  useEffect(() => {
    api
      .get<Question[]>(`/products/${productId}/questions`)
      .then(setQuestions)
      .catch(() => setQuestions([]));
  }, [productId]);

  const button =
    accent === "emerald" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-amber-600 hover:bg-amber-700";
  const answerChrome =
    accent === "emerald"
      ? "border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/40 dark:bg-emerald-950/20"
      : "border-amber-200 bg-amber-50/60 dark:border-amber-900/40 dark:bg-amber-950/20";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await api.post<Question>(`/products/${productId}/questions`, { body });
      setQuestions(await api.get<Question[]>(`/products/${productId}/questions`));
      setBody("");
      setAsked(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not post your question.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mt-12">
      <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Questions &amp; answers</h2>

      {user ? (
        <form
          onSubmit={handleSubmit}
          className="mt-4 flex flex-col gap-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
        >
          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Ask about this product</p>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Is this suitable for a senior cat?"
            rows={2}
            minLength={5}
            maxLength={500}
            required
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          {asked && !error && (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Thanks — our team will answer this on the page shortly.
            </p>
          )}
          <button
            type="submit"
            disabled={submitting || body.trim().length < 5}
            className={`w-fit rounded-full px-5 py-2 text-sm font-semibold text-white disabled:opacity-60 ${button}`}
          >
            {submitting ? "Posting…" : "Ask a question"}
          </button>
        </form>
      ) : (
        <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
          <Link href="/login" className="font-semibold underline">
            Sign in
          </Link>{" "}
          to ask a question about this product.
        </p>
      )}

      <div className="mt-6 flex flex-col gap-5">
        {questions === null ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading questions…</p>
        ) : questions.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            No questions yet — ask the first one and we&apos;ll answer it here.
          </p>
        ) : (
          questions.map((question) => (
            <div key={question.id} className="border-b border-zinc-100 pb-5 last:border-0 dark:border-zinc-800">
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Q: {question.body}</p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Asked by {question.user_name} · {formatDate(question.created_at)}
              </p>

              {question.answer ? (
                <div className={`mt-3 rounded-lg border p-3 ${answerChrome}`}>
                  <p className="text-sm text-zinc-800 dark:text-zinc-200">{question.answer.body}</p>
                  <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                    {question.answer.answered_by} · Furry Friends team
                  </p>
                </div>
              ) : (
                <p className="mt-2 text-xs font-medium text-zinc-400 dark:text-zinc-500">Awaiting an answer</p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
