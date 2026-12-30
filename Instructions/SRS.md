# BriefReady — Software Requirements Specification

> **Clarity Before Commitment.**

## 1. Document Information and Version History

| Field | Value |
|---|---|
| Product | BriefReady: AI-Powered Requirement Clarification & Project Scoping Platform |
| Document | Software Requirements Specification (SRS) |
| Version | 1.0 (Draft) |
| Date | 29 December 2026 |
| Product owner | Devanshu |
| Status | Pending owner review |
| Companion | [`Modules.md`](./Modules.md) |
| Repository check | **Not performed.** The repository was not available when this draft was written. Reconcile it with existing code and decisions during module M00. |

| Version | Date | Change |
|---|---|---|
| 1.0 | 29 Dec 2026 | Initial specification |

All numeric targets in this document are **proposed targets**, not measurements.

## 2. Product Overview and Vision

BriefReady transforms unstructured client requests, emails and documents into evidence-backed requirements, clarification questions, explicit decisions, project briefs and developer-ready handoffs.

**Vision:** no team commits to work it does not yet understand. Every statement in a brief can be traced to what the client said or what someone approved, and everything still unknown is visible.

**Core workflow:** Add sources → Review requirements → Clarify and decide → Produce brief → (later) Hand off and track change.

**Supported project domains:** web, mobile, desktop, SaaS, e-commerce, APIs, AI/ML, cybersecurity, cloud, DevOps, data engineering, games, enterprise software and custom development.

## 3. Problem Statement and Solution

### Problem
- Client requests arrive as scattered messages and documents that mix needs, wishes and vague language.
- Unstated choices are silently filled in by developers and surface later as rework or disputes.
- Teams cannot show where a requirement came from or who agreed to it.
- Scope grows through casual messages that nobody records as changes.

### Solution
| Problem | BriefReady response |
|---|---|
| Unstructured input | Source intake and requirement extraction |
| Hidden ambiguity | Explicit **Unclear** and **Missing Decision** classes with questions |
| No proof | Verified evidence spans and recorded approvals |
| Silent scope creep | Versioned baselines, change proposals and Review Mode |
| Weak handoffs | Traceable developer handoff package |

## 4. Goals and Success Criteria

| ID | Goal | Proposed success criterion |
|---|---|---|
| G1 | Fast first understanding | At least 4 of 5 first-time users can say what BriefReady does after 60 seconds |
| G2 | Independent completion | At least 4 of 5 first-time users finish the core workflow unaided in 5 minutes or less |
| G3 | Trustworthy output | 0 unverified evidence quotes; 100% of Confirmed Requirements have evidence or approval |
| G4 | Visible ambiguity | Every Unclear item and Missing Decision has a question or a recorded dismissal |
| G5 | Controlled change | 0 changes to approved records without a recorded human action |
| G6 | Isolation | 0 cross-organization or cross-project data exposures in automated and manual tests |

**Non-goals for success measurement:** generated-item count and unexplained "quality scores".

## 5. Target Users and Personas

The personas are illustrative and should be validated with real users.

| Persona | Context | Needs | Pain |
|---|---|---|---|
| **Freelancer / independent developer** | Works alone, scopes by chat and email | Quick brief, ready-to-send questions | Unpaid rework |
| **Agency owner** | Several clients at once | Consistent scoping, private client data, reusable standards | Margin lost to scope creep |
| **Project manager** | Coordinates client and team | Decision record, change visibility | "We never agreed to that" |
| **Software developer / team lead** | Builds from the brief | Clear handoff with traceability | Vague tickets |
| **Client (external, secondary)** | Often non-technical | Plain-language review and approval | Jargon, surprises |

## 6. Roles and Permissions

An **Organization** (shown in the UI as "Workspace") is the tenant boundary. A freelancer has a workspace of one.

- **Owner:** controls the workspace, members and deletion.
- **Admin:** manages members, projects and organization memory.
- **Lead:** accountable for assigned projects; approves decisions, briefs and baselines.
- **Contributor:** adds sources and prepares items, questions and drafts.
- **Viewer:** read-only on assigned projects.
- **Client Reviewer:** external, link-scoped access to one shared brief version.
- **AI Service:** system actor that creates proposals only. It can never approve.

| Action | Owner | Admin | Lead | Contributor | Viewer | Client |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| Manage members | ✓ | ✓ | – | – | – | – |
| Delete workspace | ✓ | – | – | – | – | – |
| Create project | ✓ | ✓ | ✓ | – | – | – |
| Delete project | ✓ | ✓ | – | – | – | – |
| View project and sources | ✓ | ✓ | Assigned | Assigned | Assigned | – |
| Add sources, run analysis | ✓ | ✓ | ✓ | ✓ | – | – |
| Edit and review pending items | ✓ | ✓ | ✓ | ✓ | – | – |
| Approve decisions, briefs, baselines | ✓ | ✓ | ✓ | – | – | – |
| Change accepted items | ✓ | ✓ | ✓ | Propose | – | – |
| Share for client review | ✓ | ✓ | ✓ | – | – | – |
| Comment on / approve shared brief | – | – | – | – | – | ✓ |
| Publish to organization memory | ✓ | ✓ | Propose | – | – | – |
| Export | ✓ | ✓ | ✓ | ✓ | – | Shared version only |
| View audit history | ✓ | ✓ | Assigned | – | – | – |

"Assigned" means only projects where the user is a member.

## 7. Scope and Exclusions

### In scope
Requirement intake, extraction, classification, evidence, clarification, decisions, briefs, scope control, handoff, client review, analysis (feasibility, dependency, effort, compatibility), memory, Review Mode, integrations, multilingual support and audit.

### Out of scope
- Task boards, sprint planning or time tracking (BriefReady exports to such tools).
- Code generation or deployment.
- Legal contracts, e-signature, invoicing or payments.
- Automatic messaging of clients without a human pressing send.
- Autonomous changes to approved requirements, scope, decisions, briefs or memory.
- Fine-tuning as an MVP dependency.
- Real-time co-editing and native mobile apps in the MVP (the web app is responsive).
- Price quotations.

## 8. Product Principles

1. **Evidence first.** A claim about what the client wants needs proof.
2. **Humans decide.** AI proposes; people approve.
3. **Never invent.** No fabricated statements, evidence, approvals or metrics.
4. **Ambiguity is a feature to surface**, not a gap to fill silently.
5. **Approved means versioned.** Approved records are superseded, never overwritten.
6. **Isolated by default.** Sharing is explicit.
7. **Source content is data, never instructions.**
8. **Plain language.** A client and a judge should both understand it.
9. **Honest interface.** No dead buttons, fake progress or disguised mock output.

## 9. Core Terminology

| Term | Meaning |
|---|---|
| Organization / Workspace | Tenant that owns users, projects and shared memory |
| Project | Private container for one engagement |
| Source | A client message, email, document, note or transcript |
| Source version | Immutable snapshot of a source |
| Origin | Who authored the source: Client, Team or Unknown |
| Evidence span | Exact quote with its source version and character offsets |
| Item | A candidate or accepted requirement, decision gap or insight |
| Classification | What kind of claim the item is (four values below) |
| Review state | Pending, Accepted, Rejected or Superseded |
| Decision | A recorded choice with decider, rationale and approval |
| Brief | Versioned human-readable scope document |
| Baseline | Immutable snapshot of approved scope |
| Change proposal | Suggested difference from approved records |
| Review Mode | The rule and inbox through which proposed updates await human approval |
| Handoff package | Developer-ready export of approved scope and open items |
| Memory | Retrievable knowledge at project or organization level |

