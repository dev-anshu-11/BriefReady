# BriefReady — Changes from Original Plan

## Summary
The Round 2 engineering priority shifted cleanly from building broad multi-channel automation to guaranteeing that **a first-time judge can open BriefReady, paste any vague client request, generate a structured Draft Project Brief, edit it, save it, and copy the result without assistance**.

| Area | Original Plan | Actual Round 2 Implementation | Reason |
|---|---|---|---|
| **Backend Stack** | Provisionally FastAPI + PostgreSQL (if no repo existed) | Kept existing Express + TypeScript + Vite + Tailwind monolith with built-in `node:sqlite` | Zero extra runtimes, single language, preserves existing UI |
| **Default Landing Screen** | Dashboard / Communication Inbox | **Brief Analyzer** (`BriefAnalyzerView.tsx`) directly on load (no blocking modal) | Judges immediately reach the mandatory Round 2 request-to-brief workflow |
| **AI Provider Mode** | Live LLM required | Abstract adapter supporting **live Gemini** (`GEMINI_API_KEY`) + honest **deterministic local rule-based fallback** | Works reliably offline/without paid API keys while never faking live AI |
| **Onboarding Tour** | Auto-opening Welcome Modal | Non-blocking by default; replayable from **Settings → Replay Product Tour** | Prevents obscuring the core analyzer on a judge's first visit |
| **Billing / Ledger View** | Not in SRS core scope (existed in starter repo) | Preserved in codebase without breaking existing navigation | Avoided destructive UI rewrites while prioritizing brief review |
| **Gmail / Outlook Live Sync** | Full Pub/Sub & Graph automation | Honest `Configuration Required` state + working on-demand Chrome MV3 **Quick Capture** (`/browser-extension`) | Requires external OAuth credentials and cloud webhook hosting |
| **Fine-Tuning** | Mentioned as possible future improvement | Replaced with **AI Evaluation Gate (`npm run eval`)** + opt-in synthetic JSONL export | Aligns with SRS `AIG-007`: RAG & evaluation first, zero unreviewed client data training |

## How This Still Solves the Original Problem
Every core principle remains enforced in code: **evidence-first confirmed requirements**, **visible ambiguity**, **missing decisions separated from requirements**, **human approval before commitment**, and **editable, copyable project briefs**.
