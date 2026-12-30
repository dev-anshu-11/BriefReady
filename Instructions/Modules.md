# BriefReady — Module Breakdown

> **Clarity Before Commitment.** Companion to [`SRS.md`](./SRS.md). Version 1.0, 29 December 2026.

All modules are **Not Started**. The repository was not inspected when this draft was written.

## Priority, Phases and Waves

**Priority:** P0 = MVP · P1 = next phase · P2 = advanced · P3 = future automation.
A requirement's own priority in the SRS governs when a module contains mixed priorities.

**Phases (technical depth):** 1 UI and frontend → 2 backend, database, authentication → 3 AI → 4 integrations and automation. "Slice" means UI, backend and any AI are delivered together after the MVP completes Phase 3.

| Wave | Build order | Exit criterion |
|---|---|---|
| 0 | M00, M01 | Repository audited; shell and design system usable |
| 1 | M08, M02, M03, M04, M05, M06 | Core workflow works on typed adapters |
| 2 | M07 and P0 QA | Judge journey passes SRS goals G1 and G2 |
| 3 | M13, M10, M11, M12, M14, M09, M15 | Scope is controlled, reviewed and handed off |
| 4 | M20, M21, M17, M16, M18, M19, M22, M23, M27 | Advanced intelligence passes isolation and evaluation |
| 5 | M24, M25, M26 | Automation works only through Review Mode |
| Continuous | M28 | Release gate met every time |

Waves 0–2 are first delivered in Phase 1. Their modules are then completed through Phases 2 and 3 before Wave 3.

> **Change from the original plan:** M14 Client Review Portal was not assigned to any wave. It is placed in Wave 3 as P1. Confirm this (SRS OD-08).

## Module Index

| ID | Module | Priority | Wave | Phase | Status |
|---|---|---|---|---|---|
| M00 | Repository Audit & Engineering Foundation | P0 | 0 | 1 | Not Started |
| M01 | App Shell & Design System | P0 | 0 | 1 | Not Started |
| M02 | Workspace & Project Management | P0 | 1 | 1–2 | Not Started |
| M03 | Source Intake | P0 | 1 | 1–2 | Not Started |
| M04 | Requirement Intelligence | P0 | 1 | 1–3 | Not Started |
| M05 | Clarification & Decision Center | P0 | 1 | 1–3 | Not Started |
| M06 | Project Brief Builder | P0 | 1 | 1–3 | Not Started |
| M07 | Demo Experience & Judge Journey | P0 | 2 | 1–3 | Not Started |
| M08 | Persistence & Access Foundation | P0 | 1 | 1–2 | Not Started |
| M09 | Developer Handoff | P1 | 3 | Slice | Not Started |
| M10 | Assumptions & Exclusions | P1 | 3 | Slice | Not Started |
| M11 | Contradiction & Duplicate Detection | P1 | 3 | Slice | Not Started |
| M12 | Scope Baseline & Change Intelligence | P1 | 3 | Slice | Not Started |
| M13 | Requirement Traceability | P1 | 3 | Slice | Not Started |
| M14 | Client Review Portal | P1 | 3 | Slice | Not Started |
| M15 | Import & Export | P1 | 3 | Slice | Not Started |
| M16 | Feasibility & Risk Analyzer | P2 | 4 | Slice | Not Started |
| M17 | Dependency & Impact Intelligence | P2 | 4 | Slice | Not Started |
| M18 | Effort & Complexity Estimator | P2 | 4 | Slice | Not Started |
| M19 | Technical Compatibility Checker | P2 | 4 | Slice | Not Started |
| M20 | Project & Organization Memory | P2 | 4 | Slice | Not Started |
| M21 | Knowledge Governance | P2 | 4 | Slice | Not Started |
| M22 | Project Lifecycle Intelligence | P2 | 4 | Slice | Not Started |
| M23 | Handover Assistant | P2 | 4 | Slice | Not Started |
| M24 | Communication Inbox & Review Center | P3 | 5 | 4 | Not Started |
| M25 | External Integrations | P3 | 5 | 4 | Not Started |
| M26 | Notifications & Follow-ups | P3 | 5 | 4 | Not Started |
| M27 | Multilingual Intelligence | P2 | 4 | Slice | Not Started |
| M28 | Security, QA & Release Hardening | P0 | Continuous | 1–4 | Not Started |