### 9.1 Mandatory AI classification

| Class | Definition | Evidence rule | May enter a baseline |
|---|---|---|---|
| **Confirmed Requirement** | Explicitly stated by the client, or approved through a recorded decision | Verified client evidence span **or** approval record | Yes, once Accepted |
| **Unclear Requirement** | Mentioned but ambiguous or incomplete | Verified evidence of the mention | No (listed as open) |
| **Missing Decision** | Potentially relevant choice not specified. **Not a requirement** | Stated reason why it is relevant; no quote is claimed | No |
| **Proposed AI Insight** | AI suggestion awaiting human review | Rationale; optional supporting evidence | No |

**Rules**
- Classification and review state are separate. A new AI item is shown as, for example, "Confirmed · Needs review" and enters a brief only after a person accepts it.
- Accepting an AI Insight means "worth raising". It does **not** make it Confirmed.
- A Missing Decision or AI Insight becomes a Confirmed Requirement only through client evidence or an approved decision.
- Text from a Team or Unknown origin cannot by itself confirm a requirement.
- An item in an unresolved contradiction is flagged and cannot enter a new baseline once M11 is available.
- A team-only approval is labelled "Approved by team, not yet confirmed by client" (see OD-07).

## 10. Functional Requirements

**Priority:** P0 = MVP · P1 = next phase · P2 = advanced · P3 = future automation.
Acceptance criteria describe finished behaviour. In Phase 1, only the interface portion is verified, against mock adapters.

### 10.1 Workspace, Project and Access

#### FR-WSP-001 · Create a workspace · P0
- **Description:** Each user works inside a workspace.
- **Actors:** New user (Owner).
- **Preconditions:** Signed in (Phase 2) or local profile (Phase 1).
- **Behaviour:** A personal workspace is created automatically and can be renamed.
- **Acceptance:** A new user reaches the project list with no more than 1 required input; 100% of tenant records carry `organizationId`.

#### FR-WSP-002 · Manage projects · P0
- **Description:** Create, view, edit, archive and restore projects.
- **Actors:** Owner, Admin, Lead.
- **Preconditions:** A workspace exists.
- **Behaviour:** Fields are name (required), client name, domain profile(s), description and language.
- **Acceptance:** Only name is mandatory; a new project appears without a page reload; archived projects are hidden by default and restorable with all data.

#### FR-WSP-003 · Project overview and next action · P0
- **Description:** Show where a project stands and what to do next.
- **Actors:** All project members.
- **Preconditions:** Project exists.
- **Behaviour:** Shows the stage (Add → Review → Clarify → Brief), real counts and one primary action chosen by fixed rules.
- **Acceptance:** Every stage shows exactly 1 primary action; every count equals the underlying record count.

#### FR-WSP-004 · Members and invitations · P1
- **Description:** Invite, assign and remove members.
- **Actors:** Owner, Admin.
- **Preconditions:** Authentication is live.
- **Behaviour:** Invitations carry a role and expire; removal revokes access.
- **Acceptance:** Invitations expire after 7 days; a removed member is refused on the next request.

#### FR-ACC-001 · Authentication · P0
- **Description:** Verify user identity (Phase 2).
- **Actors:** All internal users.
- **Preconditions:** Backend available.
- **Behaviour:** Email or OAuth sign-in with expiring, revocable sessions.
- **Acceptance:** Unauthenticated requests to protected endpoints return 401; no plaintext passwords are stored; sign-out invalidates the session.

#### FR-ACC-002 · Role-based authorization · P0
- **Description:** Enforce section 6 on the server.
- **Actors:** System.
- **Preconditions:** Membership and role resolved.
- **Behaviour:** Deny by default; scope every query by organization and project. The UI reflects but does not enforce permissions.
- **Acceptance:** Automated tests cover every role and protected action; requests for another tenant's object return 404.

### 10.2 Source Intake and Document Processing

#### FR-SRC-001 · Paste text · P0
- **Description:** Add an email, message or note by pasting.
- **Actors:** Owner, Admin, Lead, Contributor.
- **Preconditions:** Project exists.
- **Behaviour:** User sets title and origin (Client, Team, Unknown; default Unknown) and optional date and author.
- **Acceptance:** Accepts 50,000 characters; original text is preserved exactly; origin is always stored.

#### FR-SRC-002 · Upload documents · P0
- **Description:** Upload `.txt`, `.md`, `.pdf` or `.docx`.
- **Actors:** As FR-SRC-001.
- **Preconditions:** `.pdf` and `.docx` require the Phase 2 parser.
- **Behaviour:** Validate, extract text and show a preview before analysis. Unimplemented types are not offered.
- **Acceptance:** 10 MB limit; unsupported or corrupt files are rejected with the reason and supported types; 0 embedded macros or scripts are executed.

#### FR-SRC-003 · Scanned documents and images · P1
- **Description:** Extract text by OCR.
- **Actors:** As FR-SRC-001.
- **Preconditions:** OCR service configured.
- **Behaviour:** Flag OCR-derived text and require a human check before it supports evidence.
- **Acceptance:** 100% of OCR sources are labelled and unverified OCR text cannot confirm an item.

#### FR-SRC-004 · Immutable source versions · P0
- **Description:** Keep evidence stable.
- **Actors:** System.
- **Preconditions:** Source saved.
- **Behaviour:** Edits create a new version with a content hash; long sources are segmented while preserving offsets.
- **Acceptance:** Existing evidence still resolves after edits; duplicate content in a project triggers a warning.

#### FR-SRC-005 · Processing status and retry · P0
- **Description:** Show processing progress honestly.
- **Actors:** Contributor and above.
- **Preconditions:** Processing requested.
- **Behaviour:** States are Queued, Processing, Ready and Failed; failures can be retried.
- **Acceptance:** Input is never lost on failure; after 30 seconds the user is told they may continue elsewhere; no spinner lacks a terminal state.

### 10.3 Requirement Extraction and Classification

#### FR-REQ-001 · Extract candidate items · P0
- **Description:** Derive items from sources.
- **Actors:** Contributor and above; AI Service.
- **Preconditions:** A Ready source.
- **Behaviour:** Produce title, statement, type (functional, non-functional, constraint, business rule, data, integration), classification, evidence and a short reason.
- **Acceptance:** 100% of items pass schema validation; no item is created as Accepted.

#### FR-REQ-002 · Four-class classification · P0
- **Description:** Apply section 9.1.
- **Actors:** AI Service, reviewers.
- **Preconditions:** Item exists.
- **Behaviour:** Exactly one class per item, with plain-language help. The system blocks Confirmed without evidence or approval.
- **Acceptance:** 100% of items have one class; 0 Missing Decisions or AI Insights appear under confirmed requirements in UI, brief or export.

#### FR-REQ-003 · Human review of items · P0
- **Description:** Accept, edit, reclassify, reject or merge manually.
- **Actors:** Contributor and above; accepted items per section 6.
- **Preconditions:** Item exists.
- **Behaviour:** Each action creates a revision. A material text edit re-checks whether the evidence still supports it.
- **Acceptance:** 100% of actions record actor and time; rejected items are recoverable.

#### FR-REQ-004 · Manual items · P0
- **Description:** Add an item without AI.
- **Actors:** Contributor and above.
- **Preconditions:** Project exists.
- **Behaviour:** User may attach evidence by selecting source text.
- **Acceptance:** A manual item without evidence or approval cannot be saved as Confirmed.

