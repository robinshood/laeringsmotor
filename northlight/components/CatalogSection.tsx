"use client";

import {
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  Filter,
  RotateCcw,
  Search,
} from "lucide-react";
import { useMemo, useState } from "react";
import { FREE_COURSES } from "@/content/courses";
import { COMPETENCY_TRACKS, type CompetencyTrack } from "@/content/modules";
import { type CourseStatus, usePlatformProgress } from "@/lib/progressStore";

type TrackOption = "All" | CompetencyTrack;

const STATUS_LABELS: Record<CourseStatus, string> = {
  planned: "Planned",
  in_progress: "In Progress",
  completed: "Completed",
};

export function CatalogSection() {
  const { progress, setCourseStatus } = usePlatformProgress();
  const [query, setQuery] = useState("");
  const [selectedTrack, setSelectedTrack] = useState<TrackOption>("All");
  const [selectedProvider, setSelectedProvider] = useState<string>("All");
  const [freeOnly, setFreeOnly] = useState(false);
  const [certificateOnly, setCertificateOnly] = useState(false);

  const providers = useMemo(() => {
    return Array.from(new Set(FREE_COURSES.map((course) => course.provider))).sort((a, b) =>
      a.localeCompare(b)
    );
  }, []);

  const filteredCourses = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FREE_COURSES.filter((course) => {
      if (selectedTrack !== "All" && course.track !== selectedTrack) return false;
      if (selectedProvider !== "All" && course.provider !== selectedProvider) return false;
      if (freeOnly && !course.isFree) return false;
      if (certificateOnly && !course.givesCertificate) return false;
      if (!q) return true;

      const haystack = [
        course.title,
        course.provider,
        course.module,
        course.track,
        course.level,
        course.notes,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [query, selectedTrack, selectedProvider, freeOnly, certificateOnly]);

  const completedCount = useMemo(() => {
    return FREE_COURSES.filter(
      (course) => progress.courseStatus[course.id] === "completed"
    ).length;
  }, [progress.courseStatus]);

  const hasActiveFilters =
    query.trim().length > 0 ||
    selectedTrack !== "All" ||
    selectedProvider !== "All" ||
    freeOnly ||
    certificateOnly;

  function resetFilters() {
    setQuery("");
    setSelectedTrack("All");
    setSelectedProvider("All");
    setFreeOnly(false);
    setCertificateOnly(false);
  }

  return (
    <section
      id="catalog"
      data-testid="section-catalog"
      aria-labelledby="catalog-heading"
      className="w-full bg-[var(--surface)] text-[var(--ink)]"
    >
      <div className="nl-container py-[48px]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-[16px] mb-[24px]">
          <div className="max-w-[760px]">
            <p className="type-action uppercase tracking-[0.06em] text-[var(--primary)] m-0 mb-[6px]">
              Open-Source Resource Directory
            </p>
            <h2 id="catalog-heading" className="type-display m-0 text-[var(--ink)]">
              Free AI Courses &amp; Technical Labs
            </h2>
            <p className="type-body-1 m-0 mt-[8px] text-[var(--ink-weak)]">
              Search and filter {FREE_COURSES.length} curated courses across Anthropic, DeepLearning.AI,
              Microsoft Learn, Hugging Face, Stanford, and open universities. Track your status
              locally in your browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-[10px]">
            <div
              data-testid="catalog-result-count"
              className="inline-flex items-center gap-[8px] px-[14px] py-[8px] rounded-[10px] bg-[var(--surface-weak)] border border-[var(--stroke)] text-[14px] font-semibold text-[var(--ink)]"
            >
              <Filter className="w-[15px] h-[15px] text-[var(--primary)]" aria-hidden="true" />
              <span>
                Showing {filteredCourses.length} of {FREE_COURSES.length}
              </span>
            </div>
            <div className="inline-flex items-center gap-[8px] px-[14px] py-[8px] rounded-[10px] bg-emerald-50 border border-emerald-200 text-[14px] font-semibold text-emerald-900">
              <CheckCircle2 className="w-[15px] h-[15px] text-emerald-700" aria-hidden="true" />
              <span>{completedCount} Completed</span>
            </div>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="rounded-[14px] bg-[var(--surface-weak)] border border-[var(--stroke)] p-[16px] sm:p-[20px] mb-[24px]">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-[12px]">
            <div className="md:col-span-5 min-w-0">
              <label
                htmlFor="catalog-search-input"
                className="block text-[12px] font-semibold text-[var(--ink-weak)] mb-[6px]"
              >
                Search courses
              </label>
              <div className="relative">
                <Search
                  className="w-[16px] h-[16px] text-[var(--ink-weak)] absolute left-[12px] top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="catalog-search-input"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search by topic, provider, or module (e.g. MCP, RAG, M06)"
                  data-testid="catalog-search"
                  className="w-full h-[40px] pl-[36px] pr-[12px] rounded-[8px] border border-[var(--stroke-strong)] bg-[var(--surface)] text-[14px] text-[var(--ink)] placeholder:text-[var(--ink-weak)]"
                />
              </div>
            </div>

            <div className="md:col-span-4 min-w-0">
              <label
                htmlFor="catalog-track-select"
                className="block text-[12px] font-semibold text-[var(--ink-weak)] mb-[6px]"
              >
                Competency track
              </label>
              <select
                id="catalog-track-select"
                value={selectedTrack}
                onChange={(event) => setSelectedTrack(event.target.value as TrackOption)}
                data-testid="catalog-track-filter"
                className="w-full h-[40px] px-[12px] rounded-[8px] border border-[var(--stroke-strong)] bg-[var(--surface)] text-[14px] text-[var(--ink)]"
              >
                <option value="All">All competency tracks</option>
                {COMPETENCY_TRACKS.map((track) => (
                  <option key={track} value={track}>
                    {track}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 min-w-0">
              <label
                htmlFor="catalog-provider-select"
                className="block text-[12px] font-semibold text-[var(--ink-weak)] mb-[6px]"
              >
                Provider
              </label>
              <select
                id="catalog-provider-select"
                value={selectedProvider}
                onChange={(event) => setSelectedProvider(event.target.value)}
                data-testid="catalog-provider-filter"
                className="w-full h-[40px] px-[12px] rounded-[8px] border border-[var(--stroke-strong)] bg-[var(--surface)] text-[14px] text-[var(--ink)]"
              >
                <option value="All">All providers</option>
                {providers.map((provider) => (
                  <option key={provider} value={provider}>
                    {provider}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-[14px] pt-[14px] border-t border-[var(--stroke)]/60 flex flex-wrap items-center justify-between gap-[12px]">
            <div className="flex flex-wrap items-center gap-[16px]">
              <label className="inline-flex items-center gap-[8px] text-[14px] font-semibold text-[var(--ink)] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={freeOnly}
                  onChange={(event) => setFreeOnly(event.target.checked)}
                  data-testid="catalog-free-toggle"
                  className="w-[16px] h-[16px] accent-[var(--primary)] cursor-pointer"
                />
                <span>Free only</span>
              </label>

              <label className="inline-flex items-center gap-[8px] text-[14px] font-semibold text-[var(--ink)] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={certificateOnly}
                  onChange={(event) => setCertificateOnly(event.target.checked)}
                  data-testid="catalog-cert-toggle"
                  className="w-[16px] h-[16px] accent-[var(--primary)] cursor-pointer"
                />
                <span>Includes certificate</span>
              </label>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                data-testid="catalog-reset-btn"
                className="inline-flex items-center gap-[6px] h-[34px] px-[12px] rounded-[8px] border border-[var(--stroke-strong)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--primary-tint)] type-action cursor-pointer"
              >
                <RotateCcw className="w-[14px] h-[14px]" aria-hidden="true" />
                <span>Reset filters</span>
              </button>
            )}
          </div>
        </div>

        {/* Courses Grid */}
        {filteredCourses.length === 0 ? (
          <div className="rounded-[16px] border border-[var(--stroke)] bg-[var(--surface-weak)] p-[32px] text-center">
            <p className="type-title-s m-0 text-[var(--ink)]">
              No courses match your current filters
            </p>
            <p className="type-body-2 m-0 mt-[6px] mb-[16px] text-[var(--ink-weak)]">
              Try clearing a filter or searching for a broader AI topic.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="nl-btn-outline inline-flex items-center justify-center h-[38px] px-[16px] rounded-[8px] type-action cursor-pointer"
            >
              Show all {FREE_COURSES.length} courses
            </button>
          </div>
        ) : (
          <div
            data-testid="catalog-grid"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[16px] items-stretch"
          >
            {filteredCourses.map((course) => {
              const currentStatus: CourseStatus =
                progress.courseStatus[course.id] ?? "planned";

              return (
                <article
                  key={course.id}
                  data-testid={`course-card-${course.id}`}
                  className="nl-card-interactive rounded-[14px] border border-[var(--stroke-strong)] bg-[var(--surface)] p-[20px] flex flex-col justify-between gap-[16px] min-w-0"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-[8px] mb-[10px]">
                      <span className="text-[12px] font-semibold text-[var(--primary)] truncate">
                        {course.provider}
                      </span>
                      <div className="flex flex-wrap items-center gap-[6px]">
                        <span className="inline-flex items-center px-[8px] py-[2px] rounded-[6px] bg-[var(--primary-tint)] text-[var(--primary)] text-[11px] font-semibold">
                          {course.module}
                        </span>
                        <span className="inline-flex items-center px-[8px] py-[2px] rounded-[6px] bg-[var(--surface-weak)] border border-[var(--stroke)] text-[var(--ink-weak)] text-[11px] font-semibold">
                          {course.track}
                        </span>
                      </div>
                    </div>

                    <h3 className="type-subtitle m-0 text-[var(--ink)] break-words">
                      {course.title}
                    </h3>

                    <p className="type-body-2 m-0 mt-[8px] text-[var(--ink-weak)] break-words">
                      {course.notes}
                    </p>

                    <div className="mt-[12px] flex flex-wrap items-center gap-[8px]">
                      <span
                        className={`inline-flex items-center px-[8px] py-[2px] rounded-full text-[12px] font-semibold ${
                          course.isFree
                            ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                            : "bg-[var(--surface-weak)] border border-[var(--stroke)] text-[var(--ink-weak)]"
                        }`}
                      >
                        {course.priceLabel}
                      </span>

                      {course.givesCertificate && (
                        <span className="inline-flex items-center gap-[4px] px-[8px] py-[2px] rounded-full bg-[var(--primary-tint)] border border-[var(--stroke)] text-[var(--primary)] text-[12px] font-semibold">
                          <Award className="w-[12px] h-[12px]" aria-hidden="true" />
                          <span>Certificate</span>
                        </span>
                      )}

                      <span className="inline-flex items-center gap-[4px] text-[12px] text-[var(--ink-weak)]">
                        <Clock className="w-[13px] h-[13px]" aria-hidden="true" />
                        <span>{course.hours} hrs</span>
                      </span>

                      <span className="text-[12px] text-[var(--ink-weak)]">
                        {course.level}
                      </span>
                    </div>
                  </div>

                  <div className="pt-[12px] border-t border-[var(--surface-weak-2)] flex flex-wrap items-center justify-between gap-[10px]">
                    <div className="min-w-0 flex-1">
                      <label className="sr-only" htmlFor={`status-${course.id}`}>
                        Status for {course.title}
                      </label>
                      <select
                        id={`status-${course.id}`}
                        value={currentStatus}
                        onChange={(event) =>
                          setCourseStatus(course.id, event.target.value as CourseStatus)
                        }
                        data-testid={`course-status-${course.id}`}
                        className={`w-full max-w-[160px] h-[36px] px-[10px] rounded-[8px] border text-[13px] font-semibold cursor-pointer ${
                          currentStatus === "completed"
                            ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                            : currentStatus === "in_progress"
                            ? "bg-[var(--primary-tint)] border-[var(--primary)] text-[var(--primary)]"
                            : "bg-[var(--surface-weak)] border-[var(--stroke-strong)] text-[var(--ink)]"
                        }`}
                      >
                        {(Object.keys(STATUS_LABELS) as CourseStatus[]).map((statusKey) => (
                          <option key={statusKey} value={statusKey}>
                            {STATUS_LABELS[statusKey]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <a
                      href={course.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="nl-btn-outline inline-flex items-center justify-center gap-[6px] h-[36px] px-[14px] rounded-[8px] type-action no-underline shrink-0"
                    >
                      <span>Open course</span>
                      <ExternalLink className="w-[14px] h-[14px]" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
