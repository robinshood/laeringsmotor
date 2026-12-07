import { useCallback, useEffect, useState } from "react";

export const STORAGE_KEY = "northlight_platform_v1";
const PROGRESS_EVENT = "northlight:progress-updated";

export type CourseStatus = "planned" | "in_progress" | "completed";

export interface QuizScore {
  score: number;
  total: number;
  passedAt: string;
}

export interface StoredCredential {
  id: string;
  title: string;
  issuer: string;
  issuedYear: number;
  issuedMonth: number;
  expirationYear?: number;
  expirationMonth?: number;
  credentialId?: string;
  certUrl?: string;
}

export interface PlatformProgress {
  courseStatus: Record<string, CourseStatus>;
  watchedVideos: string[];
  quizScores: Record<string, QuizScore>;
  credentials: StoredCredential[];
}

export interface CsvImportResult {
  added: StoredCredential[];
  skipped: number;
  totalRows: number;
}

export const DEFAULT_PROGRESS: PlatformProgress = {
  courseStatus: {},
  watchedVideos: [],
  quizScores: {},
  credentials: [],
};

const VALID_COURSE_STATUSES = new Set<CourseStatus>([
  "planned",
  "in_progress",
  "completed",
]);

const MONTH_MAP: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function clampMonth(month: number): number {
  if (!Number.isFinite(month)) return 1;
  return Math.min(12, Math.max(1, Math.trunc(month)));
}

function clampYear(year: number): number {
  if (!Number.isFinite(year)) return new Date().getFullYear();
  const truncated = Math.trunc(year);
  if (truncated < 1970 || truncated > 2100) return new Date().getFullYear();
  return truncated;
}

function sanitizeHttpUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function createCredentialId(title: string, issuer: string): string {
  const slug = `${issuer}-${title}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  const rand = Math.random().toString(36).slice(2, 8);
  return `cred-${slug || "item"}-${Date.now().toString(36)}-${rand}`;
}

function sanitizeCredential(raw: unknown): StoredCredential | null {
  if (!isRecord(raw)) return null;
  const title = typeof raw.title === "string" ? raw.title.trim() : "";
  const issuer = typeof raw.issuer === "string" ? raw.issuer.trim() : "";
  if (!title || !issuer) return null;

  const id =
    typeof raw.id === "string" && raw.id.trim().length > 0
      ? raw.id.trim()
      : createCredentialId(title, issuer);

  const issuedYear = clampYear(Number(raw.issuedYear));
  const issuedMonth = clampMonth(Number(raw.issuedMonth));

  const cred: StoredCredential = {
    id,
    title,
    issuer,
    issuedYear,
    issuedMonth,
  };

  if (raw.expirationYear !== undefined && raw.expirationYear !== null && raw.expirationYear !== "") {
    const expY = Number(raw.expirationYear);
    if (Number.isFinite(expY) && expY >= 1970 && expY <= 2100) {
      cred.expirationYear = Math.trunc(expY);
    }
  }
  if (raw.expirationMonth !== undefined && raw.expirationMonth !== null && raw.expirationMonth !== "") {
    const expM = Number(raw.expirationMonth);
    if (Number.isFinite(expM) && expM >= 1 && expM <= 12) {
      cred.expirationMonth = Math.trunc(expM);
    }
  }
  if (typeof raw.credentialId === "string" && raw.credentialId.trim()) {
    cred.credentialId = raw.credentialId.trim();
  }
  if (typeof raw.certUrl === "string") {
    const safeUrl = sanitizeHttpUrl(raw.certUrl);
    if (safeUrl) {
      cred.certUrl = safeUrl;
    }
  }

  return cred;
}

export function sanitizeProgress(raw: unknown): PlatformProgress {
  if (!isRecord(raw)) {
    return {
      courseStatus: {},
      watchedVideos: [],
      quizScores: {},
      credentials: [],
    };
  }

  const courseStatus: Record<string, CourseStatus> = {};
  if (isRecord(raw.courseStatus)) {
    for (const [courseId, status] of Object.entries(raw.courseStatus)) {
      if (typeof status === "string" && VALID_COURSE_STATUSES.has(status as CourseStatus)) {
        courseStatus[courseId] = status as CourseStatus;
      }
    }
  }

  const watchedVideosSet = new Set<string>();
  if (Array.isArray(raw.watchedVideos)) {
    for (const videoId of raw.watchedVideos) {
      if (typeof videoId === "string" && videoId.trim()) {
        watchedVideosSet.add(videoId.trim());
      }
    }
  }

  const quizScores: Record<string, QuizScore> = {};
  if (isRecord(raw.quizScores)) {
    for (const [moduleCode, entry] of Object.entries(raw.quizScores)) {
      if (isRecord(entry)) {
        const score = Number(entry.score);
        const total = Number(entry.total);
        const passedAt =
          typeof entry.passedAt === "string" && entry.passedAt.trim()
            ? entry.passedAt.trim()
            : new Date().toISOString();
        if (Number.isFinite(score) && Number.isFinite(total) && total > 0 && score >= 0) {
          quizScores[moduleCode] = {
            score: Math.min(Math.trunc(score), Math.trunc(total)),
            total: Math.trunc(total),
            passedAt,
          };
        }
      }
    }
  }

  const credentials: StoredCredential[] = [];
  if (Array.isArray(raw.credentials)) {
    for (const item of raw.credentials) {
      const sanitized = sanitizeCredential(item);
      if (sanitized && !isDuplicateCredential(sanitized, credentials)) {
        credentials.push(sanitized);
      }
    }
  }

  return {
    courseStatus,
    watchedVideos: Array.from(watchedVideosSet),
    quizScores,
    credentials,
  };
}

export function loadProgress(): PlatformProgress {
  if (typeof window === "undefined") {
    return DEFAULT_PROGRESS;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    return sanitizeProgress(JSON.parse(raw));
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(next: PlatformProgress): PlatformProgress {
  const sanitized = sanitizeProgress(next);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized));
      window.dispatchEvent(new CustomEvent(PROGRESS_EVENT, { detail: sanitized }));
    } catch {
      // Ignore storage quota or private mode restrictions cleanly
    }
  }
  return sanitized;
}

export function updateProgress(
  updater: (current: PlatformProgress) => PlatformProgress
): PlatformProgress {
  const current = loadProgress();
  const next = updater(current);
  return saveProgress(next);
}

/**
 * Pure helper generating LinkedIn's official Add-to-Profile certification URL.
 */
export function buildLinkedInAddUrl(cred: StoredCredential): string {
  const params = new URLSearchParams();
  params.set("startTask", "CERTIFICATION_NAME");
  params.set("name", cred.title.trim());
  params.set("organizationName", cred.issuer.trim());
  params.set("issueYear", String(clampYear(cred.issuedYear)));
  params.set("issueMonth", String(clampMonth(cred.issuedMonth)));

  if (cred.expirationYear !== undefined) {
    params.set("expirationYear", String(clampYear(cred.expirationYear)));
  }
  if (cred.expirationMonth !== undefined) {
    params.set("expirationMonth", String(clampMonth(cred.expirationMonth)));
  }
  const safeCertUrl = sanitizeHttpUrl(cred.certUrl);
  if (safeCertUrl) {
    params.set("certUrl", safeCertUrl);
  }
  if (cred.credentialId && cred.credentialId.trim()) {
    params.set("certId", cred.credentialId.trim());
  }

  return `https://www.linkedin.com/profile/add?${params.toString()}`;
}

