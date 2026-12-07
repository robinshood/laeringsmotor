import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "outline" | "ghost";
  fullWidthMobile?: boolean;
}

export function Button({
  variant = "outline",
  fullWidthMobile = false,
  className = "",
  children,
  ...rest
}: ButtonProps) {
  const base =
    variant === "outline"
      ? "nl-btn-outline inline-flex items-center justify-center h-[36px] px-4 rounded-[8px] type-action cursor-pointer"
      : "inline-flex items-center justify-center rounded-[8px] type-action text-[var(--ink)] cursor-pointer";
  const widthClass = fullWidthMobile ? "w-full sm:w-auto" : "";
  return (
    <button className={`${base} ${widthClass} ${className}`.trim()} {...rest}>
      {children}
    </button>
  );
}
