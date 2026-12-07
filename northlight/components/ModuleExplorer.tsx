"use client";

import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  GraduationCap,
  Play,
  ShieldCheck,
  Sparkles,
  Video,
} from "lucide-react";
import { useMemo, useState } from "react";
import { FREE_COURSES } from "@/content/courses";
import {
  COMPETENCY_TRACKS,
  LEARNING_MODULES,
  type CompetencyTrack,
  type LearningModule,
} from "@/content/modules";
import { QUIZ_QUESTIONS } from "@/content/quizzes";
import { CURATED_VIDEOS, type CuratedVideo } from "@/content/videos";
import { usePlatformProgress } from "@/lib/progressStore";
import { QuizModal } from "./QuizModal";

type TrackFilter = "All" | CompetencyTrack;

function formatViews(views: number): string {
  if (!Number.isFinite(views) || views <= 0) return "New";
  if (views >= 1_000_000) {
    return `${(views / 1_000_000).toFixed(views >= 10_000_000 ? 0 : 1)}M views`;
  }
  if (views >= 1_000) {
    return `${(views / 1_000).toFixed(views >= 100_000 ? 0 : 1)}K views`;
  }
  return `${views} views`;
}

function isModuleVerified(score: number, total: number): boolean {
  return total > 0 && Math.round((score / total) * 100) >= 70;
}

