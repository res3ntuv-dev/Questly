"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useLanguage } from "@/lib/language-context";

export function FaqAccordion() {
  const { t } = useLanguage();
  const getText = (key: string) => t(key) as string;
  const faqs = (t("faq.items") as unknown as Array<{ q: string; a: string }>) || [];
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section id="faq" style={{ borderTop: "3px solid #000" }} className="py-20 max-w-3xl mx-auto px-6">
      <div className="text-center mb-12">
        <div className="nb-badge mb-4 inline-flex" style={{ backgroundColor: "#00D4FF" }}>{getText("faq.badge")}</div>
        <h2 className="text-4xl font-black">{getText("faq.title")}</h2>
      </div>
      <div className="space-y-4">
        {faqs.map((faq, i) => {
          const isOpen = openFaq === i;
          const headingId = `faq-heading-${i}`;
          const panelId = `faq-panel-${i}`;
          return (
            <div key={i} className="nb-card overflow-hidden">
              <h3>
                <button
                  id={headingId}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenFaq(isOpen ? null : i)}
                  className="w-full flex items-start justify-between gap-4 p-6 text-left"
                  style={{ background: "none", border: "none", cursor: "pointer", font: "inherit" }}
                >
                  <span className="font-black text-lg leading-tight">{faq.q}</span>
                  <ChevronDown
                    size={20}
                    aria-hidden="true"
                    className="flex-shrink-0 mt-1"
                    style={{
                      transition: "transform 200ms ease",
                      transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                    }}
                  />
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={headingId}
                hidden={!isOpen}
              >
                <p
                  className="font-medium px-6 pb-6"
                  style={{ color: "#444", lineHeight: "1.7" }}
                >
                  {faq.a}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
