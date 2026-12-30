# BriefReady — Round 2 Gap Analysis

> **Date:** 30 December 2026  
> **Primary Goal:** A judge opens BriefReady, pastes any vague client request, receives a structured **Draft Project Brief** (Confirmed, Unclear, Missing Decisions, Quotes, Deliverables, Questions, Assumptions), edits/checks/saves it, and copies the final output — unaided and without creating an account.

## 1. Current Repository Audit

| Area | Status Before Fix | Finding |
|---|---|---|
| **Default landing screen** | Gap | Opened on `CommunicationInboxView` (multi-channel email triage), requiring judges to hunt for where to paste a raw client request. |
| **Requirement analysis** | Partial | `POST /api/ai/analyze` works with real local rule-based extraction + quote verification (or live Gemini if keyed), **but** did not produce a full structured Draft Brief (Overview, Deliverables checklist, labelled Assumptions) in the main UI. |
| **Editable Brief Builder** | Gap | Original UI exported static Markdown/HTML from `ProjectsView`, but lacked an inline-editable brief where judges can edit text, add/remove items, check/uncheck deliverables, and save changes back to SQLite. |
| **Granular Copy Actions** | Gap | No one-click **Copy individual requirement**, **Copy questions**, **Copy deliverables checklist**, or **Copy complete structured brief** on the main workflow screen. |
| **Hardcoded Showcase Rows** | Noted | Secondary views (`OverviewView`, `TraceabilityMatrixView`) contain static seed arrays for demo aesthetics; they are **not** used for the live analysis result. |
| **Honest AI Mode Disclosure** | Working | Backend explicitly reports `live_gemini` vs `local_rule_based` and never invents quotes, prices, or deadlines. |
| **Persistence** | Partial | `GET/PUT /api/workspace/state` works in SQLite, now complemented by dedicated `GET/PUT /api/brief/saved`. |

## 2. Corrective Actions Implemented (P0)

1. Added **`POST /api/brief/analyze`** and **`GET/PUT /api/brief/saved`** in `server/routes/api.ts` (SQLite-backed, deterministic quote verification, domain checklist detection for E-commerce/Web/Mobile/AI/Cybersecurity).
2. Added **`src/components/BriefAnalyzerView.tsx`** using the existing `WorkspaceShell` and dual-theme design tokens — featuring:
   - Prominent request input editor + one-click **Insert Sample Request** (exact clothing e-commerce scenario)
   - Honest **Analyze Request** button with validation, loading, and error states
   - Original Request panel preserving verbatim client wording
   - Fully editable **Confirmed Requirements**, **Unclear Wording**, **Missing Decisions**, **Deliverables Checklist**, **Client Clarification Questions**, and **Assumptions**
   - Working **Copy** actions (individual item, questions, deliverables, complete Markdown brief)
   - Real **Save Brief** persistence to SQLite + `localStorage`
3. Set **`brief_analyzer`** as the default landing view and top sidebar item so judges can complete the entire Round 2 workflow in under 60 seconds without signing up.
4. Froze non-essential P3 expansion (OAuth sync, extension monitoring, fine-tuning) while preserving all existing code.