function normalizeField(value: string | undefined): string {
  return (value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

export function isDuplicateCredential(
  candidate: Pick<StoredCredential, "title" | "issuer" | "issuedYear" | "issuedMonth" | "credentialId">,
  existing: StoredCredential[]
): boolean {
  const candTitle = normalizeField(candidate.title);
  const candIssuer = normalizeField(candidate.issuer);
  const candLicense = normalizeField(candidate.credentialId);

  return existing.some((item) => {
    const itemTitle = normalizeField(item.title);
    const itemIssuer = normalizeField(item.issuer);
    const itemLicense = normalizeField(item.credentialId);

    if (candLicense && itemLicense && candLicense === itemLicense && candIssuer === itemIssuer) {
      return true;
    }
    if (candTitle === itemTitle && candIssuer === itemIssuer) {
      if (candLicense && itemLicense && candLicense !== itemLicense) {
        return false;
      }
      if (item.issuedYear === candidate.issuedYear && item.issuedMonth === candidate.issuedMonth) {
        return true;
      }
      if (!candLicense && !itemLicense) {
        return true;
      }
    }
    return false;
  });
}

function parseMonthYear(raw: string): { year: number; month: number } | null {
  const cleaned = raw.trim();
  if (!cleaned) return null;

  // Format: "Jan 2025" or "January 2025" or "Jan-2025"
  const wordMatch = cleaned.match(/^([a-zA-Z]+)[,\s/-]+(\d{4})$/);
  if (wordMatch) {
    const month = MONTH_MAP[wordMatch[1].toLowerCase()];
    const year = Number(wordMatch[2]);
    if (month && year >= 1970 && year <= 2100) {
      return { year, month };
    }
  }

  // Format: "2025-01" or "2025-01-15" or "2025/01"
  const isoMatch = cleaned.match(/^(\d{4})[-/](\d{1,2})(?:[-/]\d{1,2})?$/);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    if (year >= 1970 && year <= 2100 && month >= 1 && month <= 12) {
      return { year, month };
    }
  }

  // Format: "01/2025" or "1-2025"
  const slashMatch = cleaned.match(/^(\d{1,2})[-/](\d{4})$/);
  if (slashMatch) {
    const month = Number(slashMatch[1]);
    const year = Number(slashMatch[2]);
    if (year >= 1970 && year <= 2100 && month >= 1 && month <= 12) {
      return { year, month };
    }
  }

  // Format: "2025"
  const yearOnly = cleaned.match(/^(\d{4})$/);
  if (yearOnly) {
    const year = Number(yearOnly[1]);
    if (year >= 1970 && year <= 2100) {
      return { year, month: 1 };
    }
  }

  return null;
}

function parseCsvMatrix(csvText: string): string[][] {
  const input = csvText.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\r") {
      if (input[i + 1] === "\n") {
        i += 1;
      }
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) {
        rows.push(row);
      }
      row = [];
      field = "";
    } else if (ch === "\n") {
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) {
        rows.push(row);
      }
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell.length > 0)) {
      rows.push(row);
    }
  }

  return rows;
}

/**
 * Pure helper parsing LinkedIn's exported Certifications.csv:
 * Headers: Name, Authority, Url, License Number, Started On, Finished On
 * Deduplicates against existing credentials and within the file itself.
 */
export function parseLinkedInCsv(
  csvText: string,
  existing: StoredCredential[] = []
): CsvImportResult {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length < 2) {
    return { added: [], skipped: 0, totalRows: 0 };
  }

  const headerMap = new Map<string, number>();
  matrix[0].forEach((header, idx) => {
    headerMap.set(header.toLowerCase().trim(), idx);
  });

  const idxName = headerMap.get("name") ?? headerMap.get("title") ?? 0;
  const idxAuthority = headerMap.get("authority") ?? headerMap.get("issuer") ?? 1;
  const idxUrl = headerMap.get("url") ?? headerMap.get("certurl") ?? 2;
  const idxLicense =
    headerMap.get("license number") ??
    headerMap.get("credential id") ??
    headerMap.get("license") ??
    3;
  const idxStarted = headerMap.get("started on") ?? headerMap.get("issued on") ?? 4;
  const idxFinished = headerMap.get("finished on") ?? headerMap.get("expires on") ?? 5;

  const added: StoredCredential[] = [];
  const seen: StoredCredential[] = [...existing];
  let skipped = 0;
  let totalRows = 0;

  const now = new Date();
  const fallbackYear = now.getFullYear();
  const fallbackMonth = now.getMonth() + 1;

  for (let r = 1; r < matrix.length; r += 1) {
    const cols = matrix[r];
    const title = (cols[idxName] ?? "").trim();
    const issuer = (cols[idxAuthority] ?? "").trim();
    if (!title && !issuer) continue;
    totalRows += 1;

    if (!title || !issuer) {
      skipped += 1;
      continue;
    }

    const started = parseMonthYear(cols[idxStarted] ?? "");
    const finished = parseMonthYear(cols[idxFinished] ?? "");
    const licenseRaw = (cols[idxLicense] ?? "").trim();
    const urlSafe = sanitizeHttpUrl(cols[idxUrl] ?? "");

    const candidate: StoredCredential = {
      id: createCredentialId(title, issuer),
      title,
      issuer,
      issuedYear: started ? started.year : fallbackYear,
      issuedMonth: started ? started.month : fallbackMonth,
      ...(finished
        ? { expirationYear: finished.year, expirationMonth: finished.month }
        : {}),
      ...(licenseRaw ? { credentialId: licenseRaw } : {}),
      ...(urlSafe ? { certUrl: urlSafe } : {}),
    };

    if (isDuplicateCredential(candidate, seen)) {
      skipped += 1;
      continue;
    }

    seen.push(candidate);
    added.push(candidate);
  }

  return { added, skipped, totalRows };
}

