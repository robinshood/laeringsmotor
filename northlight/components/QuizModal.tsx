"use client";

import { Award, CheckCircle2, RotateCcw, X, XCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { LearningModule } from "@/content/modules";
import type { QuizQuestion } from "@/content/quizzes";
import type { QuizScore } from "@/lib/progressStore";

export interface QuizModalProps {
  module: LearningModule;
  questions: QuizQuestion[];
  isOpen: boolean;
  onClose: () => void;
  onComplete: (result: QuizScore) => void;
}

const OPTION_LABELS = ["A", "B", "C", "D"] as const;

export function QuizModal({
  module,
  questions,
  isOpen,
  onClose,
  onComplete,
}: QuizModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const completedRef = useRef(false);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    setCurrentIndex(0);
    setSelectedIndex(null);
    setCorrectCount(0);
    setFinished(false);
    completedRef.current = false;

    const timer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 0);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCloseRef.current();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, module.code]);

  if (!isOpen) return null;

  const total = questions.length;
  const activeQuestion = questions[currentIndex];
  const isAnswered = selectedIndex !== null;
  const isCorrect =
    activeQuestion !== undefined && selectedIndex === activeQuestion.correctIndex;

  function handleSelectOption(optionIdx: number) {
    if (selectedIndex !== null || !activeQuestion) return;
    setSelectedIndex(optionIdx);
    if (optionIdx === activeQuestion.correctIndex) {
      setCorrectCount((prev) => prev + 1);
    }
  }

  function handleNext() {
    if (currentIndex + 1 < total) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedIndex(null);
      return;
    }

    setFinished(true);
    if (!completedRef.current && total > 0) {
      completedRef.current = true;
      onComplete({
        score: correctCount,
        total,
        passedAt: new Date().toISOString(),
      });
    }
  }

  function handleRetake() {
    setCurrentIndex(0);
    setSelectedIndex(null);
    setCorrectCount(0);
    setFinished(false);
    completedRef.current = false;
  }

  const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const isVerified = total > 0 && percentage >= 70;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-[16px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quiz-modal-title"
        data-testid="quiz-modal"
        className="w-full max-w-[680px] max-h-[90vh] overflow-y-auto rounded-[16px] bg-[var(--surface)] border border-[var(--stroke-strong)] shadow-[var(--elev-2)] text-[var(--ink)]"
      >
        <div className="flex items-start justify-between gap-[16px] p-[20px] sm:p-[24px] border-b border-[var(--surface-weak-2)]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-[8px] mb-[6px]">
              <span className="inline-flex items-center px-[10px] py-[2px] rounded-full bg-[var(--primary-tint)] text-[var(--primary)] text-[12px] leading-[18px] font-semibold">
                {module.code}
              </span>
              <span className="text-[12px] leading-[18px] font-semibold text-[var(--ink-weak)]">
                {module.track}
              </span>
            </div>
            <h2 id="quiz-modal-title" className="type-title-m m-0 text-[var(--ink)]">
              Mastery Quiz: {module.title}
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close mastery quiz"
            data-testid="quiz-close-btn"
            className="shrink-0 w-[36px] h-[36px] rounded-[8px] border border-[var(--stroke)] bg-[var(--surface)] text-[var(--ink)] flex items-center justify-center cursor-pointer hover:bg-[var(--surface-weak)]"
          >
            <X className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>

        <div className="p-[20px] sm:p-[24px]">
          {total === 0 ? (
            <div className="py-[24px] text-center">
              <p className="type-body-1 text-[var(--ink-weak)] m-0 mb-[16px]">
                No quiz questions are available for this module yet.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="nl-btn-outline inline-flex items-center justify-center h-[40px] px-[20px] rounded-[8px] type-action cursor-pointer"
              >
                Close
              </button>
            </div>
          ) : finished ? (
            <div data-testid="quiz-results" className="text-center py-[12px]">
              <div
                className={`w-[56px] h-[56px] mx-auto mb-[16px] rounded-full flex items-center justify-center ${
                  isVerified
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-[var(--primary-tint)] text-[var(--primary)] border border-[var(--stroke)]"
                }`}
              >
                <Award className="w-[28px] h-[28px]" aria-hidden="true" />
              </div>

              <h3 className="type-title-l m-0 text-[var(--ink)]" data-testid="quiz-score-percent">
                {percentage}% Score
              </h3>
              <p className="type-body-1 m-0 mt-[6px] text-[var(--ink-weak)]">
                You answered {correctCount} of {total} questions correctly for {module.code}.
              </p>

              <div className="mt-[16px] inline-flex items-center gap-[8px] px-[14px] py-[6px] rounded-full border border-[var(--stroke)] bg-[var(--surface-weak)] text-[14px] font-semibold">
                {isVerified ? (
                  <>
                    <CheckCircle2 className="w-[16px] h-[16px] text-emerald-700" aria-hidden="true" />
                    <span className="text-emerald-800">Module Verified in local progress</span>
                  </>
                ) : (
                  <span className="text-[var(--ink-weak)]">
                    Score saved. Reach 70% or higher to unlock the Verified badge.
                  </span>
                )}
              </div>

              <div className="mt-[24px] flex flex-wrap items-center justify-center gap-[12px]">
                <button
                  type="button"
                  onClick={handleRetake}
                  data-testid="quiz-retake-btn"
                  className="nl-btn-outline inline-flex items-center gap-[8px] h-[40px] px-[18px] rounded-[8px] type-action cursor-pointer"
                >
                  <RotateCcw className="w-[16px] h-[16px]" aria-hidden="true" />
                  <span>Retake quiz</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  data-testid="quiz-done-btn"
                  className="inline-flex items-center justify-center h-[40px] px-[20px] rounded-[8px] border-0 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white type-action cursor-pointer transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between gap-[12px] mb-[10px]">
                <span className="type-body-2 font-semibold text-[var(--ink-weak)]">
                  Question {currentIndex + 1} of {total}
                </span>
                <span className="type-body-2 font-semibold text-[var(--primary)]">
                  Correct: {correctCount}
                </span>
              </div>

              <div className="w-full h-[6px] rounded-full bg-[var(--surface-weak-2)] overflow-hidden mb-[20px]">
                <div
                  className="h-full bg-[var(--primary)] transition-all duration-200"
                  style={{ width: `${((currentIndex + (isAnswered ? 1 : 0)) / total) * 100}%` }}
                />
              </div>

              <p
                data-testid="quiz-question-text"
                className="type-title-s m-0 mb-[16px] text-[var(--ink)]"
              >
                {activeQuestion.question}
              </p>

              <div className="flex flex-col gap-[10px]">
                {activeQuestion.options.map((optionText, idx) => {
                  const isSelected = selectedIndex === idx;
                  const isRightOption = idx === activeQuestion.correctIndex;

                  let stateClasses =
                    "border-[var(--stroke-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--primary)] hover:bg-[var(--primary-tint)]";
                  if (isAnswered) {
                    if (isRightOption) {
                      stateClasses =
                        "border-emerald-600 bg-emerald-50 text-emerald-950";
                    } else if (isSelected && !isRightOption) {
                      stateClasses =
                        "border-rose-600 bg-rose-50 text-rose-950";
                    } else {
                      stateClasses =
                        "border-[var(--surface-weak-2)] bg-[var(--surface-weak)] text-[var(--ink-weak)] opacity-75";
                    }
                  }

                  return (
                    <button
                      key={`${activeQuestion.id}-opt-${idx}`}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(idx)}
                      data-testid={`quiz-option-${idx}`}
                      className={`w-full p-[14px] rounded-[10px] border text-left flex items-start gap-[12px] transition-colors ${
                        isAnswered ? "cursor-default" : "cursor-pointer"
                      } ${stateClasses}`}
                    >
                      <span className="shrink-0 w-[26px] h-[26px] rounded-[6px] border border-current/25 flex items-center justify-center text-[13px] font-semibold">
                        {OPTION_LABELS[idx]}
                      </span>
                      <span className="type-body-1 flex-1 min-w-0 break-words">
                        {optionText}
                      </span>
                      {isAnswered && isRightOption && (
                        <CheckCircle2
                          className="w-[20px] h-[20px] shrink-0 text-emerald-700 mt-[2px]"
                          aria-hidden="true"
                        />
                      )}
                      {isAnswered && isSelected && !isRightOption && (
                        <XCircle
                          className="w-[20px] h-[20px] shrink-0 text-rose-700 mt-[2px]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  data-testid="quiz-feedback"
                  className={`mt-[18px] p-[16px] rounded-[10px] border ${
                    isCorrect
                      ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                      : "bg-amber-50 border-amber-200 text-amber-950"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-[8px] mb-[6px]">
                    <span className="text-[14px] font-semibold">
                      {isCorrect ? "Correct answer" : "Review explanation"}
                    </span>
                    <span
                      data-testid="quiz-source-badge"
                      className="inline-flex items-center px-[8px] py-[2px] rounded-[6px] bg-white/80 border border-current/20 text-[12px] font-semibold"
                    >
                      [{activeQuestion.sourceId}]
                    </span>
                  </div>
                  <p className="type-body-2 m-0">{activeQuestion.explanation}</p>
                </div>
              )}

              <div className="mt-[20px] flex items-center justify-end gap-[12px]">
                {isAnswered && (
                  <button
                    type="button"
                    onClick={handleNext}
                    data-testid="quiz-next-btn"
                    className="inline-flex items-center justify-center h-[40px] px-[20px] rounded-[8px] border-0 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white type-action cursor-pointer transition-colors"
                  >
                    {currentIndex + 1 < total ? "Next question" : "View results"}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
