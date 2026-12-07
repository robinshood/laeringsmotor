"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { FAQ_ITEMS } from "@/content/faq";

export function Faq() {
  const [openIds, setOpenIds] = useState<string[]>([]);
  const [showAll, setShowAll] = useState(false);

  const visibleItems = showAll ? FAQ_ITEMS : FAQ_ITEMS.slice(0, 3);

  function toggleRow(id: string) {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }

  return (
    <section
      id="faq"
      data-testid="section-faq"
      aria-labelledby="faq-heading"
      className="w-full bg-[var(--surface)] text-[var(--ink)]"
    >
      <div className="nl-container py-[36px]">
        <h2 id="faq-heading" className="type-title-l m-0 mb-[20px] text-left text-[var(--ink)]">
          Frequently asked questions
        </h2>

        <div className="border-2 border-[var(--surface-weak-2)] rounded-[8px] px-[24px] py-[32px] bg-[var(--surface)]">
          <div className="flex flex-col">
            {visibleItems.map((item, idx) => {
              const isOpen = openIds.includes(item.id);
              const panelId = `${item.id}-panel`;
              const btnId = `${item.id}-btn`;
              return (
                <div
                  key={item.id}
                  data-testid="faq-row"
                  className={idx > 0 ? "border-t border-[var(--surface-weak-2)] pt-[8px] mt-[8px]" : ""}
                >
                  <h3 className="m-0">
                    <button
                      id={btnId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleRow(item.id)}
                      className={`w-full min-h-[56px] p-[16px] rounded-[8px] border-0 text-left flex items-center gap-[16px] cursor-pointer transition-colors ${
                        isOpen
                          ? "bg-[var(--primary-tint)] text-[var(--ink)]"
                          : "bg-transparent text-[var(--ink)] hover:bg-[var(--primary-tint)]"
                      }`}
                    >
                      <ChevronDown
                        className={`w-[24px] h-[24px] shrink-0 text-[var(--ink)] transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                      <span className="text-[16px] leading-[24px] font-semibold">{item.question}</span>
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    hidden={!isOpen}
                    className="grid transition-[grid-template-rows] duration-200"
                    style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
                  >
                    <div className="overflow-hidden">
                      <p className="type-body-1 m-0 pt-[8px] px-[16px] pb-[16px] pl-[56px] text-[var(--ink)]">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-[20px] flex justify-center">
            <button
              type="button"
              data-testid="faq-toggle-all"
              onClick={() => setShowAll((prev) => !prev)}
              className="inline-flex items-center gap-[6px] px-[12px] py-[8px] rounded-[8px] border-0 bg-transparent type-action text-[var(--ink)] hover:bg-[var(--primary-tint)] cursor-pointer"
            >
              <span>
                {showAll ? "Show less" : `Show all ${FAQ_ITEMS.length} frequently asked questions`}
              </span>
              {showAll ? (
                <ChevronUp className="w-[18px] h-[18px]" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-[18px] h-[18px]" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