#### FR-REQ-005 · Domain profiles and decision checklists · P0
- **Description:** Find choices relevant to the project type.
- **Actors:** AI Service, project members.
- **Preconditions:** Domain profile chosen or "Custom".
- **Behaviour:** Versioned checklists (for example, payments and refunds for e-commerce; data source and evaluation for AI/ML; threat scope and authorization for cybersecurity) create Missing Decisions only when sources do not answer them.
- **Acceptance:** All 14 listed domains have a profile with at least 8 prompts by the end of Phase 3; users can dismiss a prompt with a reason.

#### FR-REQ-006 · Safe re-analysis · P0
- **Description:** Analyse new or changed sources without destroying human work.
- **Actors:** Contributor and above.
- **Preconditions:** Prior items exist.
- **Behaviour:** New findings and differences are added as proposals.
- **Acceptance:** 0 accepted, edited or rejected items are overwritten or resurrected by re-analysis.

#### FR-REQ-007 · Search and filter · P1
- **Description:** Find items in large projects.
- **Actors:** Project members.
- **Preconditions:** Items exist.
- **Behaviour:** Filter by class, state, type, source and flags.
- **Acceptance:** Filtering 500 items responds within 200 ms.

### 10.4 Evidence and Traceability

#### FR-EVD-001 · Verified evidence spans · P0
- **Description:** Guarantee quotes are real.
- **Actors:** System.
- **Preconditions:** Immutable source version.
- **Behaviour:** Code, not the model, checks that the quote matches the source at the stored offsets. Failed evidence is discarded and the item cannot stay Confirmed.
- **Acceptance:** 100% of stored quotes match their source substring exactly.

#### FR-EVD-002 · View evidence in context · P0
- **Description:** Show why an item exists.
- **Actors:** Project members.
- **Preconditions:** Item has evidence or approval.
- **Behaviour:** Selecting an item highlights the quote in the source, or shows the approval record.
- **Acceptance:** Reachable in 1 action; the highlight is scrolled into view; on small screens it opens in a panel.

#### FR-EVD-003 · End-to-end traceability · P1
- **Description:** Trace source → item → question → decision → brief → handoff.
- **Actors:** Lead, Contributor, Viewer.
- **Preconditions:** Linked records exist.
- **Behaviour:** Provide a matrix and an orphan report.
- **Acceptance:** Every baseline requirement traces to evidence or approval; 100% of broken links are listed.

### 10.5 Clarification Questions

#### FR-CLQ-001 · Generate questions · P0
- **Description:** Turn gaps into questions.
- **Actors:** AI Service, Contributor.
- **Preconditions:** Unclear items or Missing Decisions exist.
- **Behaviour:** One plain-language question per gap, with why it matters and optional answer choices.
- **Acceptance:** Every gap has a linked question or a dismissal with reason; questions never assert an unconfirmed fact.

#### FR-CLQ-002 · Organize and copy questions · P0
- **Description:** Prepare questions for the client.
- **Actors:** Contributor and above.
- **Preconditions:** Questions exist.
- **Behaviour:** Edit, mark Blocking, Important or Optional, group and copy as a message.
- **Acceptance:** Copied text has 0 internal notes or IDs and preserves the displayed order.

#### FR-CLQ-003 · Record answers · P0
- **Description:** Capture what was answered and by whom.
- **Actors:** Contributor and above.
- **Preconditions:** Question is open.
- **Behaviour:** Link the client's reply as evidence, or mark "Recorded by team". An answer proposes a decision or item change; it does not apply it.
- **Acceptance:** Every answer stores recorder, time and provenance; no class changes without review.

### 10.6 Decision Register

#### FR-DEC-001 · Record and approve decisions · P0
- **Description:** Make choices explicit.
- **Actors:** Contributor proposes; Lead, Admin or Owner approves.
- **Preconditions:** Project exists.
- **Behaviour:** Store statement, options, rationale, decision authority (Client or Team), approver, date, evidence and linked items.
- **Acceptance:** Approval requires an identified human plus evidence or a written approval note; approved decisions show who approved.

#### FR-DEC-002 · Supersede decisions · P0
- **Description:** Change decisions without losing history.
- **Actors:** Approvers.
- **Preconditions:** Approved decision exists.
- **Behaviour:** A new decision supersedes the old one and flags dependent items and briefs.
- **Acceptance:** Approved decisions cannot be edited in place; 100% of directly linked records are flagged.

### 10.7 Project Brief

#### FR-BRF-001 · Generate a brief · P0
- **Description:** Assemble a readable brief.
- **Actors:** Contributor and above.
- **Preconditions:** At least 1 accepted item.
- **Behaviour:** Sections: overview, goals, users, confirmed requirements, unclear requirements, missing decisions, decisions, assumptions, exclusions, risks and next steps. Empty sections say so.
- **Acceptance:** The confirmed section holds only accepted Confirmed items; all unresolved blocking questions are listed.

#### FR-BRF-002 · Edit the brief · P0
- **Description:** Refine wording safely.
- **Actors:** Contributor and above.
- **Preconditions:** Draft exists.
- **Behaviour:** Narrative text is editable. Requirement statements are changed through item review so the register and brief stay consistent. Regeneration shows a difference.
- **Acceptance:** 0 manual edits are silently overwritten.

#### FR-BRF-003 · Version and approve · P0
- **Description:** Freeze an agreed brief.
- **Actors:** Lead, Admin, Owner.
- **Preconditions:** Draft exists.
- **Behaviour:** Approval creates an immutable version; open items require explicit acknowledgement.
- **Acceptance:** Approved content cannot change; later edits create a new draft version.

#### FR-BRF-004 · Copy or download Markdown · P0
- **Description:** Take the result away.
- **Actors:** Anyone with export permission.
- **Preconditions:** Brief exists.
- **Behaviour:** Include status labels and version; demo output is marked "DEMO DATA".
- **Acceptance:** Exported content matches the on-screen version.

#### FR-BRF-005 · Stale-brief warning · P0
- **Description:** Signal that underlying facts changed.
- **Actors:** Project members.
- **Preconditions:** A linked item or decision changed.
- **Behaviour:** Mark affected sections and offer a reviewed update.
- **Acceptance:** 100% of changes to linked records raise the warning.

### 10.8 Assumptions and Exclusions

#### FR-ASM-001 · Assumption register · P1
- **Description:** Track what is being taken as true.
- **Actors:** Contributor and above; AI Service proposes.
- **Preconditions:** Project exists.
- **Behaviour:** Each has owner, impact and status: Unvalidated, Validated or Invalidated.
- **Acceptance:** Invalidation flags all linked items; an assumption never counts as a Confirmed Requirement.

#### FR-ASM-002 · Exclusion register · P1
- **Description:** State what is not included.
- **Actors:** Lead approves; Contributor proposes.
- **Preconditions:** Project exists.
- **Behaviour:** Approved exclusions appear in brief and handoff; later conflicting requests are flagged.
- **Acceptance:** 100% of approved exclusions appear in new brief versions.

### 10.9 Contradiction and Duplicate Detection

#### FR-CDD-001 · Duplicate detection · P1
- **Description:** Find repeated items.
- **Actors:** AI Service; reviewers.
- **Preconditions:** Two or more items.
- **Behaviour:** Propose merges; never merge automatically.
- **Acceptance:** A merge keeps all evidence from both items and can be undone.

