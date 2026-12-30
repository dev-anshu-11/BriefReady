# BriefReady — Clarity Before Commitment

> Turn vague, messy client messages into clear, evidence-backed, editable **Project Briefs** in seconds.

**BriefReady** helps freelance developers, agencies, and software teams avoid guesswork and scope creep. Every **Confirmed Requirement** links to an exact quote from what the client actually wrote, while vague wording and missing decisions are clearly separated so nothing gets assumed silently.

---

## Try It in 30 Seconds (For Judges & First-Time Users)

1. Open **BriefReady** (no sign-up needed).
2. Click **Insert Sample Request** *(or paste any client email/message)*.
3. Click **Analyze Request**.
4. Review the 4 honest categories:
   - **Confirmed Requirements** — explicitly stated, with verified verbatim quotes.
   - **Unclear Wording** — vague phrases like *"fast"*, *"modern"*, or *"ASAP"*.
   - **Missing Decisions** — important unmade choices (e.g., payment gateway, refund policy, launch date). **Never treated as requirements.**
   - **Proposed AI Insights** — helpful suggestions requiring human review.
5. **Edit** any item, **check off deliverables**, **Save Brief**, and **Copy** individual items, client questions, deliverables, or the complete Markdown brief.

---

## Main Features

- **Brief Analyzer (Default Screen):** Paste any client request → get a structured, editable Draft Project Brief with deliverables, clarification questions, and labelled assumptions.
- **Interactive Product Tour:** Streamlined 4-step spotlight walkthrough focused on the core `Brief Analyzer` workflow (skippable anytime and replayable from **Settings**).
- **Multi-Sample Presets & Exports:** One-click **E-Commerce**, **SaaS Platform**, and **Mobile App** samples, section-level copy, **Download `.md`**, **Download `.json`**, **Unsaved/Saved** state badges, and **Push to Project** workspace bridge.
- **Contradiction, Duplicate & Prompt-Injection Checks:** Flags conflicting statements (e.g., cash-only vs online payment), similar duplicates, and untrusted instruction attempts directly on the brief.
- **9 Domain Intelligence Profiles:** Tailored missing decisions and specific clarification questions for E-commerce, Web, Mobile, SaaS, APIs/Backend, AI/ML, Cybersecurity, Data Engineering, and Desktop Applications.
- **Two-Way AI Communication Engine:** Draft context-aware outgoing emails and client replies across 12 message types and 6 tones — always requiring human approval before sending *(Demo Outbox mode until OAuth is connected)*.
- **Client Review Portal (`/review/:token`):** Share a read-only, expiring, revocable link to a single approved brief version.
- **Integrations & Notification Center:** Persistent alerts, preferences, browser push permission controls, and honest OAuth setup status for Gmail & Outlook.
- **Chrome Companion Extension (`/browser-extension`):** Manifest V3 extension for one-click Quick Capture from Gmail or Outlook Web.
- **AI Evaluation Gate (`npm run eval`):** 10 labelled benchmark cases verifying zero unverified quotes and prompt-injection protection.
- **Light / Dark / System Theme:** Automatically follows your OS preference with no flash on load.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React, Framer Motion
- **Backend:** Express 4 (modular REST API) + built-in Node.js SQLite (`node:sqlite`)
- **AI:** `@google/genai` (live Gemini when `GEMINI_API_KEY` is set) with an honest deterministic local rule-based fallback
- **Deployment:** Ready for Vercel (`vercel.json` + `api/index.ts`) or any Node.js `>= 22.5` host

---

## Run Locally

**Prerequisite:** Node.js `>= 22.5`

### Windows (One Click)
Double-click **`run.bat`**.

### Any OS (Terminal)
```bash
npm install
npm run dev
```
Open **http://localhost:3000**.

*(Optional)* Copy `.env.example` to `.env.local` and add `GEMINI_API_KEY` to enable live Gemini analysis. Without it, BriefReady still works fully using its clearly labelled deterministic local analyzer.

---

## Useful Commands

| Command | What it does |
|---|---|
| `npm run dev` | Start frontend + backend dev server |
| `npm run build` | Build production app (`dist/` + `server.js`) |
| `npm start` | Run production server |
| `npm run lint` | Run TypeScript type check |
| `npm test` | Run unit, security & isolation tests |
| `npm run eval` | Run the 15-case AI evaluation benchmark |

---

## Current Honest Limitations

- **Live Gemini AI** activates only when `GEMINI_API_KEY` is configured on the server; otherwise BriefReady runs honestly in local rule-based mode.
- **Gmail / Outlook OAuth sync** and live email sending require external Google/Microsoft OAuth credentials and webhook hosting.
- **Vercel SQLite storage** (`/tmp/briefready.sqlite`) is ephemeral per serverless instance; the browser also saves edits in `localStorage`.

---

## Documentation

- [PRODUCT_EXCELLENCE_AUDIT.md](./PRODUCT_EXCELLENCE_AUDIT.md) · [ARCHITECTURE.md](./ARCHITECTURE.md) · [IMPLEMENTATION_STATUS.md](./IMPLEMENTATION_STATUS.md) · [TESTING_REPORT.md](./TESTING_REPORT.md) · [DECISIONS.md](./DECISIONS.md) · [FINAL_RELEASE_REPORT.md](./FINAL_RELEASE_REPORT.md)
- [Round 2 Submission Package](./submission/) *(includes PDF report, completed features, testing report, and Round 3 roadmap)*