---

## Modules

### M00 — Repository Audit & Engineering Foundation
**Priority:** P0 · **Wave:** 0 · **Status:** Not Started
- **Purpose:** Understand the existing code before changing it and set engineering standards.
- **Responsibilities:** Inventory stack, structure and existing decisions; reconcile them with these documents; decide the stack (OD-01); set up lint, types, tests and CI.
- **Inputs:** Existing repository, SRS, this file.
- **Outputs:** Audit note, decision records, working developer setup and CI.
- **Depends on:** None.
- **Main components:** Audit checklist, project conventions, CI pipeline, environment template.
- **Data entities:** None.
- **SRS requirements:** NFR-MNT-001, NFR-MNT-002, NFR-MNT-003, SEC-013
- **Acceptance criteria:**
  - [ ] Stack and conflicts with these documents are recorded before implementation.
  - [ ] A clean checkout builds and tests using documented steps.
  - [ ] CI runs lint, type check, tests, build and secret/dependency scans.

### M01 — App Shell & Design System
**Priority:** P0 · **Wave:** 0 · **Status:** Not Started
- **Purpose:** Give every screen one clear, accessible and consistent frame.
- **Responsibilities:** Navigation, layout, design tokens, stepper, help, and empty/loading/error patterns.
- **Inputs:** SRS sections 13 and 14.
- **Outputs:** Responsive shell and reusable components.
- **Depends on:** M00.
- **Main components:** `AppShell`, `WorkflowStepper`, `ClassBadge`, `EvidencePanel` (layout), `EmptyState`, `ErrorState`, `HelpTip`, `Toast`, `ConfirmDialog`.
- **Data entities:** None persisted; view preferences only.
- **SRS requirements:** FR-UXJ-002, FR-UXJ-003, FR-UXJ-004, FR-UXJ-005, NFR-A11Y-001, NFR-RSP-001, NFR-CMP-001, NFR-PERF-001
- **Acceptance criteria:**
  - [ ] Core layouts work from 360 px to 1920 px without horizontal page scrolling.
  - [ ] All controls are keyboard operable with visible focus.
  - [ ] Classification never relies on colour alone.
  - [ ] Only implemented routes appear in navigation.

### M02 — Workspace & Project Management
**Priority:** P0 · **Wave:** 1 · **Status:** Not Started
- **Purpose:** Organize work into isolated workspaces and projects.
- **Responsibilities:** Workspace setup, project lifecycle, overview, next action, members (P1).
- **Inputs:** User identity, project details, record counts.
- **Outputs:** Projects, stage and next action.
- **Depends on:** M01, M08.
- **Main components:** Project list, create dialog, overview, `ProjectService`, next-action rules, member settings.
- **Data entities:** Organization, Membership, Project, ProjectMember.
- **SRS requirements:** FR-WSP-001, FR-WSP-002, FR-WSP-003, FR-WSP-004
- **Acceptance criteria:**
  - [ ] A project can be created with only a name.
  - [ ] Archive and restore preserve all data.
  - [ ] Each stage shows one primary next action and real counts.

### M03 — Source Intake
**Priority:** P0 · **Wave:** 1 · **Status:** Not Started
- **Purpose:** Capture client material without altering or losing it.
- **Responsibilities:** Paste, upload, parse, version, record origin and show status.
- **Inputs:** Text, TXT, MD, PDF, DOCX; later scans.
- **Outputs:** Immutable, segmented source versions.
- **Depends on:** M02, M08.
- **Main components:** Intake form, upload control, preview, parser adapters, processing state, `SourceService`.
- **Data entities:** Source, SourceVersion, AnalysisRun.
- **SRS requirements:** FR-SRC-001, FR-SRC-002, FR-SRC-003, FR-SRC-004, FR-SRC-005, NFR-REL-001, SEC-005
- **Acceptance criteria:**
  - [ ] Pasted text is preserved exactly with its origin.
  - [ ] Bad files are rejected safely with a useful reason.
  - [ ] Failures never lose input.
  - [ ] Phase 1 offers only the input types that actually work.

