# UI Design & Palette Research Report (Læringsmotor)

Generated: 2026-12-06 | Sources: 14 web sources across 4 research tracks | Confidence: High

## Executive Summary

To upgrade Læringsmotor to a dark-first, English-language AI learning workbench while preserving Robin's Ruri Lapis Lazuli color identity (`#19213D`, `#3E60BC`, `#87AEDE`, `#E4E8E4`) and frosted pill buttons, best-practice design systems (Material Design 3, Radix Colors, Linear, Apple Liquid Glass HIG) point to four structural upgrades:

1. **OKLCH tonal surface elevation in Dark Mode** instead of raw `#000000` / `#FFFFFF` inversion, paired with 10 to 20 percent accent desaturation to eliminate halation and visual vibration.
2. **Restrained Liquid Glass placement** (navigation rails, sidebars, toolbars, segmented toggles, and pill buttons), keeping dense reading content, wiki prose, and tables on crisp, high-opacity elevated surfaces with zero glass-on-glass stacking.
3. **Tabular numerals and a 5-second visual hierarchy** (`font-variant-numeric: tabular-nums`, strict 3-step type scale, quiet chrome, functional-only status color coding).
4. **Active 3-stage Learning Studio flow** rooted in Cognitive Load Theory: high-engagement curated YouTube videos (`yt-dlp`), followed by hands-on interactive 3D Learning Machines, ending with a gamified verification quiz (XP, skill-tree milestones, explanatory feedback, spaced repetition).

## 1. Upgraded Ruri Lapis Lazuli Palette (Dark Default + Light Alternative)

Derived from Material 3 tonal elevation, Radix semantic token architecture, and APCA perceptual contrast targets (body text $L_c \ge 75$, headlines $L_c \ge 60$, controls $L_c \ge 45$):

| Semantic Token | Dark Mode (Default) | Light Mode (Alternative) | Role & Rationale |
|---|---|---|---|
| `--bg-canvas` | `#0B0F1A` | `#E6EBF0` | Deep midnight Ruri base (avoids `#000000` smearing) |
| `--bg-rail` | `#101524` | `#181A20` | Floating dark icon rail (signature anchor) |
| `--bg-glass-nav` | `rgba(20, 29, 50, 0.74)` | `rgba(255, 255, 255, 0.62)` | Liquid Glass reserved for sidebar, pills, toolbars |
| `--bg-surface-1` | `#141C30` | `rgba(255, 255, 255, 0.88)` | Primary content cards (high legibility, no glass stacking) |
| `--bg-surface-2` | `#1B2642` | `#FFFFFF` | Elevated cards, hover states, active drawers, modals |
| `--border-subtle` | `rgba(164, 196, 238, 0.14)` | `rgba(25, 33, 61, 0.09)` | Crisp edge separation without visual clutter |
| `--border-specular` | `rgba(210, 228, 255, 0.24)` | `rgba(255, 255, 255, 0.90)` | Top luminous rim on glass controls and pills |
| `--accent-primary` | `#4E73CF` | `#3E60BC` | Lapis pill fill (slightly desaturated in dark mode) |
| `--accent-highlight` | `#8AB4E8` | `#2C4694` | Links, focus rings, active progress gradients |
| `--text-primary` | `#EDF2F8` | `#19213D` | Milky off-white (prevents astigmatism halation) |
| `--text-secondary` | `#A5B4CE` | `#4B5870` | Subtitles, card labels, metadata |
| `--status-ok` | `#4FD1A5` | `#1E7E5A` | Verified mastery, passing checks, free badges |
| `--status-warn` | `#F2B65A` | `#A86414` | Due drills, streaks, pending partner certifications |
| `--status-bad` | `#F07384` | `#B83A4B` | Error bank alerts, failed checks, stop-rule warnings |

## 2. Liquid Glass & Accessibility Rules

- **Use glass only on chrome and floating controls:** Sidebar, pill buttons, segmented toggles, search bar, and floating machine HUD controls.
- **Keep reading and learning content crisp:** Wiki articles, course tables, video transcripts, and quiz cards sit on elevated solid/high-opacity Layer 1 surfaces.
- **Respect OS accessibility preferences:** Add `@media (prefers-reduced-transparency: reduce)` fallback to solid surfaces and `@media (prefers-reduced-motion: reduce)` to disable spring/morph transitions.
- **Tabular numerals everywhere:** Apply `font-variant-numeric: tabular-nums` to all KPIs, XP counters, timers, course hours, break-even numbers, and 3D machine readouts.

## 3. Interactive Learning Studio & Competency Tracks

To replace plain Drill & Error Bank while reducing extraneous cognitive load:

- **Five competency tracks across M01 to M15:**
  - `Foundations`: M01 (Inside the Model), M02 (Reasoning), M04 (Data Moat)
  - `Practitioner`: M03 (Adaptation: RAG & Fine-Tuning), M08 (Agents & MCP), M11 (Evals)
  - `Senior Engineer`: M06 (Model Size & KV-Cache), M07 (GPUs & Chips), M09 (Agent Control & Hooks), M13 (Memory & LLM Wiki)
  - `Lead Architect`: M05 (Open Weights vs Closed API), M10 (Infrastructure & Security), M14 (AI Economics)
  - `Principal & Governance`: M12 (Unfiltered Models & Risk, conceptual R10), M15 (Regulation: EU AI Act & GDPR)
- **Three-step gamified module loop:**
  1. **Watch (Curated YouTube via `yt-dlp`):** Top-engagement videos ranked by views, like ratio, and recency, linked to modules and certifications.
  2. **Interact (3D Learning Machine):** Live model-driven explorable (following `.agents/skills/learning-machine/SKILL.md`), single screen with zero scroll.
  3. **Verify (Final Quiz):** Short mastery quiz unlocked at the end of the module with XP, daily streak, skill-tree badge progress, explanatory source-cited feedback, and spaced repetition.

## Sources

1. Dark mode OKLCH & tonal elevation (M3, Radix, Linear): [Muzli](https://muz.li), [A11yFlow](https://a11yflow.dev), [LogRocket](https://logrocket.com)
2. APCA perceptual contrast & halation avoidance: [Design Agent](https://design-agent.dev), [Zignuts](https://zignuts.com)
3. Apple Liquid Glass HIG (structural placement, Regular vs Clear, Reduce Transparency): [Apple Developer HIG](https://developer.apple.com), [Supercharge Design](https://supercharge.design), [Stackademic](https://stackademic.com)
4. Cognitive Load Theory, active media, gamification & mastery quizzes: [eLeaP Research](https://eleapsoftware.com)
5. SaaS dashboard 5-second rule, visual hierarchy & tabular numerals: [Lollypop Design](https://lollypop.design), [Wandr Studio](https://wandr.studio), [Elmntl](https://elmntl.co)
