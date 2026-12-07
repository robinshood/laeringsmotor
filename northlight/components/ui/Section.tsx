import React from "react";

interface SectionProps {
  id?: string;
  bg?: "surface" | "surface-weak" | "ink";
  className?: string;
  innerClassName?: string;
  ariaLabelledBy?: string;
  children: React.ReactNode;
}

const BG_MAP = {
  surface: "bg-[var(--surface)] text-[var(--ink)]",
  "surface-weak": "bg-[var(--surface-weak)] text-[var(--ink)]",
  ink: "bg-[var(--ink)] text-white",
};

export function Section({
  id,
  bg = "surface",
  className = "",
  innerClassName = "",
  ariaLabelledBy,
  children,
}: SectionProps) {
  return (
    <section id={id} aria-labelledby={ariaLabelledBy} className={`w-full ${BG_MAP[bg]} ${className}`.trim()}>
      <div className={`nl-container ${innerClassName}`.trim()}>{children}</div>
    </section>
  );
}
