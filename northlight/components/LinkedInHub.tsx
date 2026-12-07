"use client";

import {
  Award,
  CheckCircle2,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Plus,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import { type ChangeEvent, type FormEvent, useRef, useState } from "react";
import {
  CERTIFICATION_TRACKS,
  type CertificationTrack,
} from "@/content/certifications";
import { CURATED_VIDEOS } from "@/content/videos";
import {
  buildLinkedInAddUrl,
  exportProgressJson,
  importProgressJson,
  parseLinkedInCsv,
  type StoredCredential,
  usePlatformProgress,
} from "@/lib/progressStore";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export function LinkedInHub() {
  const {
    progress,
    addCredential,
    addCredentialsBatch,
    removeCredential,
    replaceProgress,
  } = usePlatformProgress();

  const [title, setTitle] = useState("");
  const [issuer, setIssuer] = useState("");
  const [issuedYear, setIssuedYear] = useState("2026");
  const [issuedMonth, setIssuedMonth] = useState("4");
  const [credentialId, setCredentialId] = useState("");
  const [certUrl, setCertUrl] = useState("");
  const [formNotice, setFormNotice] = useState<{
    kind: "success" | "warn";
    text: string;
    saved?: StoredCredential;
  } | null>(null);

  const [csvStatus, setCsvStatus] = useState<string | null>(null);
  const [backupStatus, setBackupStatus] = useState<string | null>(null);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);
  const titleInputRef = useRef<HTMLInputElement | null>(null);

  function handlePrefillFromTrack(track: CertificationTrack) {
    setTitle(track.name);
    setIssuer(track.linkedinOrgName);
    setCertUrl(track.officialUrl);
    setFormNotice(null);
    titleInputRef.current?.focus();
  }

  function handleAddDiploma(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanIssuer = issuer.trim();
    if (!cleanTitle || !cleanIssuer) {
      setFormNotice({
        kind: "warn",
        text: "Please enter both a diploma title and an issuing organization.",
      });
      return;
    }

    const result = addCredential({
      title: cleanTitle,
      issuer: cleanIssuer,
      issuedYear: Number(issuedYear) || 2026,
      issuedMonth: Number(issuedMonth) || 1,
      ...(credentialId.trim() ? { credentialId: credentialId.trim() } : {}),
      ...(certUrl.trim() ? { certUrl: certUrl.trim() } : {}),
    });

    if (result.duplicate) {
      setFormNotice({
        kind: "warn",
        text: "This credential is already saved in your local list.",
      });
      return;
    }

    setFormNotice({
      kind: "success",
      text: `Saved "${result.credential.title}" locally. Ready to add to LinkedIn.`,
      saved: result.credential,
    });
    setTitle("");
    setIssuer("");
    setCredentialId("");
    setCertUrl("");
  }

  async function handleCsvUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseLinkedInCsv(text, progress.credentials);
      if (parsed.added.length > 0) {
        addCredentialsBatch(parsed.added);
      }
      setCsvStatus(
        `Processed ${parsed.totalRows} row${parsed.totalRows === 1 ? "" : "s"}: added ${
          parsed.added.length
        }, skipped ${parsed.skipped} duplicate${parsed.skipped === 1 ? "" : "s"} or incomplete.`
      );
    } catch {
      setCsvStatus("Could not read CSV file. Please upload LinkedIn's Certifications.csv.");
    } finally {
      event.target.value = "";
    }
  }

  function handleExportJson() {
    const json = exportProgressJson(progress);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "northlight-progress-backup.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setBackupStatus("Exported local progress JSON backup.");
  }

  async function handleImportJson(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const { progress: restored, summary } = importProgressJson(text);
      replaceProgress(restored);
      setBackupStatus(summary);
    } catch (error) {
      setBackupStatus(
        error instanceof Error ? error.message : "Could not restore JSON backup."
      );
    } finally {
      event.target.value = "";
    }
  }

  return (
    <section
      id="certifications"
      data-testid="section-linkedin"
      aria-labelledby="certifications-heading"
      className="w-full bg-[var(--surface)] border-t border-[var(--surface-weak-2)] text-[var(--ink)]"
    >
      <div className="nl-container py-[48px]">
        <div className="max-w-[780px] mb-[24px]">
          <p className="type-action uppercase tracking-[0.06em] text-[var(--primary)] m-0 mb-[6px]">
            Credentials &amp; LinkedIn Integration
          </p>
          <h2 id="certifications-heading" className="type-display m-0 text-[var(--ink)]">
            AI Certifications &amp; Diploma Vault
          </h2>
          <p className="type-body-1 m-0 mt-[8px] text-[var(--ink-weak)]">
            Map your study progress to industry certifications, import existing credentials from
            LinkedIn CSV locally in your browser, and publish new diplomas with one-click
            Add-to-LinkedIn profile links.
          </p>
        </div>

        {/* Certification Tracks Grid */}
        <div
          data-testid="cert-tracks-grid"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[16px] mb-[32px]"
        >
          {CERTIFICATION_TRACKS.map((track) => {
            const prepVideoCount = CURATED_VIDEOS.filter((v) =>
              v.certifications.includes(track.id)
            ).length;
            const isPending = track.status.toLowerCase().includes("pending");

            return (
              <article
                key={track.id}
                data-testid={`cert-track-${track.id}`}
                className="nl-card-interactive rounded-[14px] border border-[var(--stroke-strong)] bg-[var(--surface-weak)]/50 p-[18px] flex flex-col justify-between gap-[14px] min-w-0"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-[6px] mb-[8px]">
                    <span className="text-[12px] font-semibold text-[var(--primary)]">
                      {track.issuer}
                    </span>
                    <span
                      className={`inline-flex items-center px-[8px] py-[2px] rounded-full text-[11px] font-semibold ${
                        isPending
                          ? "bg-amber-50 border border-amber-200 text-amber-900"
                          : "bg-emerald-50 border border-emerald-200 text-emerald-800"
                      }`}
                    >
                      {track.status}
                    </span>
                  </div>

                  <h3 className="type-subtitle m-0 text-[var(--ink)] break-words">
                    {track.name}
                  </h3>
                  <p className="type-body-2 m-0 mt-[8px] text-[var(--ink-weak)] break-words">
                    {track.examFocus}
                  </p>

                  <div className="mt-[10px] flex flex-wrap gap-[6px]">
                    {track.modules.map((modCode) => (
                      <span
                        key={modCode}
                        className="inline-flex items-center px-[7px] py-[2px] rounded-[6px] bg-[var(--surface)] border border-[var(--stroke)] text-[11px] font-semibold text-[var(--ink)]"
                      >
                        {modCode}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-[10px] border-t border-[var(--stroke)]/60 flex flex-col gap-[8px]">
                  <span className="inline-flex items-center gap-[6px] text-[12px] font-semibold text-[var(--ink-weak)]">
                    <Video className="w-[14px] h-[14px] text-[var(--primary)]" aria-hidden="true" />
                    <span>{prepVideoCount} linked prep videos</span>
                  </span>

                  <div className="flex flex-wrap items-center gap-[8px]">
                    <a
                      href={track.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="nl-btn-outline inline-flex items-center gap-[5px] h-[32px] px-[10px] rounded-[8px] text-[13px] font-semibold no-underline"
                    >
                      <span>Official info</span>
                      <ExternalLink className="w-[13px] h-[13px]" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handlePrefillFromTrack(track)}
                      className="inline-flex items-center gap-[5px] h-[32px] px-[10px] rounded-[8px] border border-[var(--stroke-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--primary)] text-[13px] font-semibold cursor-pointer"
                    >
                      <Plus className="w-[13px] h-[13px]" aria-hidden="true" />
                      <span>Use in form</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Side-by-side Add Diploma + LinkedIn CSV Import */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-[20px] mb-[28px]">
          {/* Form 1: Add Diploma / Certificate */}
          <form
            onSubmit={handleAddDiploma}
            data-testid="add-credential-form"
            className="rounded-[14px] border border-[var(--stroke-strong)] bg-[var(--surface-weak)] p-[20px] sm:p-[24px] flex flex-col gap-[14px] min-w-0"
          >
            <div>
              <h3 className="type-title-m m-0 text-[var(--ink)] flex items-center gap-[8px]">
                <Award className="w-[20px] h-[20px] text-[var(--primary)]" aria-hidden="true" />
                <span>Add Diploma or Certificate</span>
              </h3>
              <p className="type-body-2 m-0 mt-[4px] text-[var(--ink-weak)]">
                Save any completed course or certification locally and generate an official
                Add-to-LinkedIn profile link immediately.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
              <div className="sm:col-span-2 min-w-0">
                <label
                  htmlFor="cred-title"
                  className="block text-[12px] font-semibold text-[var(--ink-weak)] mb-[5px]"
                >
                  Diploma or certification title *
                </label>
                <input
                  ref={titleInputRef}
                  id="cred-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Claude Certified Architect Foundations"
                  data-testid="cred-title-input"
                  className="w-full h-[40px] px-[12px] rounded-[8px] border border-[var(--stroke-strong)] bg-[var(--surface)] text-[14px] text-[var(--ink)]"
                />
              </div>

              <div className="sm:col-span-2 min-w-0">
                <label
                  htmlFor="cred-issuer"
                  className="block text-[12px] font-semibold text-[var(--ink-weak)] mb-[5px]"
                >
                  Issuing organization *
                </label>
                <input
                  id="cred-issuer"
                  type="text"
                  required
                  value={issuer}
                  onChange={(e) => setIssuer(e.target.value)}
                  placeholder="e.g. Anthropic, Microsoft, DeepLearning.AI"
                  data-testid="cred-issuer-input"
                  className="w-full h-[40px] px-[12px] rounded-[8px] border border-[var(--stroke-strong)] bg-[var(--surface)] text-[14px] text-[var(--ink)]"
                />
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="cred-month"
                  className="block text-[12px] font-semibold text-[var(--ink-weak)] mb-[5px]"
                >
                  Issue month
                </label>
                <select
                  id="cred-month"
                  value={issuedMonth}
                  onChange={(e) => setIssuedMonth(e.target.value)}
                  data-testid="cred-month-select"
                  className="w-full h-[40px] px-[10px] rounded-[8px] border border-[var(--stroke-strong)] bg-[var(--surface)] text-[14px] text-[var(--ink)]"
                >
                  {MONTHS.map((label, idx) => (
                    <option key={label} value={String(idx + 1)}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="cred-year"
                  className="block text-[12px] font-semibold text-[var(--ink-weak)] mb-[5px]"
                >
                  Issue year
                </label>
                <input
                  id="cred-year"
                  type="number"
                  min={1990}
                  max={2100}
                  value={issuedYear}
                  onChange={(e) => setIssuedYear(e.target.value)}
                  data-testid="cred-year-input"
                  className="w-full h-[40px] px-[12px] rounded-[8px] border border-[var(--stroke-strong)] bg-[var(--surface)] text-[14px] text-[var(--ink)]"
                />
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="cred-id"
                  className="block text-[12px] font-semibold text-[var(--ink-weak)] mb-[5px]"
                >
                  Credential ID (optional)
                </label>
                <input
                  id="cred-id"
                  type="text"
                  value={credentialId}
                  onChange={(e) => setCredentialId(e.target.value)}
                  placeholder="e.g. NL-2026-0042"
                  data-testid="cred-id-input"
                  className="w-full h-[40px] px-[12px] rounded-[8px] border border-[var(--stroke-strong)] bg-[var(--surface)] text-[14px] text-[var(--ink)]"
                />
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="cred-url"
                  className="block text-[12px] font-semibold text-[var(--ink-weak)] mb-[5px]"
                >
                  Credential URL (optional)
                </label>
                <input
                  id="cred-url"
                  type="url"
                  value={certUrl}
                  onChange={(e) => setCertUrl(e.target.value)}
                  placeholder="https://..."
                  data-testid="cred-url-input"
                  className="w-full h-[40px] px-[12px] rounded-[8px] border border-[var(--stroke-strong)] bg-[var(--surface)] text-[14px] text-[var(--ink)]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-[10px] pt-[4px]">
              <button
                type="submit"
                data-testid="save-credential-btn"
                className="inline-flex items-center justify-center gap-[8px] h-[40px] px-[18px] rounded-[8px] border-0 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white type-action cursor-pointer transition-colors"
              >
                <Plus className="w-[16px] h-[16px]" aria-hidden="true" />
                <span>Save diploma</span>
              </button>
            </div>

            {formNotice && (
              <div
                data-testid="credential-form-notice"
                className={`p-[12px] rounded-[10px] border text-[13px] flex flex-col gap-[8px] ${
                  formNotice.kind === "success"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                    : "bg-amber-50 border-amber-200 text-amber-950"
                }`}
              >
                <span className="font-semibold">{formNotice.text}</span>
                {formNotice.saved && (
                  <div>
                    <a
                      href={buildLinkedInAddUrl(formNotice.saved)}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="latest-linkedin-add-link"
                      className="inline-flex items-center gap-[6px] h-[34px] px-[12px] rounded-[8px] bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-[13px] font-semibold no-underline"
                    >
                      <span>Add to LinkedIn Profile</span>
                      <ExternalLink className="w-[14px] h-[14px]" aria-hidden="true" />
                    </a>
                  </div>
                )}
              </div>
            )}
          </form>

          {/* Form 2: Import LinkedIn Certifications.csv + JSON Backup */}
          <div
            data-testid="csv-import-card"
            className="rounded-[14px] border border-[var(--stroke-strong)] bg-[var(--surface-weak)] p-[20px] sm:p-[24px] flex flex-col justify-between gap-[18px] min-w-0"
          >
            <div className="flex flex-col gap-[12px]">
              <div>
                <h3 className="type-title-m m-0 text-[var(--ink)] flex items-center gap-[8px]">
                  <FileSpreadsheet
                    className="w-[20px] h-[20px] text-[var(--primary)]"
                    aria-hidden="true"
                  />
                  <span>Import LinkedIn Certifications.csv</span>
                </h3>
                <p className="type-body-2 m-0 mt-[4px] text-[var(--ink-weak)]">
                  Export your Certifications archive from LinkedIn Data Privacy settings and
                  load it here. Files are parsed 100% locally in your browser with automatic
                  deduplication.
                </p>
              </div>

              <div className="rounded-[10px] border border-dashed border-[var(--stroke-neutral)] bg-[var(--surface)] p-[16px]">
                <label
                  htmlFor="linkedin-csv-file"
                  className="block text-[13px] font-semibold text-[var(--ink)] mb-[8px]"
                >
                  Select LinkedIn Certifications.csv
                </label>
                <input
                  id="linkedin-csv-file"
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleCsvUpload}
                  data-testid="linkedin-csv-input"
                  className="block w-full text-[13px] text-[var(--ink-weak)] file:mr-[12px] file:h-[36px] file:px-[14px] file:rounded-[8px] file:border file:border-[var(--primary)] file:bg-[var(--primary-tint)] file:text-[var(--primary)] file:font-semibold file:cursor-pointer cursor-pointer"
                />
                <p className="text-[12px] m-0 mt-[8px] text-[var(--ink-weak)]">
                  Expected columns: Name, Authority, Url, License Number, Started On, Finished On.
                </p>
              </div>

              {csvStatus && (
                <div
                  data-testid="csv-import-status"
                  className="p-[12px] rounded-[10px] bg-emerald-50 border border-emerald-200 text-emerald-950 text-[13px] font-semibold flex items-center gap-[8px]"
                >
                  <CheckCircle2 className="w-[16px] h-[16px] shrink-0 text-emerald-700" aria-hidden="true" />
                  <span>{csvStatus}</span>
                </div>
              )}
            </div>

            <div className="pt-[16px] border-t border-[var(--stroke)]">
              <h4 className="type-subtitle m-0 mb-[4px] text-[var(--ink)]">
                Local Progress Backup (JSON)
              </h4>
              <p className="type-body-2 m-0 mb-[12px] text-[var(--ink-weak)]">
                Export or restore all course statuses, watched videos, quiz scores, and
                credentials stored in your browser.
              </p>

              <div className="flex flex-wrap items-center gap-[10px]">
                <button
                  type="button"
                  onClick={handleExportJson}
                  data-testid="export-json-btn"
                  className="nl-btn-outline inline-flex items-center gap-[6px] h-[36px] px-[14px] rounded-[8px] type-action cursor-pointer"
                >
                  <Download className="w-[15px] h-[15px]" aria-hidden="true" />
                  <span>Export JSON</span>
                </button>

                <button
                  type="button"
                  onClick={() => jsonInputRef.current?.click()}
                  data-testid="import-json-btn"
                  className="inline-flex items-center gap-[6px] h-[36px] px-[14px] rounded-[8px] border border-[var(--stroke-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--primary)] type-action cursor-pointer"
                >
                  <Upload className="w-[15px] h-[15px]" aria-hidden="true" />
                  <span>Import JSON</span>
                </button>

                <input
                  ref={jsonInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImportJson}
                  data-testid="import-json-input"
                  className="hidden"
                />
              </div>

              {backupStatus && (
                <p
                  data-testid="backup-status"
                  className="text-[13px] font-semibold text-[var(--primary)] m-0 mt-[10px]"
                >
                  {backupStatus}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Saved Credentials List */}
        <div
          data-testid="saved-credentials-list"
          className="rounded-[14px] border border-[var(--stroke-strong)] bg-[var(--surface)] p-[20px] sm:p-[24px]"
        >
          <div className="flex flex-wrap items-center justify-between gap-[10px] mb-[14px]">
            <h3 className="type-title-m m-0 text-[var(--ink)]">
              Saved Diplomas &amp; Credentials ({progress.credentials.length})
            </h3>
            <span className="text-[12px] font-semibold text-[var(--ink-weak)]">
              Stored locally in browser storage
            </span>
          </div>

          {progress.credentials.length === 0 ? (
            <p className="type-body-2 m-0 text-[var(--ink-weak)] py-[16px]">
              No credentials saved yet. Add a completed diploma above or import your LinkedIn
              Certifications.csv file to generate one-click Add-to-LinkedIn profile buttons.
            </p>
          ) : (
            <div className="flex flex-col gap-[10px]">
              {progress.credentials.map((cred) => {
                const monthName = MONTHS[Math.max(0, Math.min(11, cred.issuedMonth - 1))];
                const linkedinUrl = buildLinkedInAddUrl(cred);

                return (
                  <article
                    key={cred.id}
                    data-testid={`credential-item-${cred.id}`}
                    className="rounded-[12px] border border-[var(--stroke)] bg-[var(--surface-weak)]/55 p-[14px] flex flex-col sm:flex-row sm:items-center justify-between gap-[12px] min-w-0"
                  >
                    <div className="min-w-0">
                      <h4 className="type-subtitle m-0 text-[var(--ink)] break-words">
                        {cred.title}
                      </h4>
                      <p className="type-body-2 m-0 mt-[2px] text-[var(--ink-weak)] break-words">
                        {cred.issuer} | Issued {monthName} {cred.issuedYear}
                        {cred.credentialId ? ` | ID: ${cred.credentialId}` : ""}
                      </p>
                      {cred.certUrl && (
                        <a
                          href={cred.certUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-[4px] text-[12px] font-semibold text-[var(--primary)] mt-[4px] break-all"
                        >
                          <span>Verify credential link</span>
                          <ExternalLink className="w-[12px] h-[12px] shrink-0" aria-hidden="true" />
                        </a>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-[8px] shrink-0">
                      <a
                        href={linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid="linkedin-add-btn"
                        className="inline-flex items-center gap-[6px] h-[36px] px-[14px] rounded-[8px] bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white type-action no-underline transition-colors"
                      >
                        <span>Add to LinkedIn</span>
                        <ExternalLink className="w-[14px] h-[14px]" aria-hidden="true" />
                      </a>

                      <button
                        type="button"
                        onClick={() => removeCredential(cred.id)}
                        aria-label={`Remove ${cred.title}`}
                        className="inline-flex items-center justify-center w-[36px] h-[36px] rounded-[8px] border border-[var(--stroke-strong)] bg-[var(--surface)] text-[var(--ink-weak)] hover:text-rose-700 hover:border-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-[15px] h-[15px]" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