### M04 — Requirement Intelligence
**Priority:** P0 · **Wave:** 1 · **Status:** Not Started
- **Purpose:** Turn sources into classified, evidence-backed proposals.
- **Responsibilities:** Extraction, four-class rules, quote verification, domain gap checks, human review, safe re-analysis.
- **Inputs:** Source versions, domain profiles, existing items.
- **Outputs:** Pending items with evidence and reasons; reviewed items.
- **Depends on:** M03, M08.
- **Main components:** `AnalysisService` (mock then AI adapter), schema validator, evidence verifier, classification policy, review list, evidence viewer.
- **Data entities:** Item, ItemRevision, EvidenceSpan, DomainProfile, AnalysisRun.
- **SRS requirements:** FR-REQ-001, FR-REQ-002, FR-REQ-003, FR-REQ-004, FR-REQ-005, FR-REQ-006, FR-REQ-007, FR-EVD-001, FR-EVD-002, FR-RVM-001, AIG-001, AIG-002, AIG-003, AIG-004, AIG-005, AIG-006, AIG-008, NFR-PERF-003, NFR-PORT-001, SEC-007
- **Acceptance criteria:**
  - [ ] No Confirmed item exists without verified evidence or approval.
  - [ ] All AI items start as Pending.
  - [ ] Re-analysis never overwrites human work.
  - [ ] Phase 3 meets the SRS section 21 AI targets.

### M05 — Clarification & Decision Center
**Priority:** P0 · **Wave:** 1 · **Status:** Not Started
- **Purpose:** Turn uncertainty into questions and recorded decisions.
- **Responsibilities:** Generate, edit, prioritize and copy questions; record answers; approve and supersede decisions.
- **Inputs:** Unclear items, Missing Decisions, client replies.
- **Outputs:** Client-ready questions, decisions, item change proposals.
- **Depends on:** M04.
- **Main components:** Question board, message composer, answer recorder, decision register, approval dialog.
- **Data entities:** ClarificationQuestion, Answer, Decision, ApprovalRecord.
- **SRS requirements:** FR-CLQ-001, FR-CLQ-002, FR-CLQ-003, FR-DEC-001, FR-DEC-002
- **Acceptance criteria:**
  - [ ] Every gap has a question or a reasoned dismissal.
  - [ ] Answers never change classification without review.
  - [ ] Approved decisions are immutable and show their authority.

### M06 — Project Brief Builder
**Priority:** P0 · **Wave:** 1 · **Status:** Not Started
- **Purpose:** Produce a clear, honest scope brief.
- **Responsibilities:** Assemble, edit, version, approve, flag staleness and export Markdown.
- **Inputs:** Accepted items, open gaps, decisions, user text.
- **Outputs:** Draft and approved brief versions; Markdown file.
- **Depends on:** M04, M05.
- **Main components:** Brief assembler, section editor, difference view, approval control, Markdown exporter.
- **Data entities:** Brief, BriefVersion, ApprovalRecord.
- **SRS requirements:** FR-BRF-001, FR-BRF-002, FR-BRF-003, FR-BRF-004, FR-BRF-005
- **Acceptance criteria:**
  - [ ] Confirmed section contains only accepted Confirmed items.
  - [ ] Open and missing items are visibly separate.
  - [ ] Approved versions cannot change; manual edits are not silently lost.

### M07 — Demo Experience & Judge Journey
**Priority:** P0 · **Wave:** 2 · **Status:** Not Started
- **Purpose:** Make the value understandable in 60 seconds and the workflow completable alone.
- **Responsibilities:** Landing page, onboarding, fictional seed data, guided stepper, reset, honest mock labels, usability tests.
- **Inputs:** Core modules and the SRS section 14.5 scenario.
- **Outputs:** One-click demo and usability findings.
- **Depends on:** M01, M02, M03, M04, M05, M06.
- **Main components:** Landing page, demo loader, seed fixtures, guide, demo banner.
- **Data entities:** Isolated demo copies of core entities.
- **SRS requirements:** FR-DMO-001, FR-DMO-002, FR-DMO-003, FR-UXJ-001, FR-UXJ-002, FR-UXJ-005
- **Acceptance criteria:**
  - [ ] One action from landing page to demo; no sign-up.
  - [ ] At least 4 of 5 first-time users meet SRS goals G1 and G2.
  - [ ] Precomputed output is labelled and never attributed to user text.
  - [ ] Reset completes within 2 seconds.