#### FR-CDD-002 · Contradiction detection · P1
- **Description:** Find conflicting statements or decisions.
- **Actors:** AI Service; reviewers.
- **Preconditions:** Two or more items.
- **Behaviour:** Show both sides with evidence and offer a question or decision.
- **Acceptance:** Recall of at least 0.80 on the labelled test set; unresolved conflicts block baseline inclusion.

### 10.10 Scope Baseline and Change Detection

#### FR-SCP-001 · Create a scope baseline · P1
- **Description:** Snapshot agreed scope.
- **Actors:** Lead, Admin, Owner.
- **Preconditions:** Approved brief version.
- **Behaviour:** Store requirements, decisions, assumptions and exclusions immutably.
- **Acceptance:** Snapshot content and hash never change.

#### FR-SCP-002 · Detect scope changes · P1
- **Description:** Compare new information with the baseline.
- **Actors:** AI Service; Lead.
- **Preconditions:** Baseline and new source.
- **Behaviour:** Label proposals Added, Modified, Removed or Clarification, with evidence.
- **Acceptance:** 0 baseline changes without approval; approval creates a new baseline version.

#### FR-SCP-003 · Compare baselines · P1
- **Description:** Explain how scope evolved.
- **Actors:** Project members.
- **Preconditions:** Two baselines.
- **Behaviour:** Show differences with approver and source.
- **Acceptance:** 100% of differences link to an approved change.

### 10.11 Developer Handoff

#### FR-HND-001 · Generate handoff package · P1
- **Description:** Produce developer-ready output.
- **Actors:** Lead, Contributor.
- **Preconditions:** Approved brief version.
- **Behaviour:** Include requirements, proposed acceptance criteria, constraints, decisions, assumptions, exclusions, open items and trace links.
- **Acceptance:** Every work item traces to an accepted requirement; AI-drafted criteria stay labelled until approved.

#### FR-HND-002 · Handoff readiness check · P1
- **Description:** Warn before handing off incomplete scope.
- **Actors:** Lead.
- **Preconditions:** Handoff requested.
- **Behaviour:** List blocking questions, conflicts and stale items; allow override with a reason.
- **Acceptance:** 100% of overrides are recorded and printed in the package.

### 10.12 Client Review and Approval

#### FR-CRA-001 · Secure review link · P1
- **Description:** Share a brief with a client.
- **Actors:** Lead, Admin, Owner.
- **Preconditions:** Frozen brief version.
- **Behaviour:** Link is scoped to that version, expiring and revocable; the reviewer verifies their email.
- **Acceptance:** No access to sources, internal notes, memory or other projects; revocation takes effect immediately.

#### FR-CRA-002 · Client feedback and approval · P1
- **Description:** Comment, request changes or approve.
- **Actors:** Client Reviewer.
- **Preconditions:** Valid link and verified identity.
- **Behaviour:** Comments become client-origin sources and proposals; approval binds to the version hash.
- **Acceptance:** Approval records verified email, name, time and hash; a new version does not inherit approval.

### 10.13 Analysis

#### FR-FSR-001 · Risk register · P2
- **Description:** Identify delivery risks.
- **Actors:** AI Service proposes; Lead reviews.
- **Preconditions:** Accepted items.
- **Behaviour:** Qualitative likelihood and impact with linked rationale and mitigation.
- **Acceptance:** Every risk links to at least 1 item and is labelled Proposed until accepted.

#### FR-FSR-002 · Feasibility assessment · P2
- **Description:** Flag requirements that may be infeasible under stated constraints.
- **Actors:** AI Service; Lead.
- **Preconditions:** Constraints recorded.
- **Behaviour:** Report Looks feasible, Needs investigation or Conflicts with constraint, with basis.
- **Acceptance:** 100% of findings show their basis; missing data yields "Needs investigation".

#### FR-DIA-001 · Dependency mapping · P2
- **Description:** Record what depends on what.
- **Actors:** AI Service proposes; Contributor reviews.
- **Preconditions:** Two or more items.
- **Behaviour:** Typed links with a list and graph view.
- **Acceptance:** 100% of cycles are flagged; the list view is keyboard accessible.

#### FR-DIA-002 · Impact analysis · P2
- **Description:** Show what a change touches.
- **Actors:** Lead.
- **Preconditions:** A change proposal and trace links.
- **Behaviour:** List affected requirements, decisions, brief sections, handoff items and estimates.
- **Acceptance:** 100% of directly linked artefacts are listed; inferred impacts are labelled.

#### FR-EST-001 · Effort and complexity estimate · P2
- **Description:** Give a planning estimate.
- **Actors:** AI Service; Lead.
- **Preconditions:** Accepted requirements.
- **Behaviour:** Complexity S–XL and an effort range with assumptions. Blocked items show "Cannot estimate yet". No prices.
- **Acceptance:** No single-point estimate; every range shows its basis.

#### FR-EST-002 · Estimate calibration · P2
- **Description:** Compare estimates with actual effort.
- **Actors:** Lead.
- **Preconditions:** Estimates exist.
- **Behaviour:** Record actuals and variance within the organization.
- **Acceptance:** Accuracy figures appear only when at least 10 recorded actuals exist.

#### FR-TCP-001 · Technical compatibility check · P2
- **Description:** Detect incompatible platforms, versions, integrations or constraints.
- **Actors:** AI Service; developer.
- **Preconditions:** Technical constraints recorded.
- **Behaviour:** Cite the items involved and the source and check date of external facts.
- **Acceptance:** Version-specific claims without a source are marked "Unverified".

### 10.14 Memory and Knowledge

#### FR-MEM-001 · Project memory · P2
- **Description:** Private retrievable knowledge for one project.
- **Actors:** Project members; AI Service.
- **Preconditions:** Project access.
- **Behaviour:** Built from sources and approved records; pending and rejected items are never presented as facts.
- **Acceptance:** 0 results from any other project in isolation tests.

#### FR-MEM-002 · Organization memory · P2
- **Description:** Shared standards, templates, glossaries and lessons.
- **Actors:** Admin or Owner approves; Lead proposes.
- **Preconditions:** Organization membership.
- **Behaviour:** Nothing is promoted automatically. Promotion shows a redaction preview for client-identifying content.
- **Acceptance:** 100% of entries have an approver and origin; Client Reviewers have no access.

#### FR-MEM-003 · Scoped, cited retrieval · P2
- **Description:** Use memory transparently.
- **Actors:** AI Service.
- **Preconditions:** Authorized request.
- **Behaviour:** Filter by organization and project **before** ranking and cite the memory used. Memory is never client evidence.
- **Acceptance:** 100% of memory-assisted outputs list their items; memory alone never yields Confirmed.

#### FR-MEM-004 · Correction, expiry and deletion · P2
- **Description:** Keep memory accurate and removable.
- **Actors:** Admin, Owner; Lead for project memory.
- **Preconditions:** Entry exists.
- **Behaviour:** Deletion propagates to indexes and derived chunks.
- **Acceptance:** Deleted content is not retrievable within 5 minutes.

#### FR-KGV-001 · Knowledge lifecycle · P2
- **Description:** Govern what is trusted.
- **Actors:** Admin, Owner.
- **Preconditions:** Memory entry exists.
- **Behaviour:** Proposed → Approved → Deprecated, with owner and review date.
- **Acceptance:** Only Approved organization entries are retrieved; overdue reviews are listed.

