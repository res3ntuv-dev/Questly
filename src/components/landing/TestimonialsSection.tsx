"use client";

import { useState, useEffect } from "react";
import { useLanguage } from "@/lib/language-context";

const TESTIMONIAL_COLORS = ["#FFE500", "#B8FF57", "#00D4FF", "#FF6B6B", "#FFE500", "#B8FF57"];

type Review = {
  id: string;
  name: string;
  age: string | null;
  tag: string | null;
  text: string;
  stars: number;
};

export function TestimonialsSection() {
  const { tString: getText } = useLanguage();
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    fetch("/api/reviews")
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setReviews(Array.isArray(d) ? d : []))
      .catch(() => setReviews([]));
  }, []);

  if (reviews.length === 0) return null;

  return (
    <section className="py-20 max-w-6xl mx-auto px-6">
      <div className="text-center mb-12">
        <div className="nb-badge mb-4 inline-flex" style={{ backgroundColor: "#FFE500" }}>
          {getText("testimonials.badgeReal")}
        </div>
        <h2 className="text-4xl font-black">{getText("testimonials.titleReal")}</h2>
        <p className="font-medium mt-2" style={{ color: "#555" }}>
          {getText("testimonials.subtitleReal")}
        </p>
      </div>
      <div className="grid md:grid-cols-3 gap-6">
        {reviews.map((review, i) => (
          <div key={review.id} className="nb-card p-6">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-xl mb-4"
              style={{ backgroundColor: TESTIMONIAL_COLORS[i % TESTIMONIAL_COLORS.length], border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}
            >
              &ldquo;
            </div>
            <div className="flex gap-0.5 mb-3">
              {Array.from({ length: review.stars }).map((_, s) => (
                <span key={s} style={{ fontSize: "0.9rem" }}>⭐</span>
              ))}
            </div>
            <p className="font-medium mb-4" style={{ color: "#333", lineHeight: "1.7", fontSize: "0.95rem" }}>
              {review.text}
            </p>
            <div>
              <p className="font-black text-sm">{review.name}{review.age ? `, ${review.age}` : ""}</p>
              {review.tag && (
                <span className="nb-badge" style={{ backgroundColor: TESTIMONIAL_COLORS[i % TESTIMONIAL_COLORS.length], fontSize: "0.7rem" }}>{review.tag}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