### M08 — Persistence & Access Foundation
**Priority:** P0 · **Wave:** 1 · **Status:** Not Started
- **Purpose:** Provide data contracts, persistence, identity, tenancy and audit.
- **Responsibilities:** Phase 1: typed contracts and mock store with tenant fields. Phase 2: database, migrations, authentication, authorization and audit.
- **Inputs:** Domain model, role matrix, requests.
- **Outputs:** Scoped repositories, APIs, sessions, audit events.
- **Depends on:** M00.
- **Main components:** Service interfaces, mock and API adapters, policy layer, repositories, auth, audit writer.
- **Data entities:** User, Organization, Membership, ProjectMember, AuditEvent; base fields for all records.
- **SRS requirements:** FR-ACC-001, FR-ACC-002, FR-AUD-001, FR-AUD-002, SEC-001, SEC-002, SEC-003, SEC-004, SEC-010, AIG-009, NFR-PERF-002, NFR-OBS-001
- **Acceptance criteria:**
  - [ ] Both adapters pass the same contract tests.
  - [ ] Permission-matrix and cross-tenant tests pass.
  - [ ] Audit events cannot be edited through the application.

### M09 — Developer Handoff
**Priority:** P1 · **Wave:** 3 · **Status:** Not Started
- **Purpose:** Give developers traceable, actionable scope.
- **Responsibilities:** Readiness check, package generation, draft acceptance criteria.
- **Inputs:** Approved brief, decisions, assumptions, exclusions, links.
- **Outputs:** Handoff package.
- **Depends on:** M06.
- **Main components:** Readiness panel, package builder, work item editor.
- **Data entities:** HandoffPackage, TraceLink.
- **SRS requirements:** FR-HND-001, FR-HND-002
- **Acceptance criteria:**
  - [ ] Every work item traces to an accepted requirement.
  - [ ] Overrides and AI-drafted criteria are clearly shown.

### M10 — Assumptions & Exclusions
**Priority:** P1 · **Wave:** 3 · **Status:** Not Started
- **Purpose:** Make premises and boundaries explicit.
- **Responsibilities:** Registers, validation, approval, conflict flags.
- **Inputs:** Items, decisions, user entries, AI proposals.
- **Outputs:** Approved assumptions and exclusions for briefs and handoffs.
- **Depends on:** M04, M06.
- **Main components:** Two registers and linking controls.
- **Data entities:** Assumption, Exclusion, TraceLink.
- **SRS requirements:** FR-ASM-001, FR-ASM-002
- **Acceptance criteria:**
  - [ ] Invalidated assumptions flag linked items.
  - [ ] Approved exclusions appear in new briefs.

### M11 — Contradiction & Duplicate Detection
**Priority:** P1 · **Wave:** 3 · **Status:** Not Started
- **Purpose:** Catch repeated and conflicting scope.
- **Responsibilities:** Detect, explain, propose merge or resolution.
- **Inputs:** Items, decisions, evidence.
- **Outputs:** Flags and proposals.
- **Depends on:** M04, M05.
- **Main components:** Detector, side-by-side comparison, merge and undo.
- **Data entities:** Item flags, TraceLink, AnalysisRun.
- **SRS requirements:** FR-CDD-001, FR-CDD-002
- **Acceptance criteria:**
  - [ ] No automatic merges; evidence survives merge and undo.
  - [ ] Contradiction recall meets the FR-CDD-002 target.

### M12 — Scope Baseline & Change Intelligence
**Priority:** P1 · **Wave:** 3 · **Status:** Not Started
- **Purpose:** Protect agreed scope and make change visible.
- **Responsibilities:** Baselines, change detection, approval and comparison.
- **Inputs:** Approved brief, new sources.
- **Outputs:** Baseline versions and change proposals.
- **Depends on:** M05, M06.
- **Main components:** Snapshot service, comparator, change review, history view.
- **Data entities:** ScopeBaseline, ChangeProposal, ApprovalRecord.
- **SRS requirements:** FR-SCP-001, FR-SCP-002, FR-SCP-003
- **Acceptance criteria:**
  - [ ] Baselines are immutable.
  - [ ] Every change needs human approval and creates a new version.

