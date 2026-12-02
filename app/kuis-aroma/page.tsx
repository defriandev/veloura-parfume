"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import { SEED_PRODUCTS } from "@/lib/data/products";
import { ProductCard } from "@/components/catalog/ProductCard";

const QUESTIONS = [
  {
    id: "mood",
    title: "1. Kapan parfum ini paling sering Anda gunakan?",
    options: [
      { label: "Malam hari & acara spesial", value: "evening" },
      { label: "Siang hari, kantor, & aktivitas harian", value: "daytime" },
      { label: "Sepanjang hari & segala suasana", value: "allday" },
    ],
  },
  {
    id: "family",
    title: "2. Karakter aroma mana yang paling Anda sukai?",
    options: [
      { label: "Hangat, resin & vanila (Amber)", value: "amber" },
      { label: "Kayu kering & akar tanah (Woody)", value: "woody" },
      { label: "Bunga mawar & elegan (Floral)", value: "floral" },
      { label: "Segar sitrus & mineral laut (Citrus)", value: "citrus" },
      { label: "Rempah hangat & eksotis (Spicy)", value: "spicy" },
    ],
  },
  {
    id: "category",
    title: "3. Preferensi profil wewangian?",
    options: [
      { label: "Unisex (seimbang)", value: "unisex" },
      { label: "Maskulin (Pria)", value: "pria" },
      { label: "Feminin (Wanita)", value: "wanita" },
    ],
  },
] as const;

export default function ScentQuizPage() {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResult, setShowResult] = useState(false);

  const recommendations = [...SEED_PRODUCTS]
    .map((p) => {
      let score = 0;
      if (answers.family && p.scentFamily === answers.family) score += 3;
      if (answers.category && p.category === answers.category) score += 2;
      if (answers.mood === "evening" && p.longevity.includes("12")) score += 1;
      if (answers.mood === "daytime" && p.scentFamily === "citrus") score += 1;
      return { product: p, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.product);

  const allAnswered = QUESTIONS.every((q) => Boolean(answers[q.id]));

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-10 px-4 py-12 sm:px-6">
      <div className="border-b border-border-subtle pb-5">
        <span className="font-mono text-xs text-accent">Fase 2 — Rekomendasi Aroma</span>
        <h1 className="mt-1 font-sans text-4xl font-bold tracking-[-0.02em] text-foreground">
          Kuis Temukan Parfum Anda
        </h1>
        <p className="mt-2 text-sm text-muted">
          Jawab 3 pertanyaan singkat untuk mendapatkan rekomendasi komposisi aroma yang paling
          sesuai dengan karakter Anda.
        </p>
      </div>

      {!showResult ? (
        <div className="space-y-8">
          {QUESTIONS.map((q) => (
            <section key={q.id} className="space-y-3 border border-border-subtle bg-surface p-6">
              <h2 className="font-sans text-lg font-bold text-foreground">{q.title}</h2>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {q.options.map((opt) => {
                  const selected = answers[q.id] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.value }))}
                      className={`border px-4 py-3 text-left font-mono text-xs transition-colors ${
                        selected
                          ? "border-accent bg-surface-elevated font-semibold text-foreground"
                          : "border-border-subtle bg-background text-muted hover:text-foreground"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}

          <button
            type="button"
            disabled={!allAnswered}
            onClick={() => setShowResult(true)}
            className="inline-flex items-center gap-2 bg-foreground px-6 py-3 font-mono text-xs text-background hover:bg-accent disabled:opacity-40"
          >
            <span>Lihat Rekomendasi Saya</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-2xl font-bold text-foreground">
              3 Rekomendasi Terbaik untuk Anda
            </h2>
            <button
              type="button"
              onClick={() => {
                setShowResult(false);
                setAnswers({});
              }}
              className="inline-flex items-center gap-1.5 border border-border-subtle px-3 py-2 font-mono text-xs text-muted hover:text-foreground"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Ulangi Kuis
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {recommendations.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <Link href="/produk" className="inline-block font-mono text-xs text-accent underline">
            Lihat seluruh katalog parfum
          </Link>
        </div>
      )}
    </main>
  );
}