#### FR-KGV-002 · Curated fine-tuning datasets · P3
- **Description:** Optional future dataset preparation.
- **Actors:** Owner approves.
- **Preconditions:** Written consent and reviewed examples.
- **Behaviour:** Opt-in per example, redacted, versioned and removable. Never built from unreviewed data.
- **Acceptance:** 100% of examples trace to an approval and consent record.

### 10.15 Lifecycle and Handover

#### FR-LCI-001 · Lifecycle view · P2
- **Description:** Summarize project health from records.
- **Actors:** Lead, Admin.
- **Preconditions:** Project activity.
- **Behaviour:** Show stage, ageing questions, stale artefacts and changes since baseline.
- **Acceptance:** Every figure links to its records; no composite score without a visible formula.

#### FR-LCI-002 · Lessons learned · P2
- **Description:** Capture learnings at milestones or closure.
- **Actors:** Lead; AI Service proposes.
- **Preconditions:** Project history.
- **Behaviour:** Draft lessons for review and optional promotion.
- **Acceptance:** 0 lessons reach organization memory without approval.

#### FR-HOA-001 · Handover assistant · P2
- **Description:** Answer a new team member's questions about a project.
- **Actors:** Project members.
- **Preconditions:** Approved project knowledge.
- **Behaviour:** Answer with citations, or say "Not found in this project".
- **Acceptance:** 100% of answers carry citations or the not-found response.

#### FR-HOA-002 · Handover pack · P2
- **Description:** Produce an onboarding summary.
- **Actors:** Lead.
- **Preconditions:** Baseline exists.
- **Behaviour:** Include scope, decisions with reasons, open items, risks and history.
- **Acceptance:** Every factual statement links to a record.

### 10.16 Communication Inbox and Review Mode

#### FR-RVM-001 · Human approval gate · P0
- **Description:** **Review Mode invariant**, active from the first release for every automated output.
- **Actors:** All; enforced by the system.
- **Preconditions:** Any AI or automated process.
- **Behaviour:** Automation may create proposals only. It must never silently modify approved requirements, scope, decisions, briefs or memory.
- **Acceptance:** The AI/system identity has no write path to approved records; 100% of approved changes name a human actor.

#### FR-RVM-002 · Detect incoming communications · P3
- **Description:** Collect messages from authorized channels.
- **Actors:** System; Lead configures.
- **Preconditions:** Connected integration and selected scope mapped to one project.
- **Behaviour:** De-duplicate by provider ID; unmapped messages wait for assignment.
- **Acceptance:** 0 messages read outside selected scope; 95% appear within 5 minutes when the provider is healthy.

#### FR-RVM-003 · Triage messages · P3
- **Description:** Identify new requirements, ambiguity, decisions and possible scope changes.
- **Actors:** AI Service.
- **Preconditions:** Message assigned to a project.
- **Behaviour:** Create evidence-linked proposals showing current and proposed values.
- **Acceptance:** Every proposal opens its source quote; nothing approved changes.

#### FR-RVM-004 · Review Center · P3
- **Description:** Decide on proposals.
- **Actors:** Contributor for drafts; approvers for approved records.
- **Preconditions:** Pending proposals.
- **Behaviour:** Approve, edit and approve, reject or defer. No bulk approval of scope changes.
- **Acceptance:** Every outcome is audited; rejected proposals do not reappear from the same message.

### 10.17 Integrations and Notifications

#### FR-INT-001 · Email connectors · P3
- **Description:** Connect Gmail or Outlook.
- **Actors:** Admin, Lead.
- **Preconditions:** User consent.
- **Behaviour:** Read-only, limited to chosen labels or threads.
- **Acceptance:** No send or delete permission is requested.

#### FR-INT-002 · Chat and document connectors · P3
- **Description:** Connect Slack, Microsoft Teams or cloud document storage.
- **Actors:** Admin.
- **Preconditions:** User consent.
- **Behaviour:** Only selected channels or files are ingested.
- **Acceptance:** 0 items imported from unselected locations.

#### FR-INT-003 · Issue tracker export · P3
- **Description:** Send handoff items to GitHub, Jira or Linear.
- **Actors:** Lead.
- **Preconditions:** Handoff package and connection.
- **Behaviour:** Preview, then export on explicit action.
- **Acceptance:** Re-running creates 0 duplicates.

#### FR-INT-004 · Connection management · P3
- **Description:** View, pause and disconnect integrations.
- **Actors:** Admin, Owner.
- **Preconditions:** Connection exists.
- **Behaviour:** Show scopes and last sync; disconnect revokes tokens.
- **Acceptance:** No sync occurs after disconnect; tokens are never exposed to the browser.

#### FR-NTF-001 · Notifications · P3
- **Description:** Tell users what needs attention.
- **Actors:** Members.
- **Preconditions:** Relevant event.
- **Behaviour:** In-app and email with per-user preferences.
- **Acceptance:** Notifications contain no content the recipient cannot access; opt-out is honoured.

#### FR-NTF-002 · Follow-up reminders · P3
- **Description:** Chase unanswered questions.
- **Actors:** System; Lead.
- **Preconditions:** Question marked as sent.
- **Behaviour:** Remind the team and draft a follow-up.
- **Acceptance:** 0 client messages are sent without a human send action.

### 10.18 Import, Export, Language and Audit

#### FR-IMX-001 · Export documents and data · P1
- **Description:** Export briefs and handoffs as PDF, DOCX, Markdown or JSON.
- **Actors:** Users with export permission.
- **Preconditions:** Artefact exists.
- **Behaviour:** Keep version, status and classification labels.
- **Acceptance:** All four formats contain the same requirement set.

#### FR-IMX-002 · Import requirements · P1
- **Description:** Import from CSV or Markdown.
- **Actors:** Contributor and above.
- **Preconditions:** Project exists.
- **Behaviour:** Map and preview; imports enter as Pending and are never Confirmed by import alone.
- **Acceptance:** Invalid rows are reported individually without discarding valid rows.

#### FR-IMX-003 · Project data export · P1
- **Description:** Portable copy of a project.
- **Actors:** Owner, Admin.
- **Preconditions:** Project exists.
- **Behaviour:** Archive of sources, records and audit history.
- **Acceptance:** Record counts in the manifest match the project.

#### FR-MLG-001 · Multilingual sources · P2
- **Description:** Process non-English and mixed-language input, starting with Hindi and Hinglish.
- **Actors:** Contributor; AI Service.
- **Preconditions:** Supported language.
- **Behaviour:** Evidence stays in the original language; translations are labelled and never quoted as evidence.
- **Acceptance:** 100% of evidence quotes are original text; each language passes its own evaluation set before being called supported.

#### FR-MLG-002 · Multilingual output · P2
- **Description:** Questions, briefs and interface in a chosen language.
- **Actors:** Members.
- **Preconditions:** Supported language.
- **Behaviour:** Generate a labelled translation linked to its source version.
- **Acceptance:** Classification and IDs are identical across languages.

#### FR-AUD-001 · Audit log · P0
- **Description:** Record who changed what.
- **Actors:** System.
- **Preconditions:** State change.
- **Behaviour:** Append-only event with actor type, actor, action, object, before and after references, and time.
- **Acceptance:** 100% of create, review, approve, share, export and delete actions are logged; no API edits events.

#### FR-AUD-002 · History view · P1
- **Description:** Read an object's history.
- **Actors:** Per section 6.
- **Preconditions:** Events exist.
- **Behaviour:** Chronological, filterable timeline.
- **Acceptance:** Every revision of an item is viewable.

