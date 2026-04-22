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

const FALLBACK_REVIEWS_PL: Review[] = [
  { id: "demo-1", name: "Kasia", age: "22", tag: "studentka ADHD", text: "W końcu mogę zacząć zadania bez paraliżu. Questly rozbija wszystko na tak małe kroki, że nie czuję lęku.", stars: 5 },
  { id: "demo-2", name: "Michał", age: "28", tag: "programista", text: "Tryb Kryzysowy uratował mi życie wiele razy. Gdy wszystko się wali, w 30 sekund mam plan działania.", stars: 5 },
  { id: "demo-3", name: "Ania", age: "19", tag: "liceum", text: "Gamifikacja naprawdę działa! Streak motywuje mnie bardziej niż cokolwiek innego. Nie chcę przerwać passy.", stars: 5 },
];

const FALLBACK_REVIEWS_EN: Review[] = [
  { id: "demo-1", name: "Kate", age: "22", tag: "ADHD student", text: "I can finally start tasks without paralysis. Questly breaks everything into such small steps that I don't feel anxiety.", stars: 5 },
  { id: "demo-2", name: "Michael", age: "28", tag: "developer", text: "Crisis Mode saved my life many times. When everything falls apart, I have an action plan in 30 seconds.", stars: 5 },
  { id: "demo-3", name: "Anna", age: "19", tag: "high school", text: "Gamification really works! Streak motivates me more than anything else. I don't want to break the chain.", stars: 5 },
];

export function TestimonialsSection() {
  const { t, lang } = useLanguage();
  const getText = (key: string) => t(key) as string;

  const FALLBACK_REVIEWS = lang === "pl" ? FALLBACK_REVIEWS_PL : FALLBACK_REVIEWS_EN;
  const [reviews, setReviews] = useState<Review[]>(FALLBACK_REVIEWS);
  const [reviewsLoaded, setReviewsLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/reviews")
      .then((r) => r.ok ? r.json() : [])
      .then((d) => { setReviews(Array.isArray(d) && d.length > 0 ? d : FALLBACK_REVIEWS); setReviewsLoaded(true); })
      .catch(() => setReviewsLoaded(true));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const hasRealReviews = reviewsLoaded && reviews.length > 0 && reviews[0].id !== "demo-1";

  return (
    <section className="py-20 max-w-6xl mx-auto px-6">
      <div className="text-center mb-12">
        <div className="nb-badge mb-4 inline-flex" style={{ backgroundColor: "#FFE500" }}>
          {hasRealReviews ? getText("testimonials.badgeReal") : getText("testimonials.badgeDemo")}
        </div>
        <h2 className="text-4xl font-black">
          {hasRealReviews ? getText("testimonials.titleReal") : getText("testimonials.titleDemo")}
        </h2>
        <p className="font-medium mt-2" style={{ color: "#555" }}>
          {hasRealReviews ? getText("testimonials.subtitleReal") : getText("testimonials.subtitleDemo")}
        </p>
        {!hasRealReviews && (
          <p className="text-xs font-medium mt-2" style={{ color: "#888" }}>
            {getText("testimonials.note")}
          </p>
        )}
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