export function exportProgressJson(progress: PlatformProgress): string {
  const payload = {
    schema: STORAGE_KEY,
    exportedAt: new Date().toISOString(),
    data: sanitizeProgress(progress),
  };
  return JSON.stringify(payload, null, 2);
}

export function importProgressJson(
  jsonText: string
): { progress: PlatformProgress; summary: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error("Invalid JSON file. Please select a valid Northlight backup.");
  }

  const candidate = isRecord(parsed) && isRecord(parsed.data) ? parsed.data : parsed;
  if (!isRecord(candidate)) {
    throw new Error("Backup file structure is not recognized.");
  }

  const sanitized = sanitizeProgress(candidate);
  const courseCount = Object.keys(sanitized.courseStatus).length;
  const quizCount = Object.keys(sanitized.quizScores).length;
  const summary = `Restored ${courseCount} course statuses, ${sanitized.watchedVideos.length} watched videos, ${quizCount} quiz scores, and ${sanitized.credentials.length} credentials.`;

  return { progress: sanitized, summary };
}

export function usePlatformProgress() {
  const [progress, setProgress] = useState<PlatformProgress>(DEFAULT_PROGRESS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setProgress(loadProgress());
    setHydrated(true);

    function handleCustomUpdate(event: Event) {
      const custom = event as CustomEvent<PlatformProgress>;
      if (custom.detail) {
        setProgress(sanitizeProgress(custom.detail));
      } else {
        setProgress(loadProgress());
      }
    }

    function handleStorage(event: StorageEvent) {
      if (event.key === STORAGE_KEY || event.key === null) {
        setProgress(loadProgress());
      }
    }

    window.addEventListener(PROGRESS_EVENT, handleCustomUpdate);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, handleCustomUpdate);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const setCourseStatus = useCallback((courseId: string, status: CourseStatus) => {
    const next = updateProgress((current) => ({
      ...current,
      courseStatus: {
        ...current.courseStatus,
        [courseId]: status,
      },
    }));
    setProgress(next);
  }, []);

  const toggleWatchedVideo = useCallback((videoId: string) => {
    const next = updateProgress((current) => {
      const exists = current.watchedVideos.includes(videoId);
      const watchedVideos = exists
        ? current.watchedVideos.filter((id) => id !== videoId)
        : [...current.watchedVideos, videoId];
      return { ...current, watchedVideos };
    });
    setProgress(next);
  }, []);

  const recordQuizScore = useCallback((moduleCode: string, score: QuizScore) => {
    const next = updateProgress((current) => ({
      ...current,
      quizScores: {
        ...current.quizScores,
        [moduleCode]: score,
      },
    }));
    setProgress(next);
  }, []);

  const addCredential = useCallback(
    (input: Omit<StoredCredential, "id">): { credential: StoredCredential; duplicate: boolean } => {
      const current = loadProgress();
      const candidate: StoredCredential = {
        ...input,
        id: createCredentialId(input.title, input.issuer),
      };
      if (isDuplicateCredential(candidate, current.credentials)) {
        return { credential: candidate, duplicate: true };
      }
      const next = saveProgress({
        ...current,
        credentials: [candidate, ...current.credentials],
      });
      setProgress(next);
      return { credential: candidate, duplicate: false };
    },
    []
  );

  const addCredentialsBatch = useCallback((items: StoredCredential[]) => {
    const next = updateProgress((current) => {
      const merged = [...current.credentials];
      for (const item of items) {
        if (!isDuplicateCredential(item, merged)) {
          merged.unshift(item);
        }
      }
      return { ...current, credentials: merged };
    });
    setProgress(next);
  }, []);

  const removeCredential = useCallback((credentialId: string) => {
    const next = updateProgress((current) => ({
      ...current,
      credentials: current.credentials.filter((item) => item.id !== credentialId),
    }));
    setProgress(next);
  }, []);

  const replaceProgress = useCallback((nextProgress: PlatformProgress) => {
    const saved = saveProgress(nextProgress);
    setProgress(saved);
  }, []);

  return {
    progress,
    hydrated,
    setCourseStatus,
    toggleWatchedVideo,
    recordQuizScore,
    addCredential,
    addCredentialsBatch,
    removeCredential,
    replaceProgress,
  };
}
