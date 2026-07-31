"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError } from "@/lib/api";
import { StarIcon } from "@/components/icons";
import type { Review, ReviewEligibility } from "@/lib/types";

function Stars({ value, onChange }: { value: number; onChange?: (v: number) => void }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(n)}
          className={onChange ? "cursor-pointer" : "cursor-default"}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
        >
          <StarIcon filled={n <= value} className={n <= value ? "text-amber-500" : "text-zinc-300 dark:text-zinc-600"} />
        </button>
      ))}
    </div>
  );
}

export default function ReviewsSection({ productId }: { productId: string }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[] | null>(null);
  // Whether this visitor may review, decided by the backend against their order
  // history — so the form is only shown when it will actually be accepted.
  const [eligibility, setEligibility] = useState<ReviewEligibility | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get<Review[]>(`/products/${productId}/reviews`)
      .then(setReviews)
      .catch(() => setReviews([]));
  }, [productId]);

  useEffect(() => {
    // Re-run on sign-in: the answer depends on who's asking.
    api
      .get<ReviewEligibility>(`/products/${productId}/reviews/eligibility`)
      .then(setEligibility)
      .catch(() => setEligibility(null));
  }, [productId, user]);

  const myReview = reviews?.find((r) => r.user_id === user?.id);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await api.post<Review>(`/products/${productId}/reviews`, { rating, comment });
      const updated = await api.get<Review[]>(`/products/${productId}/reviews`);
      setReviews(updated);
      setComment("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not submit review.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mt-16">
      <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Reviews</h2>

      {eligibility?.can_review && (
        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            {myReview ? "Update your review" : "Write a review"}
          </p>
          <Stars value={rating} onChange={setRating} />
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience…"
            rows={3}
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-fit rounded-full bg-amber-600 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
          >
            {submitting ? "Submitting…" : myReview ? "Update review" : "Submit review"}
          </button>
        </form>
      )}

      {eligibility && !eligibility.can_review && (
        <p className="mt-4 rounded-xl border border-zinc-200 p-4 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
          {eligibility.reason}.{" "}
          {!user && (
            <Link href="/login" className="font-semibold text-amber-700 hover:underline dark:text-amber-400">
              Sign in
            </Link>
          )}
        </p>
      )}

      <div className="mt-6 flex flex-col gap-4">
        {reviews === null ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading reviews…</p>
        ) : reviews.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">No reviews yet — be the first to share your thoughts.</p>
        ) : (
          reviews.map((review) => (
            <div key={review.id} className="border-b border-zinc-100 pb-4 dark:border-zinc-800">
              <div className="flex flex-wrap items-center gap-2">
                <Stars value={review.rating} />
                <span className="text-sm font-medium text-zinc-900 dark:text-zinc-50">{review.user_name}</span>
                {review.verified_purchase && (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400">
                    Verified purchase
                  </span>
                )}
              </div>
              {review.comment && <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">{review.comment}</p>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