### M13 — Requirement Traceability
**Priority:** P1 · **Wave:** 3 · **Status:** Not Started
- **Purpose:** Show the full chain from source to delivery. Basic evidence links are already P0 in M04.
- **Responsibilities:** Matrix, orphan and broken-link reports.
- **Inputs:** Evidence and typed links.
- **Outputs:** Traceability matrix and report.
- **Depends on:** M04, M05, M06.
- **Main components:** Link service, matrix view, orphan report.
- **Data entities:** TraceLink, EvidenceSpan.
- **SRS requirements:** FR-EVD-003
- **Acceptance criteria:**
  - [ ] Each baseline requirement resolves to evidence or approval.
  - [ ] All broken links are listed.

### M14 — Client Review Portal
**Priority:** P1 · **Wave:** 3 · **Status:** Not Started
- **Purpose:** Let clients review and approve in plain language.
- **Responsibilities:** Scoped links, identity check, comments, approval.
- **Inputs:** Frozen brief version, reviewer email.
- **Outputs:** Comments, proposals, approval record.
- **Depends on:** M06, M08.
- **Main components:** Share dialog, verification, review page, feedback inbox.
- **Data entities:** ReviewLink, ClientComment, ApprovalRecord.
- **SRS requirements:** FR-CRA-001, FR-CRA-002, SEC-011
- **Acceptance criteria:**
  - [ ] A link exposes only its brief version and can be revoked.
  - [ ] Approval is bound to the reviewer and version hash.

### M15 — Import & Export
**Priority:** P1 · **Wave:** 3 · **Status:** Not Started
- **Purpose:** Move information in and out without losing status.
- **Responsibilities:** Document export, requirement import, project data export.
- **Inputs:** CSV, Markdown, project records.
- **Outputs:** PDF, DOCX, Markdown, JSON, archive; pending items.
- **Depends on:** M03, M04, M06.
- **Main components:** Exporters, import mapper, preview, manifest.
- **Data entities:** Source, Item, BriefVersion, HandoffPackage (when available).
- **SRS requirements:** FR-IMX-001, FR-IMX-002, FR-IMX-003
- **Acceptance criteria:**
  - [ ] Formats preserve labels and requirement set.
  - [ ] Imports never arrive as Confirmed.

### M16 — Feasibility & Risk Analyzer
**Priority:** P2 · **Wave:** 4 · **Status:** Not Started
- **Purpose:** Surface delivery risk early.
- **Responsibilities:** Propose risks and feasibility findings with basis.
- **Inputs:** Accepted items, constraints, assumptions.
- **Outputs:** Risk register and findings.
- **Depends on:** M04, M05, M10.
- **Main components:** Analyzer, risk register, review panel.
- **Data entities:** Risk, FeasibilityFinding.
- **SRS requirements:** FR-FSR-001, FR-FSR-002
- **Acceptance criteria:**
  - [ ] Each finding shows basis and linked items.
  - [ ] AI findings stay Proposed until reviewed.

### M17 — Dependency & Impact Intelligence
**Priority:** P2 · **Wave:** 4 · **Status:** Not Started
- **Purpose:** Show what depends on what and what a change affects.
- **Responsibilities:** Dependency links, cycle detection, impact lists.
- **Inputs:** Items, trace links, change proposals.
- **Outputs:** Graph, list and impact report.
- **Depends on:** M04, M13.
- **Main components:** Link editor, graph and list views, impact engine.
- **Data entities:** DependencyLink, TraceLink.
- **SRS requirements:** FR-DIA-001, FR-DIA-002
- **Acceptance criteria:**
  - [ ] Cycles are flagged.
  - [ ] Direct impacts are complete; inferred impacts are labelled.

### M18 — Effort & Complexity Estimator
**Priority:** P2 · **Wave:** 4 · **Status:** Not Started
- **Purpose:** Support planning without false precision.
- **Responsibilities:** Ranges, assumptions, actuals and calibration.
- **Inputs:** Accepted requirements, past actuals.
- **Outputs:** Complexity and effort ranges.
- **Depends on:** M04, M06.
- **Main components:** Estimate panel, basis view, actuals entry.
- **Data entities:** Estimate.
- **SRS requirements:** FR-EST-001, FR-EST-002
- **Acceptance criteria:**
  - [ ] No single-point estimates or prices.
  - [ ] Blocked requirements are not estimated.