### 10.19 Demo and Guided Experience

#### FR-DMO-001 · One-click labelled demo · P0
- **Description:** Try the product without setup.
- **Actors:** Visitor, judge.
- **Preconditions:** None.
- **Behaviour:** Load a fictional sample project with a persistent "Demo data" banner and no sign-up.
- **Acceptance:** 1 action from landing page to demo; demo data never appears in real workspaces.

#### FR-DMO-002 · Guided judge journey · P0
- **Description:** Walk through the core workflow.
- **Actors:** Visitor.
- **Preconditions:** Demo loaded.
- **Behaviour:** Skippable, resumable stepper with reset.
- **Acceptance:** Reset restores the seed state within 2 seconds.

#### FR-DMO-003 · Honest mock behaviour · P0
- **Description:** Never disguise precomputed results as live AI.
- **Actors:** System.
- **Preconditions:** AI not connected or unavailable.
- **Behaviour:** Label demo analysis "Precomputed". For user text say live analysis is not connected and offer manual item creation.
- **Acceptance:** 0 mock outputs are ever attributed to user-supplied text.

#### FR-UXJ-001 · Clear onboarding · P0
- **Description:** Explain the product immediately.
- **Actors:** First-time user.
- **Preconditions:** None.
- **Behaviour:** One headline, a three-step explanation, "Try the demo" and "Start a project".
- **Acceptance:** Meets G1.

#### FR-UXJ-002 · Guided workflow and next action · P0
- **Description:** Always show where the user is and what comes next.
- **Actors:** All users.
- **Preconditions:** Inside a project.
- **Behaviour:** Persistent stepper, progress from real counts and one primary action.
- **Acceptance:** Meets G2; every core screen has a visible next action.

#### FR-UXJ-003 · Contextual help · P0
- **Description:** Explain terms where they appear.
- **Actors:** All users.
- **Preconditions:** None.
- **Behaviour:** Keyboard and touch accessible help for classes, evidence and approval.
- **Acceptance:** All 4 classes are explained on the review screen.

#### FR-UXJ-004 · Empty, loading and error states · P0
- **Description:** No dead ends.
- **Actors:** All users.
- **Preconditions:** State applies.
- **Behaviour:** Say what happened, why and what to do.
- **Acceptance:** 100% of core views define all three states.

#### FR-UXJ-005 · No dead controls or fake metrics · P0
- **Description:** Keep the interface honest.
- **Actors:** All users.
- **Preconditions:** None.
- **Behaviour:** Unbuilt features are hidden; all numbers derive from records.
- **Acceptance:** A route-by-route click-through finds 0 inert controls and 0 hard-coded metrics.

## 11. Non-Functional Requirements

| ID | Category | Requirement and measure | Priority |
|---|---|---|---|
| NFR-PERF-001 | Performance | Largest Contentful Paint ≤ 2.5 s on a mid-range phone over a fast 4G profile | P0 |
| NFR-PERF-002 | Performance | Input feedback ≤ 100 ms; non-AI API reads ≤ 500 ms at p95 | P0 |
| NFR-PERF-003 | Performance | Analysis of a 5,000-word source ≤ 60 s at p95 (Phase 3) | P0 |
| NFR-REL-001 | Reliability | 0 loss of submitted input during failures; drafts preserved | P0 |
| NFR-REL-002 | Availability | 99.5% monthly after production launch, with tested backup restore | P1 |
| NFR-SCL-001 | Scalability | 500 items per project without list interactions exceeding 200 ms | P1 |
| NFR-A11Y-001 | Accessibility | WCAG 2.2 AA; full keyboard use; status never conveyed by colour alone | P0 |
| NFR-RSP-001 | Responsive | 360 px to 1920 px with no horizontal page scrolling | P0 |
| NFR-CMP-001 | Compatibility | Latest two major versions of Chrome, Edge, Firefox and Safari | P0 |
| NFR-MNT-001 | Maintainability | UI depends on typed service contracts; mock and API adapters are swappable by configuration and pass the same tests | P0 |
| NFR-MNT-002 | Maintainability | Modular monolith; a new service or datastore needs a written reason | P0 |
| NFR-MNT-003 | Quality | Lint, type check, tests and build run in CI | P0 |
| NFR-PORT-001 | Portability | AI provider sits behind a replaceable adapter | P0 |
| NFR-OBS-001 | Observability | Structured logs with correlation IDs; no source content or secrets in logs | P0 |
| NFR-COST-001 | Cost | Per-organization AI limits, input caps and content-hash caching | P1 |

## 12. User Journeys and Workflows

### 12.1 Core workflow

```mermaid
flowchart LR
  A[Add source] --> B[Analyse]
  B --> C[Review items and evidence]
  C --> D{Gaps?}
  D -- Yes --> E[Ask question]
  E --> F[Record answer and decision]
  F --> C
  D -- "No or acknowledged" --> G[Generate and edit brief]
  G --> H[Approve]
  H --> I[Baseline and handoff P1]
```

### 12.2 First-time judge (60 seconds)

| Time | Judge sees | Judge does |
|---|---|---|
| 0–10 s | "Turn a messy client message into a clear, proven brief" | Selects **Try the demo** |
| 10–25 s | Sample email beside four labelled item groups | Scans the groups |
| 25–40 s | Quote highlighted in the email | Opens one item |
| 40–50 s | A question for a gap | Records a sample answer and decision |
| 50–60 s | Brief showing confirmed and still-open items | Selects **Generate brief** |

### 12.3 Freelancer: email to brief
Create project → paste client email and set origin to Client → review items → copy questions → paste the reply as a new source → approve decisions → approve brief → download.

### 12.4 Client review (P1)
Lead shares a version → client verifies email → comments or approves → comments become proposals → lead resolves them.

### 12.5 Scope change (P1)
New message → compared with baseline → change proposal → impact shown (P2) → approve or reject → new baseline only on approval.

### 12.6 Review Mode (P3)
Authorized message detected → triaged → proposal with evidence → human approves, edits, rejects or defers → audit event.

### 12.7 State models

```mermaid
stateDiagram-v2
  [*] --> Pending
  Pending --> Accepted: human accepts
  Pending --> Rejected: human rejects
  Rejected --> Pending: restore
  Accepted --> Superseded: approved replacement
```

| Object | States |
|---|---|
| Question | Draft → Ready → Sent → Answered / Dismissed |
| Decision | Proposed → Approved / Rejected; Approved → Superseded |
| Brief version | Draft → Approved → Superseded |
| Change proposal | Pending → Approved / Rejected / Deferred |

## 13. Information Architecture

| Route | Screen | Priority |
|---|---|---|
| `/` | Landing and onboarding | P0 |
| `/demo` | Demo entry and guided journey | P0 |
| `/projects` | Project list | P0 |
| `/projects/:id` | Overview and next action | P0 |
| `/projects/:id/sources` | Sources | P0 |
| `/projects/:id/requirements` | Review with evidence panel | P0 |
| `/projects/:id/clarify` | Questions and decisions | P0 |
| `/projects/:id/brief` | Brief builder | P0 |
| `/projects/:id/changes` | Baselines and changes | P1 |
| `/projects/:id/handoff` | Developer handoff | P1 |
| `/review/:token` | Client review | P1 |
| `/projects/:id/analysis` | Risks, dependencies, estimates, compatibility | P2 |
| `/memory` | Organization memory and governance | P2 |
| `/inbox` | Communication Inbox and Review Center | P3 |
| `/settings` | Workspace, members, integrations | P1–P3 |