export function ModuleExplorer() {
  const { progress, toggleWatchedVideo, recordQuizScore } = usePlatformProgress();
  const [selectedTrack, setSelectedTrack] = useState<TrackFilter>("All");
  const [selectedCode, setSelectedCode] = useState<string>(
    LEARNING_MODULES[0]?.code ?? "M01"
  );
  const [expandedEmbeds, setExpandedEmbeds] = useState<Record<string, boolean>>({});
  const [quizOpen, setQuizOpen] = useState(false);

  const filteredModules = useMemo(() => {
    if (selectedTrack === "All") return LEARNING_MODULES;
    return LEARNING_MODULES.filter((mod) => mod.track === selectedTrack);
  }, [selectedTrack]);

  const activeModule: LearningModule | undefined = useMemo(() => {
    return (
      filteredModules.find((mod) => mod.code === selectedCode) ??
      filteredModules[0] ??
      LEARNING_MODULES[0]
    );
  }, [filteredModules, selectedCode]);

  const moduleVideos: CuratedVideo[] = useMemo(() => {
    if (!activeModule) return [];
    return CURATED_VIDEOS.filter((video) =>
      video.modules.includes(activeModule.code)
    );
  }, [activeModule]);

  const moduleCourses = useMemo(() => {
    if (!activeModule) return [];
    return FREE_COURSES.filter((course) => course.module === activeModule.code);
  }, [activeModule]);

  const moduleQuestions = useMemo(() => {
    if (!activeModule) return [];
    return QUIZ_QUESTIONS.filter((q) => q.module === activeModule.code);
  }, [activeModule]);

  const verifiedCount = useMemo(() => {
    return LEARNING_MODULES.filter((mod) => {
      const record = progress.quizScores[mod.code];
      return record ? isModuleVerified(record.score, record.total) : false;
    }).length;
  }, [progress.quizScores]);

  function handleSelectTrack(track: TrackFilter) {
    setSelectedTrack(track);
    const nextList =
      track === "All"
        ? LEARNING_MODULES
        : LEARNING_MODULES.filter((mod) => mod.track === track);
    if (nextList.length > 0 && !nextList.some((m) => m.code === selectedCode)) {
      setSelectedCode(nextList[0].code);
      setExpandedEmbeds({});
    }
  }

  function handleSelectModule(code: string) {
    setSelectedCode(code);
    setExpandedEmbeds({});
  }

  function toggleInlinePlayer(videoId: string) {
    setExpandedEmbeds((prev) => ({
      ...prev,
      [videoId]: !prev[videoId],
    }));
  }

  const activeScore = activeModule ? progress.quizScores[activeModule.code] : undefined;
  const activeVerified = activeScore
    ? isModuleVerified(activeScore.score, activeScore.total)
    : false;

  return (
    <section
      id="modules"
      data-testid="section-modules"
      aria-labelledby="modules-heading"
      className="w-full bg-[var(--surface-weak)] text-[var(--ink)]"
    >
      <div className="nl-container py-[48px]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-[16px] mb-[24px]">
          <div className="max-w-[760px]">
            <p className="type-action uppercase tracking-[0.06em] text-[var(--primary)] m-0 mb-[6px]">
              Open-Source AI Learning Studio
            </p>
            <h2 id="modules-heading" className="type-display m-0 text-[var(--ink)]">
              15 Engineering Modules by Competency Track
            </h2>
            <p className="type-body-1 m-0 mt-[8px] text-[var(--ink-weak)]">
              Progress from Foundations to Principal AI Architecture. Select any module to watch
              curated YouTube lectures, study source-backed concept guides, and pass the mastery
              verification quiz.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-[10px]">
            <div
              data-testid="modules-verified-counter"
              className="inline-flex items-center gap-[8px] px-[14px] py-[8px] rounded-[10px] bg-[var(--surface)] border border-[var(--stroke)] text-[14px] font-semibold text-[var(--ink)]"
            >
              <ShieldCheck className="w-[16px] h-[16px] text-[var(--primary)]" aria-hidden="true" />
              <span>
                {verifiedCount} / {LEARNING_MODULES.length} Verified
              </span>
            </div>
            <div className="inline-flex items-center gap-[8px] px-[14px] py-[8px] rounded-[10px] bg-[var(--surface)] border border-[var(--stroke)] text-[14px] font-semibold text-[var(--ink)]">
              <Video className="w-[16px] h-[16px] text-[var(--primary)]" aria-hidden="true" />
              <span>
                {progress.watchedVideos.length} / {CURATED_VIDEOS.length} Videos Watched
              </span>
            </div>
          </div>
        </div>

        {/* Competency Track Filter Bar */}
        <div
          role="group"
          aria-label="Filter modules by competency track"
          className="flex flex-wrap items-center gap-[8px] mb-[24px]"
        >
          {(["All", ...COMPETENCY_TRACKS] as TrackFilter[]).map((track) => {
            const isActive = selectedTrack === track;
            const count =
              track === "All"
                ? LEARNING_MODULES.length
                : LEARNING_MODULES.filter((mod) => mod.track === track).length;
            const testSlug = track.toLowerCase().replace(/\s+/g, "-");

            return (
              <button
                key={track}
                type="button"
                aria-pressed={isActive}
                data-testid={`track-filter-${testSlug}`}
                onClick={() => handleSelectTrack(track)}
                className={`h-[38px] px-[14px] rounded-full border type-action cursor-pointer transition-colors ${
                  isActive
                    ? "bg-[var(--primary)] border-[var(--primary)] text-white"
                    : "bg-[var(--surface)] border-[var(--stroke-strong)] text-[var(--ink)] hover:border-[var(--primary)] hover:bg-[var(--primary-tint)]"
                }`}
              >
                <span>{track}</span>
                <span
                  className={`ml-[6px] text-[12px] ${
                    isActive ? "text-white/90" : "text-[var(--ink-weak)]"
                  }`}
                >
                  ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Module Selector Grid */}
        <div
          data-testid="modules-grid"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-[12px] mb-[28px]"
        >
          {filteredModules.map((mod) => {
            const isSelected = activeModule?.code === mod.code;
            const modScore = progress.quizScores[mod.code];
            const verified = modScore
              ? isModuleVerified(modScore.score, modScore.total)
              : false;
            const modVideoCount = CURATED_VIDEOS.filter((v) =>
              v.modules.includes(mod.code)
            ).length;

            return (
              <button
                key={mod.code}
                type="button"
                data-testid={`module-card-${mod.code}`}
                aria-pressed={isSelected}
                onClick={() => handleSelectModule(mod.code)}
                className={`nl-card-interactive text-left rounded-[12px] p-[14px] border flex flex-col justify-between gap-[10px] cursor-pointer min-w-0 ${
                  isSelected
                    ? "bg-[var(--primary-tint)] border-[var(--primary)] shadow-[var(--elev-1)]"
                    : "bg-[var(--surface)] border-[var(--stroke-strong)]"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-[6px] mb-[6px]">
                    <span
                      className={`inline-flex items-center px-[8px] py-[2px] rounded-[6px] text-[12px] leading-[16px] font-semibold ${
                        isSelected
                          ? "bg-[var(--primary)] text-white"
                          : "bg-[var(--surface-weak)] text-[var(--primary)]"
                      }`}
                    >
                      {mod.code}
                    </span>

                    {verified ? (
                      <span
                        data-testid={`module-verified-${mod.code}`}
                        className="inline-flex items-center gap-[4px] px-[8px] py-[2px] rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] leading-[16px] font-semibold"
                      >
                        <CheckCircle2 className="w-[12px] h-[12px]" aria-hidden="true" />
                        <span>Verified</span>
                      </span>
                    ) : modScore ? (
                      <span className="inline-flex items-center px-[8px] py-[2px] rounded-full bg-[var(--surface-weak-2)] text-[var(--ink-weak)] text-[11px] leading-[16px] font-semibold">
                        {modScore.score}/{modScore.total}
                      </span>
                    ) : (
                      <span className="text-[11px] leading-[16px] font-semibold text-[var(--ink-weak)] truncate">
                        {mod.track}
                      </span>
                    )}
                  </div>

                  <h3 className="type-subtitle m-0 text-[var(--ink)] break-words">
                    {mod.title}
                  </h3>
                </div>

                <div className="flex items-center justify-between gap-[8px] text-[12px] text-[var(--ink-weak)] pt-[6px] border-t border-[var(--surface-weak-2)]">
                  <span className="inline-flex items-center gap-[4px]">
                    <Clock className="w-[13px] h-[13px]" aria-hidden="true" />
                    <span>{mod.estimatedMinutes} min</span>
                  </span>
                  <span className="inline-flex items-center gap-[4px]">
                    <Play className="w-[13px] h-[13px]" aria-hidden="true" />
                    <span>{modVideoCount} videos</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive 3-Step Module Workspace */}
        {activeModule && (
          <div
            data-testid="module-workspace"
            className="rounded-[16px] bg-[var(--surface)] border border-[var(--stroke-strong)] shadow-[var(--elev-1)] overflow-hidden"
          >
            {/* Workspace Header */}
            <div className="p-[20px] sm:p-[28px] border-b border-[var(--surface-weak-2)] bg-[var(--primary-tint)]/60">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-[16px]">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-[8px] mb-[8px]">
                    <span className="inline-flex items-center px-[10px] py-[2px] rounded-full bg-[var(--primary)] text-white text-[12px] font-semibold">
                      {activeModule.code}
                    </span>
                    <span className="inline-flex items-center px-[10px] py-[2px] rounded-full bg-[var(--surface)] border border-[var(--stroke)] text-[var(--ink)] text-[12px] font-semibold">
                      {activeModule.track}
                    </span>
                    <span className="inline-flex items-center gap-[4px] text-[13px] text-[var(--ink-weak)]">
                      <Clock className="w-[14px] h-[14px]" aria-hidden="true" />
                      <span>{activeModule.estimatedMinutes} min study time</span>
                    </span>
                    {activeVerified && (
                      <span
                        data-testid="workspace-verified-badge"
                        className="inline-flex items-center gap-[4px] px-[10px] py-[2px] rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[12px] font-semibold"
                      >
                        <CheckCircle2 className="w-[14px] h-[14px]" aria-hidden="true" />
                        <span>Verified</span>
                      </span>
                    )}
                  </div>

                  <h3
                    data-testid="workspace-module-title"
                    className="type-title-l m-0 text-[var(--ink)] break-words"
                  >
                    {activeModule.title}
                  </h3>
                  <p className="type-body-1 m-0 mt-[8px] text-[var(--ink-weak)]">
                    {activeModule.keyQuestion}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-[8px] shrink-0">
                  {activeModule.certifications.map((certId) => (
                    <span
                      key={certId}
                      className="inline-flex items-center gap-[4px] px-[10px] py-[4px] rounded-[8px] bg-[var(--surface)] border border-[var(--stroke)] text-[12px] font-semibold text-[var(--ink)] uppercase"
                    >
                      <Award className="w-[13px] h-[13px] text-[var(--primary)]" aria-hidden="true" />
                      <span>{certId}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-[20px] sm:p-[28px] flex flex-col gap-[28px]">
              {/* STEP 1: Watch Top YouTube Lectures */}
              <div data-testid="workspace-step-videos">
                <div className="flex flex-wrap items-center justify-between gap-[10px] mb-[14px]">
                  <div className="flex items-center gap-[10px]">
                    <span className="w-[28px] h-[28px] rounded-full bg-[var(--primary)] text-white text-[13px] font-semibold flex items-center justify-center shrink-0">
                      1
                    </span>
                    <h4 className="type-title-m m-0 text-[var(--ink)]">
                      Step 1: Watch Top YouTube Lectures
                    </h4>
                  </div>
                  <span className="type-body-2 text-[var(--ink-weak)]">
                    {moduleVideos.length} curated free{" "}
                    {moduleVideos.length === 1 ? "video" : "videos"}
                  </span>
                </div>

                {moduleVideos.length === 0 ? (
                  <p className="type-body-2 m-0 text-[var(--ink-weak)] p-[16px] rounded-[12px] bg-[var(--surface-weak)] border border-[var(--stroke)]">
                    No curated videos are linked to this module yet.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-[14px]">
                    {moduleVideos.map((video) => {
                      const isWatched = progress.watchedVideos.includes(video.id);
                      const isEmbedOpen = Boolean(expandedEmbeds[video.id]);

                      return (
                        <article
                          key={video.id}
                          data-testid={`video-card-${video.id}`}
                          className="rounded-[12px] border border-[var(--stroke-strong)] bg-[var(--surface-weak)]/55 p-[16px] flex flex-col justify-between gap-[12px] min-w-0"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center justify-between gap-[8px] mb-[6px]">
                              <span className="text-[12px] font-semibold text-[var(--primary)] truncate">
                                {video.channel}
                              </span>
                              <div className="flex items-center gap-[10px] text-[12px] text-[var(--ink-weak)]">
                                <span className="inline-flex items-center gap-[4px]">
                                  <Eye className="w-[13px] h-[13px]" aria-hidden="true" />
                                  <span>{formatViews(video.views)}</span>
                                </span>
                                <span className="inline-flex items-center gap-[4px]">
                                  <Clock className="w-[13px] h-[13px]" aria-hidden="true" />
                                  <span>{video.durationLabel}</span>
                                </span>
                              </div>
                            </div>

                            <h5 className="type-subtitle m-0 text-[var(--ink)] break-words">
                              {video.title}
                            </h5>
                            <p className="type-body-2 m-0 mt-[6px] text-[var(--ink-weak)] break-words">
                              {video.whyRecommended}
                            </p>
                          </div>

                          {isEmbedOpen && (
                            <div className="w-full aspect-video rounded-[10px] overflow-hidden border border-[var(--stroke)] bg-black">
                              <iframe
                                src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?rel=0`}
                                title={video.title}
                                className="w-full h-full border-0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              />
                            </div>
                          )}

                          <div className="flex flex-wrap items-center gap-[8px] pt-[4px]">
                            <a
                              href={video.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="nl-btn-outline inline-flex items-center gap-[6px] h-[34px] px-[12px] rounded-[8px] type-action no-underline"
                            >
                              <span>Watch on YouTube</span>
                              <ExternalLink className="w-[14px] h-[14px]" aria-hidden="true" />
                            </a>

                            <button
                              type="button"
                              data-testid={`video-embed-toggle-${video.id}`}
                              onClick={() => toggleInlinePlayer(video.id)}
                              className="inline-flex items-center gap-[6px] h-[34px] px-[12px] rounded-[8px] border border-[var(--stroke-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--primary)] hover:bg-[var(--primary-tint)] type-action cursor-pointer transition-colors"
                            >
                              <Play className="w-[14px] h-[14px]" aria-hidden="true" />
                              <span>{isEmbedOpen ? "Hide player" : "Play inline"}</span>
                            </button>

                            <button
                              type="button"
                              data-testid={`video-watched-btn-${video.id}`}
                              aria-pressed={isWatched}
                              onClick={() => toggleWatchedVideo(video.id)}
                              className={`inline-flex items-center gap-[6px] h-[34px] px-[12px] rounded-[8px] border type-action cursor-pointer transition-colors ${
                                isWatched
                                  ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                                  : "bg-[var(--surface)] border-[var(--stroke-strong)] text-[var(--ink)] hover:border-[var(--primary)]"
                              }`}
                            >
                              <Check className="w-[14px] h-[14px]" aria-hidden="true" />
                              <span>{isWatched ? "Watched" : "Mark watched"}</span>
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* STEP 2: Core Concept Guide */}
              <div
                data-testid="workspace-step-guide"
                className="pt-[24px] border-t border-[var(--surface-weak-2)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-[10px] mb-[14px]">
                  <div className="flex items-center gap-[10px]">
                    <span className="w-[28px] h-[28px] rounded-full bg-[var(--primary)] text-white text-[13px] font-semibold flex items-center justify-center shrink-0">
                      2
                    </span>
                    <h4 className="type-title-m m-0 text-[var(--ink)]">
                      Step 2: Core Concept Guide
                    </h4>
                  </div>

                  <div className="flex flex-wrap items-center gap-[6px]">
                    <span className="text-[12px] font-semibold text-[var(--ink-weak)]">
                      Sources:
                    </span>
                    {activeModule.sources.map((src) => (
                      <span
                        key={src}
                        className="inline-flex items-center px-[8px] py-[2px] rounded-[6px] bg-[var(--primary-tint)] text-[var(--primary)] text-[12px] font-semibold"
                      >
                        [{src}]
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-[14px]">
                  <div className="p-[16px] rounded-[12px] bg-[var(--surface-weak)] border border-[var(--stroke)] min-w-0">
                    <h5 className="type-subtitle m-0 mb-[6px] text-[var(--ink)] flex items-center gap-[6px]">
                      <BookOpen className="w-[16px] h-[16px] text-[var(--primary)]" aria-hidden="true" />
                      <span>Definition</span>
                    </h5>
                    <p className="type-body-2 m-0 text-[var(--ink)] break-words">
                      {activeModule.definition}
                    </p>
                  </div>

                  <div className="p-[16px] rounded-[12px] bg-[var(--surface-weak)] border border-[var(--stroke)] min-w-0">
                    <h5 className="type-subtitle m-0 mb-[6px] text-[var(--ink)] flex items-center gap-[6px]">
                      <Sparkles className="w-[16px] h-[16px] text-[var(--primary)]" aria-hidden="true" />
                      <span>How It Works</span>
                    </h5>
                    <p className="type-body-2 m-0 text-[var(--ink)] break-words">
                      {activeModule.explanation}
                    </p>
                  </div>

                  <div className="p-[16px] rounded-[12px] bg-[var(--surface)] border border-[var(--stroke-strong)] min-w-0">
                    <h5 className="type-subtitle m-0 mb-[6px] text-[var(--ink)]">
                      Concrete Example
                    </h5>
                    <p className="type-body-2 m-0 text-[var(--ink-weak)] break-words">
                      {activeModule.example}
                    </p>
                  </div>

                  <div className="p-[16px] rounded-[12px] bg-amber-50/70 border border-amber-200 min-w-0">
                    <h5 className="type-subtitle m-0 mb-[6px] text-amber-950">
                      Common Misconception
                    </h5>
                    <p className="type-body-2 m-0 text-amber-950/90 break-words">
                      {activeModule.misconception}
                    </p>
                  </div>
                </div>

                <div className="mt-[14px] p-[16px] rounded-[12px] bg-[var(--primary-tint)]/55 border border-[var(--stroke)]">
                  <h5 className="type-subtitle m-0 mb-[4px] text-[var(--ink)]">
                    Business Impact
                  </h5>
                  <p className="type-body-2 m-0 text-[var(--ink)] break-words">
                    {activeModule.businessImpact}
                  </p>
                </div>

                {moduleCourses.length > 0 && (
                  <div className="mt-[16px]">
                    <h5 className="type-subtitle m-0 mb-[10px] text-[var(--ink)] flex items-center gap-[6px]">
                      <GraduationCap className="w-[16px] h-[16px] text-[var(--primary)]" aria-hidden="true" />
                      <span>Linked Free Courses ({moduleCourses.length})</span>
                    </h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-[10px]">
                      {moduleCourses.map((course) => (
                        <a
                          key={course.id}
                          href={course.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="nl-card-interactive p-[12px] rounded-[10px] border border-[var(--stroke)] bg-[var(--surface)] flex items-center justify-between gap-[12px] no-underline text-[var(--ink)] min-w-0"
                        >
                          <div className="min-w-0">
                            <p className="type-action m-0 text-[var(--ink)] truncate">
                              {course.title}
                            </p>
                            <p className="text-[12px] m-0 mt-[2px] text-[var(--ink-weak)]">
                              {course.provider} | {course.hours} hrs | {course.priceLabel}
                            </p>
                          </div>
                          <ExternalLink
                            className="w-[16px] h-[16px] shrink-0 text-[var(--primary)]"
                            aria-hidden="true"
                          />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* STEP 3: Mastery Verification Quiz */}
              <div
                data-testid="workspace-step-quiz"
                className="pt-[24px] border-t border-[var(--surface-weak-2)] flex flex-col sm:flex-row sm:items-center justify-between gap-[16px]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-[10px] mb-[6px]">
                    <span className="w-[28px] h-[28px] rounded-full bg-[var(--primary)] text-white text-[13px] font-semibold flex items-center justify-center shrink-0">
                      3
                    </span>
                    <h4 className="type-title-m m-0 text-[var(--ink)]">
                      Step 3: Mastery Verification Quiz
                    </h4>
                  </div>
                  <p className="type-body-2 m-0 text-[var(--ink-weak)]">
                    Test your recall across {moduleQuestions.length} source-backed multiple-choice{" "}
                    {moduleQuestions.length === 1 ? "question" : "questions"} to unlock the Verified
                    badge for {activeModule.code}.
                    {activeScore && (
                      <span className="ml-[8px] font-semibold text-[var(--ink)]">
                        Latest score: {activeScore.score}/{activeScore.total} (
                        {Math.round((activeScore.score / activeScore.total) * 100)}%).
                      </span>
                    )}
                  </p>
                </div>

                <button
                  type="button"
                  data-testid="start-quiz-btn"
                  onClick={() => setQuizOpen(true)}
                  className="shrink-0 inline-flex items-center justify-center gap-[8px] h-[42px] px-[20px] rounded-[8px] border-0 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white type-action cursor-pointer transition-colors"
                >
                  <ShieldCheck className="w-[18px] h-[18px]" aria-hidden="true" />
                  <span>{activeScore ? "Retake Mastery Quiz" : "Start Mastery Quiz"}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {activeModule && (
        <QuizModal
          module={activeModule}
          questions={moduleQuestions}
          isOpen={quizOpen}
          onClose={() => setQuizOpen(false)}
          onComplete={(result) => recordQuizScore(activeModule.code, result)}
        />
      )}
    </section>
  );
}