### M19 — Technical Compatibility Checker
**Priority:** P2 · **Wave:** 4 · **Status:** Not Started
- **Purpose:** Find conflicting technical choices.
- **Responsibilities:** Check platforms, versions, integrations and constraints.
- **Inputs:** Technical requirements and decisions.
- **Outputs:** Cited findings.
- **Depends on:** M04, M05.
- **Main components:** Constraint extractor, rule checks, findings panel.
- **Data entities:** CompatibilityFinding.
- **SRS requirements:** FR-TCP-001
- **Acceptance criteria:**
  - [ ] Findings cite items and sources.
  - [ ] Unsourced version claims are marked Unverified.

### M20 — Project & Organization Memory
**Priority:** P2 · **Wave:** 4 · **Status:** Not Started
- **Purpose:** Reuse knowledge safely through retrieval.
- **Responsibilities:** Private project memory, shared organization memory, scoped retrieval, promotion and deletion.
- **Inputs:** Sources, approved records, approved lessons.
- **Outputs:** Cited retrieval results.
- **Depends on:** M02, M08.
- **Main components:** Indexer, scoped retriever, memory browser, promotion and redaction preview.
- **Data entities:** MemoryItem.
- **SRS requirements:** FR-MEM-001, FR-MEM-002, FR-MEM-003, FR-MEM-004, AIG-009
- **Acceptance criteria:**
  - [ ] Both layers pass cross-project and cross-organization isolation tests.
  - [ ] Nothing is promoted without approval.
  - [ ] Deleted content stops appearing within 5 minutes.

### M21 — Knowledge Governance
**Priority:** P2 · **Wave:** 4 · **Status:** Not Started
- **Purpose:** Control what knowledge is trusted and reused.
- **Responsibilities:** Approval, ownership, review, deprecation; optional future datasets.
- **Inputs:** Proposed knowledge, consent.
- **Outputs:** Approved entries; versioned datasets (P3).
- **Depends on:** M20.
- **Main components:** Approval queue, review schedule, dataset registry.
- **Data entities:** MemoryItem, KnowledgeDataset, ApprovalRecord.
- **SRS requirements:** FR-KGV-001, FR-KGV-002, AIG-007
- **Acceptance criteria:**
  - [ ] Only approved organization knowledge is retrieved.
  - [ ] No dataset example lacks approval and consent.

### M22 — Project Lifecycle Intelligence
**Priority:** P2 · **Wave:** 4 · **Status:** Not Started
- **Purpose:** Show project health and capture lessons.
- **Responsibilities:** Ageing, staleness, scope change summary, lesson drafts.
- **Inputs:** Records and audit events.
- **Outputs:** Lifecycle view and proposed lessons.
- **Depends on:** M12, M13.
- **Main components:** Timeline, attention list, lesson review.
- **Data entities:** AuditEvent, ScopeBaseline, MemoryItem (when available).
- **SRS requirements:** FR-LCI-001, FR-LCI-002
- **Acceptance criteria:**
  - [ ] Every figure drills down to records.
  - [ ] Lessons are not shared without approval.

### M23 — Handover Assistant
**Priority:** P2 · **Wave:** 4 · **Status:** Not Started
- **Purpose:** Help new team members understand a project.
- **Responsibilities:** Cited questions and answers; handover pack.
- **Inputs:** Approved project knowledge.
- **Outputs:** Answers and pack.
- **Depends on:** M09, M13, M20.
- **Main components:** Question panel, citation viewer, pack builder.
- **Data entities:** MemoryItem, HandoffPackage, ScopeBaseline.
- **SRS requirements:** FR-HOA-001, FR-HOA-002
- **Acceptance criteria:**
  - [ ] Every answer is cited or says it was not found.
  - [ ] No cross-project content appears.

### M24 — Communication Inbox & Review Center
**Priority:** P3 · **Wave:** 5 · **Status:** Not Started
- **Purpose:** Bring new communications into **Review Mode**. The approval invariant itself is P0 and built from M04 onward.
- **Responsibilities:** Detect, map, triage, propose, review and audit.
- **Inputs:** Authorized messages, current approved records.
- **Outputs:** Evidence-linked proposals and human outcomes.
- **Depends on:** M03, M04, M11, M12.
- **Main components:** Inbox, project assignment, triage service, current-versus-proposed view, review actions.
- **Data entities:** InboxMessage, ChangeProposal, Item, AuditEvent.
- **SRS requirements:** FR-RVM-001, FR-RVM-002, FR-RVM-003, FR-RVM-004
- **Acceptance criteria:**
  - [ ] No approved record or memory changes without a human action.
  - [ ] Duplicate deliveries create no duplicate proposals.
  - [ ] Scope changes cannot be bulk approved.