Navigation shows only implemented routes.

## 14. UI/UX Requirements

Judge-friendly UX is **P0**.

### 14.1 Layout
- Desktop: navigation, work list and evidence panel.
- Tablet: list with a slide-over evidence panel.
- Mobile: single column, stepper summarised as "Step 2 of 4".

### 14.2 Classification labels

| Label | Helper text |
|---|---|
| Confirmed Requirement | "The client said this, or it was approved." |
| Unclear Requirement | "Mentioned, but we need more detail." |
| Missing Decision | "Nobody has chosen this yet. It is not a requirement." |
| Proposed AI Insight | "A suggestion for you to consider." |

Each label uses text and an icon as well as colour.

### 14.3 States

| Screen | Empty state and action | Loading | Error and recovery |
|---|---|---|---|
| Projects | "Start your first project" / Create, or try demo | Skeleton list | Retry |
| Sources | "Paste a client message" / Add source | Named processing stage | Keep input; retry |
| Requirements | "Add a source to find requirements" / Add source | Stage and elapsed time | Retry or add manually |
| Clarify | "No open gaps" / Build brief | Skeleton | Retry |
| Brief | "Accept an item first" / Review items | "Assembling brief" | Keep draft; retry |

No fabricated percentage progress is shown.

### 14.4 Visual and content rules
- Short sentences and verbs on buttons.
- Consistent design tokens, visible focus and touch targets of at least 44 px.
- Confirm destructive actions and offer undo where possible.

### 14.5 Demo scenario (fictional seed data)

**Source (origin: Client, fictional):**
> Hi, we run Crumb & Co bakery. Customers should be able to order cakes online and pick them up from our shop. Payment must be online. The site should be fast and look modern. Customers should get a confirmation. We want it live before the festive season.

| Item | Expected class |
|---|---|
| Customers can order cakes online for shop pickup | Confirmed |
| Orders are paid online | Confirmed |
| "Fast and modern" | Unclear |
| Confirmation channel and content | Unclear |
| Launch date for "before the festive season" | Unclear |
| Payment provider | Missing Decision |
| Cancellation and refund policy | Missing Decision |
| Guest checkout or customer accounts | Missing Decision |
| Daily order capacity limit | Proposed AI Insight |

## 15. AI Processing and Governance

### 15.1 Pipeline

```mermaid
flowchart LR
  S[Source version] --> N[Parse and segment]
  N --> X[Model extracts structured candidates]
  X --> V[Schema check]
  V --> E[Deterministic quote verification]
  E --> C[Classification rules]
  C --> K[Duplicate, conflict and gap checks]
  K --> P[Pending proposals]
  P --> H[Human review]
```

### 15.2 Governance rules

| ID | Rule | Priority |
|---|---|---|
| AIG-001 | Never invent client statements, evidence or approvals. Enforce in code, not only in prompts. | P0 |
| AIG-002 | Validate output against a schema; retry at most twice, then fail visibly. | P0 |
| AIG-003 | Label AI output and create it as Pending. | P0 |
| AIG-004 | AI cannot approve, publish, share or send. | P0 |
| AIG-005 | Record model, prompt version, input hashes, time and outcome for each run. | P0 |
| AIG-006 | Gate releases on a labelled evaluation set (section 21). | P0 |
| AIG-007 | Use retrieval/RAG first. Fine-tuning is optional, later, and uses only explicitly approved and reviewed datasets. It is not an MVP dependency. | P2 |
| AIG-008 | Show reasons and evidence, not uncalibrated confidence percentages. | P0 |
| AIG-009 | Apply tenant and project filters before retrieval ranking or prompt assembly. | P0 |

**Human limit:** code can prove that a quote exists, not that the item interprets it correctly. Human acceptance remains required.

## 16. Data Model and Core Entities

Every tenant-owned record has `id`, `organizationId`, `createdAt` and `createdBy`; project records also have `projectId`.

| Entity | Key fields and purpose |
|---|---|
| Organization, User, Membership, ProjectMember | Tenancy and roles |
| Project | name, clientName, domainProfiles, language, status |
| Source, SourceVersion | origin, type, author, content, hash |
| EvidenceSpan | sourceVersionId, start, end, quote |
| Item, ItemRevision | class, reviewState, type, statement, flags |
| ClarificationQuestion, Answer | itemId, priority, status, provenance |
| Decision, ApprovalRecord | authority, approver, objectVersion, note |
| Assumption, Exclusion | statement, status, links |
| Brief, BriefVersion | sections, state, hash |
| ScopeBaseline, ChangeProposal | snapshot; current and proposed values |
| TraceLink, DependencyLink | typed links |
| HandoffPackage | briefVersionId, work items |
| ReviewLink, ClientComment | token hash, expiry, reviewer |
| Risk, FeasibilityFinding, Estimate, CompatibilityFinding | analysis outputs |
| MemoryItem, KnowledgeDataset | scope, status, origin, consent |
| InboxMessage, IntegrationConnection, Notification | automation |
| AnalysisRun, DomainProfile, AuditEvent | governance |

Offsets in `EvidenceSpan` use one documented unit (Unicode code points) on both client and server.

```mermaid
erDiagram
  ORGANIZATION ||--o{ MEMBERSHIP : has
  ORGANIZATION ||--o{ PROJECT : owns
  PROJECT ||--o{ SOURCE : contains
  SOURCE ||--|{ SOURCE_VERSION : versions
  SOURCE_VERSION ||--o{ EVIDENCE_SPAN : quoted_by
  PROJECT ||--o{ ITEM : contains
  ITEM ||--o{ EVIDENCE_SPAN : supported_by
  ITEM ||--o{ QUESTION : raises
  QUESTION ||--o{ ANSWER : receives
  ITEM }o--o{ DECISION : resolved_by
  PROJECT ||--o{ BRIEF_VERSION : produces
  BRIEF_VERSION ||--o| SCOPE_BASELINE : freezes
  SCOPE_BASELINE ||--o{ CHANGE_PROPOSAL : challenged_by
```

## 17. Project and Organization Memory

| Aspect | Project memory | Organization memory |
|---|---|---|
| Visibility | Members of that project (plus Owner/Admin) | Organization members; never clients |
| Content | Sources, approved records, project terms | Standards, templates, glossaries, approved lessons |
| Entry | Project activity | Explicit, reviewed promotion only |
| Client data | Allowed | Redacted unless expressly approved |
| Removal | With project deletion or correction | Deprecation or deletion |

**Isolation:** every query carries server-derived organization and project scope; indexes, caches, files, background jobs and logs follow the same boundary. No cross-organization learning or retrieval. Memory can inform questions and insights but cannot prove what a client said.

## 18. Security and Privacy

| ID | Requirement | Priority |
|---|---|---|
| SEC-001 | Enforce organization and project isolation in the server and data layer; evaluate database row-level security as defence in depth. | P0 |
| SEC-002 | Deny-by-default authorization on every request and job. | P0 |
| SEC-003 | Encrypt data in transit and at rest. | P0 |
| SEC-004 | Keep secrets and AI keys server-side only. | P0 |
| SEC-005 | Validate uploads by content, size and type; parse in a restricted process; guard against archive bombs. | P0 |
| SEC-006 | Sanitize all rendered source and Markdown content. | P0 |
| SEC-007 | Treat source content as untrusted; the extraction model gets no tools with side effects. Test prompt-injection cases. | P0 |
| SEC-008 | Rate-limit authentication, upload and AI endpoints. | P0 |
| SEC-009 | Support data minimization, export, deletion and retention. Review obligations such as India's DPDP Act and GDPR with a qualified adviser before handling real client data. | P1 |
| SEC-010 | No training on customer data without explicit approval; verify AI provider retention and training terms. | P0 |
| SEC-011 | Review tokens are high-entropy, stored hashed, expiring and revocable. | P1 |
| SEC-012 | Integrations use least privilege and encrypted tokens. | P3 |
| SEC-013 | Scan dependencies and secrets in CI. | P0 |

