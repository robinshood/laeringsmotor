"use client";

import { Search } from "lucide-react";
import { useState } from "react";

interface SearchBoxProps {
  className?: string;
}

export function SearchBox({ className = "" }: SearchBoxProps) {
  const [query, setQuery] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const target = document.getElementById("series");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={`relative flex items-center h-[48px] w-full max-w-[394px] rounded-[50px] border border-[var(--stroke)] bg-[var(--surface)] focus-within:border-[var(--primary)] ${className}`.trim()}
    >
      <input
        type="search"
        role="combobox"
        aria-expanded="false"
        aria-controls="search-suggestions"
        aria-label="What do you want to learn?"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="What do you want to learn?"
        className="w-full h-full bg-transparent text-[14px] leading-[20px] text-[var(--ink)] placeholder:text-[var(--ink-weak)] pl-[12px] pr-[50px] rounded-[50px] border-0"
      />
      <button
        type="submit"
        aria-label="Search learning plans"
        className="absolute right-[6px] w-[36px] h-[36px] rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white inline-flex items-center justify-center cursor-pointer"
      >
        <Search className="w-[18px] h-[18px]" aria-hidden="true" />
      </button>
    </form>
  );
}
