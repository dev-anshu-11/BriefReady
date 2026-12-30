# BriefReady — Three Major Round 3 Improvements

## Improvement 1: AI Two-Way Communication Engine (Live Provider Integration)
- **Current Limitation:** Outgoing drafts work locally in the **Demo Outbox**, while live Gmail/Outlook sending and automatic reply ingestion require OAuth app registrations and webhook infrastructure.
- **Proposed Solution:** Connect the existing `AiCommsComposer` and Review Center to official Gmail API & Microsoft Graph send/draft endpoints so AI understands incoming threads, pulls approved project context, drafts tone-matched replies, detects scope changes, and awaits explicit human approval before sending.
- **User Benefit:** Developers spend seconds reviewing and approving client communication instead of manually drafting every follow-up and clarification email.
- **Technical Implementation:** Server-side OAuth2 token vault (AES-256-GCM encrypted at rest), token refresh worker, Google Cloud Pub/Sub & Microsoft Graph change-notification webhooks, idempotent `provider_message_id` ingestion.
- **Major Milestones:** (1) Google/Microsoft OAuth callback & encrypted storage; (2) Webhook ingestion + signature verification; (3) Approved draft → real email send; (4) Automated thread-to-project matching with Unassigned queue.
- **Expected Product Value:** Transforms BriefReady from a scoping tool into an active client-developer collaboration layer.

## Improvement 2: BriefReady Browser Companion (Production Chrome Web Store Release)
- **Current Limitation:** The Manifest V3 companion in `/browser-extension` handles on-demand Quick Capture via local "Load unpacked" testing; it is not yet published or wired to live OAuth mailbox subscriptions.
- **Proposed Solution:** Harden and publish the Chrome Extension with authenticated workspace sign-in, selective attachment upload, thread-aware project suggestions, and real-time push notifications synced with the backend Notification Center.
- **User Benefit:** Developers capture client requirements directly inside Gmail or Outlook Web in one click without switching tabs or copy-pasting.
- **Technical Implementation:** Build pipeline with TypeScript, optional host permissions strictly scoped per provider, PKCE auth flow, and Chrome Web Store Limited Use compliance review.
- **Major Milestones:** (1) TypeScript build & automated selector tests; (2) PKCE login linked to workspace sessions; (3) Selective attachment handoff; (4) Chrome Web Store review & release.
- **Expected Product Value:** Removes friction at the moment client communication happens, driving daily retention.

## Improvement 3: Project Memory & Scope Change Intelligence
- **Current Limitation:** Project-private memory and baseline comparison exist as foundational modules; semantic retrieval (RAG) and cross-project approved pattern reuse across large portfolios are not yet vector-indexed.
- **Proposed Solution:** Add tenant-scoped semantic retrieval (`pgvector` / PostgreSQL) separating private project history from approved, redacted organization standards, paired with automated baseline diffing and visual dependency impact analysis.
- **User Benefit:** Agencies reuse proven scoping patterns safely across projects while immediately seeing how a casual client request impacts effort, dependencies, and approved baselines.
- **Technical Implementation:** PostgreSQL + `pgvector` with strict pre-ranking `organization_id` / `project_id` filtering, redaction preview before promotion, citation-mandatory retrieval responses, and calibrated evaluation sets (including Hindi/Hinglish).
- **Major Milestones:** (1) Postgres + `pgvector` repository adapter; (2) Pre-filtered RAG retriever with mandatory citations; (3) Automated baseline-vs-request scope diff; (4) Multilingual evaluation gate (`>= 0.85` precision/recall).
- **Expected Product Value:** Builds durable, defensible organizational intelligence without risking cross-client data leaks.