### M25 — External Integrations
**Priority:** P3 · **Wave:** 5 · **Status:** Not Started
- **Purpose:** Connect authorized tools with least privilege.
- **Responsibilities:** OAuth, scoped sync, export, retries and disconnect.
- **Inputs:** Consent, selected channels or files, provider events.
- **Outputs:** Inbox messages, tracker items, sync status.
- **Depends on:** M03, M08, M09, M24.
- **Main components:** Connector adapters, token vault, webhook/sync worker, settings.
- **Data entities:** IntegrationConnection, InboxMessage.
- **SRS requirements:** FR-INT-001, FR-INT-002, FR-INT-003, FR-INT-004, SEC-012
- **Acceptance criteria:**
  - [ ] Only selected locations are read.
  - [ ] Disconnect stops sync and revokes tokens.
  - [ ] Repeated export creates no duplicates.

### M26 — Notifications & Follow-ups
**Priority:** P3 · **Wave:** 5 · **Status:** Not Started
- **Purpose:** Keep pending work from being forgotten.
- **Responsibilities:** Notifications, preferences, reminders and draft follow-ups.
- **Inputs:** Events, question status, preferences.
- **Outputs:** In-app and email notices; drafts.
- **Depends on:** M02, M05.
- **Main components:** Notification centre, scheduler, preferences, draft composer.
- **Data entities:** Notification.
- **SRS requirements:** FR-NTF-001, FR-NTF-002
- **Acceptance criteria:**
  - [ ] Access rules apply to notification content.
  - [ ] Nothing is sent to a client without a human send action.

### M27 — Multilingual Intelligence
**Priority:** P2 · **Wave:** 4 · **Status:** Not Started
- **Purpose:** Work with clients in their language, beginning with Hindi and Hinglish.
- **Responsibilities:** Language handling, labelled translation, localization, evaluation.
- **Inputs:** Multilingual sources, language choice.
- **Outputs:** Original-language evidence and translated artefacts.
- **Depends on:** M03, M04, M06.
- **Main components:** Language detection, translation adapter, locale files, evaluation sets.
- **Data entities:** SourceVersion, BriefVersion, translation metadata.
- **SRS requirements:** FR-MLG-001, FR-MLG-002
- **Acceptance criteria:**
  - [ ] Evidence is always original text.
  - [ ] Each supported language passes its evaluation set.

### M28 — Security, QA & Release Hardening
**Priority:** P0 · **Wave:** Continuous · **Status:** Not Started
- **Purpose:** Keep every release safe, tested and honest.
- **Responsibilities:** Threat modelling, security and tenancy tests, AI evaluation, accessibility, performance, backup and release gates.
- **Inputs:** Every module's changes and SRS targets.
- **Outputs:** Test reports, fixes and release decision.
- **Depends on:** M00; applies to all modules.
- **Main components:** Test suites, evaluation set, security checklist, monitoring, release checklist.
- **Data entities:** AuditEvent, AnalysisRun, test fixtures.
- **SRS requirements:** SEC-001, SEC-002, SEC-003, SEC-004, SEC-005, SEC-006, SEC-007, SEC-008, SEC-009, SEC-010, SEC-011, SEC-012, SEC-013, AIG-006, NFR-SCL-001, NFR-REL-002, NFR-COST-001
- **Acceptance criteria:**
  - [ ] The SRS section 21 release gate passes for the delivered scope.
  - [ ] No open critical or high security defect.
  - [ ] A backup restore is tested before production use.

---

## Dependency Overview (P0)

```mermaid
flowchart LR
  M00 --> M01
  M00 --> M08
  M01 --> M02
  M08 --> M02
  M02 --> M03
  M03 --> M04
  M04 --> M05
  M04 --> M06
  M05 --> M06
  M06 --> M07
  M28[M28 continuous] -.-> M07
```
