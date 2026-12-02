"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Star } from "lucide-react";

interface ReviewItem {
  id: string;
  author_name: string;
  rating: number;
  komentar: string;
  createdAt: string;
}

export function ProductReviews({
  productId,
  accentColor,
}: {
  productId: string;
  accentColor: string;
}) {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [rating, setRating] = useState(5);
  const [komentar, setKomentar] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/reviews?productId=${encodeURIComponent(productId)}`)
      .then((r) => r.json())
      .then((json: { reviews?: ReviewItem[] }) => {
        if (active) setReviews(json.reviews || []);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [productId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: productId, rating, komentar }),
      });
      const json = (await res.json()) as {
        review?: ReviewItem;
        error?: string;
      };
      if (!res.ok || !json.review) {
        setError(json.error || "Gagal mengirim ulasan");
      } else {
        setReviews((prev) => [json.review as ReviewItem, ...prev]);
        setKomentar("");
      }
    } catch {
      setError("Terjadi gangguan jaringan");
    } finally {
      setSubmitting(false);
    }
  };

  const avg =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : "—";

  return (
    <section
      aria-labelledby="heading-reviews"
      className="space-y-6 border-t border-border-subtle pt-12"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h2
          id="heading-reviews"
          className="font-sans text-3xl font-bold tracking-[-0.02em] text-foreground"
        >
          Ulasan &amp; Rating
        </h2>
        <div className="flex items-center gap-2 font-mono text-xs text-muted">
          <Star
            className="h-4 w-4 fill-current"
            style={{ color: accentColor }}
            aria-hidden="true"
          />
          <span className="font-semibold text-foreground">{avg}</span>
          <span>({reviews.length} ulasan)</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 border border-border-subtle bg-surface p-5 lg:col-span-5"
        >
          <p className="font-mono text-xs font-semibold text-foreground">Tulis Ulasan Anda</p>
          {error && <p className="font-mono text-xs text-red-600">{error}</p>}
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`Beri ${star} bintang`}
                className="p-0.5"
              >
                <Star
                  className={`h-4 w-4 ${star <= rating ? "fill-current" : "text-muted/40"}`}
                  style={star <= rating ? { color: accentColor } : undefined}
                />
              </button>
            ))}
          </div>
          <textarea
            required
            rows={3}
            value={komentar}
            onChange={(e) => setKomentar(e.target.value)}
            placeholder="Ceritakan pengalaman aroma dan ketahanan parfum ini..."
            className="w-full border border-border-subtle bg-background p-3 text-xs text-foreground focus:border-accent focus:outline-none"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-foreground py-2.5 font-mono text-xs text-background hover:bg-accent disabled:opacity-50"
          >
            {submitting ? "Mengirim..." : "Kirim Ulasan"}
          </button>
        </form>

        <div className="space-y-3 lg:col-span-7">
          {reviews.length === 0 ? (
            <div className="border border-border-subtle bg-surface p-6 font-mono text-xs text-muted">
              Belum ada ulasan untuk parfum ini. Jadilah yang pertama mengulas!
            </div>
          ) : (
            reviews.map((rev) => (
              <div key={rev.id} className="space-y-2 border border-border-subtle bg-surface p-4">
                <div className="flex items-center justify-between">
                  <span className="font-sans text-xs font-bold text-foreground">
                    {rev.author_name}
                  </span>
                  <span className="font-mono text-xs" style={{ color: accentColor }}>
                    {"★".repeat(rev.rating)}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-muted">{rev.komentar}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