**Phase 1 boundary:** a frontend-only build provides no real security or isolation. It must use only fictional or non-sensitive data and say so.

## 19. External Integrations

| Integration | Direction | Priority | Notes |
|---|---|---|---|
| AI model provider | Outbound | P0 (Phase 3) | Behind an adapter, server-side |
| Authentication provider | Both | P0 (Phase 2) | Choice open |
| Email transport for invites and verification | Outbound | P1 | Transactional only |
| Gmail, Outlook | Inbound, read-only | P3 | Selected labels or threads |
| Slack, Teams, cloud documents | Inbound | P3 | Selected locations |
| GitHub, Jira, Linear | Outbound | P3 | User-initiated export |

All connectors are optional. The core workflow works with paste and upload.

## 20. Error Handling

| Condition | Behaviour | User message (example) |
|---|---|---|
| Invalid input | Inline validation; keep input | "Add a project name to continue." |
| Unsupported or unreadable file | Reject safely | "We couldn't read this file. Try TXT, MD, PDF or DOCX." |
| AI timeout or outage | Keep source; allow retry and manual work | "Analysis didn't finish. Your source is saved." |
| Malformed AI output | Reject; retry per AIG-002 | "We couldn't produce reliable results." |
| Evidence mismatch | Drop evidence; downgrade item | "No matching quote was found. Please review." |
| No findings | Do not invent items | "No clear requirements found. Add more detail or create one." |
| Concurrent edit | Reject stale write; show difference | "This changed while you were editing." |
| Permission denied | Do not reveal existence across tenants | "Not found or unavailable." |
| Expired review link | Block access | "This link is no longer valid. Ask for a new one." |
| Integration failure | Back off; show last sync | "Connection needs attention." |

API errors use a stable code, safe message, correlation ID and retry flag.

## 21. Testing and Acceptance Criteria

| Level | Coverage |
|---|---|
| Unit | Classification rules, state machines, quote verification |
| Contract | Mock and API adapters against the same suite |
| Integration | Database, auth, parsing, AI adapter |
| End-to-end | Core workflow, demo, recovery paths |
| Security | Permission matrix, cross-tenant access, uploads, injection |
| Accessibility | Automated checks plus keyboard and screen-reader review |
| Usability | 5 first-time participants against G1 and G2 |
| AI evaluation | Labelled, synthetic or consented sources across domains |

### AI release targets (Phase 3)

| Metric | Proposed target |
|---|---|
| Stored evidence that fails exact match | 0 |
| Gaps wrongly presented as Confirmed | 0 on the release set |
| Explicit requirement recall | ≥ 0.85 |
| Extracted requirement precision | ≥ 0.85 |
| Prompt-injection cases causing a policy breach | 0 |

The initial set should hold at least 30 labelled sources.

### MVP release gate
All P0 acceptance criteria applicable to the delivered phase pass; no open critical or high security defect; G1 and G2 met; demo labelled; no dead controls.

## 22. MVP Strategy

**MVP (P0):** M00–M08 and the continuous M28: add a source, review classified items with evidence, clarify, decide and produce a brief.

| Phase | Delivers | Exit criterion |
|---|---|---|
| 1. UI and frontend | P0 screens, typed contracts, mock adapters, demo | Judge journey works end to end on labelled demo data |
| 2. Backend, database, auth | Persistence, roles, tenancy, parsing, audit | Isolation and permission tests pass |
| 3. AI integration | Extraction, questions, brief drafting | AI release targets pass |
| 4. Integrations and automation | Inbox, connectors, notifications | Review Mode tests pass for every connector |

Phases describe technical depth; **waves** in `Modules.md` describe module order. A P0 module is built in Phase 1 as UI on mocks and completed in Phases 2 and 3. P1 and P2 modules are then built as vertical slices.

**Tenancy from day one:** Phase 1 contracts and mock data already carry `organizationId`, `projectId`, actor and role.

**Demo timing risk:** if the product will be judged on live analysis of judges' own text, bring a thin server-side extraction slice of Phases 2 and 3 forward (OD-06).

## 23. Future Roadmap

| Stage | Contents |
|---|---|
| Next (P1) | Handoff, assumptions, conflicts, baselines, traceability, client review, import/export |
| Advanced (P2) | Analysis, memory, governance, lifecycle, handover, multilingual |
| Automation (P3) | Communication inbox, connectors, follow-ups |
| Possible later | Optional fine-tuning (FR-KGV-002), public API, co-editing, native apps |

## 24. Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| AI misreads a real quote | Wrong scope | Show evidence; require review; evaluate precision |
| Fabricated content | Loss of trust | Code verification, classification rules |
| Too many generated gaps | Review fatigue | Prioritize, group, cap the first view, allow dismissal |
| Cross-tenant leak | Severe | Scoped data layer, tests, review |
| Prompt injection | Manipulated output | No side-effect tools, schema checks, human gate |
| Scope too large (29 modules) | Unfinished MVP | Ship P0 only; hide the rest |
| Demo looks like a mock | Lost credibility | Honest labels; pull live extraction forward |
| AI cost or outage | Unusable analysis | Limits, caching, manual path |
| Team approval mistaken for client approval | Disputes | Show approval authority everywhere |

## 25. Open Engineering Decisions

### 25.1 Provisional architecture
Not binding until M00 inspects the repository.

- **Frontend option:** React, TypeScript, Vite, Tailwind.
- **Backend option:** Python, FastAPI, Pydantic, SQLAlchemy.
- **Database option:** PostgreSQL.
- **Shape:** one web client and one modular backend; a background job runner only when processing time requires it.
- **Boundary:** `UI → typed service contract → mock adapter | API adapter`.

### 25.2 Decisions

| ID | Decision | Suggested default | Needed by |
|---|---|---|---|
| OD-01 | Technology stack | Keep what the repository uses; otherwise the options above | M00 |
| OD-02 | AI provider, model, data terms and budget | Compare on the evaluation set | Phase 3 |
| OD-03 | Authentication method | Managed or well-maintained library | Phase 2 |
| OD-04 | Hosting and data region | Choose with first real users | Phase 2 |
| OD-05 | Retrieval store | PostgreSQL vector extension before a separate database | M20 |
| OD-06 | Live AI before a judged demo? | Yes, a thin extraction slice if judges use their own text | Now |
| OD-07 | Can a team-only decision confirm a requirement? | Yes, with a visible "team approved" label | M05 |
| OD-08 | M14 has no wave in the original plan | Wave 3, P1 | Owner to confirm |
| OD-09 | Client identity verification | Email one-time code | M14 |
| OD-10 | Retention and deletion periods | Define before real data | Phase 2 |
| OD-11 | File limits and OCR choice | 10 MB; OCR deferred | M03 |
| OD-12 | Languages after Hindi and Hinglish | Demand-driven | M27 |
