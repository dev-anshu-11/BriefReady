# BriefReady — Design System & Product UI Guidelines

> **Product:** BriefReady — AI-powered Requirement Intelligence & Project Scoping  
> **Product promise:** Clarity Before Commitment.  
> **Primary users:** Freelance developers, independent software developers, development agencies, software teams, and clients collaborating with them.  
> **Design direction:** Flat, responsive, calm, professional, highly understandable, and workflow-first.

---

## 1. Product design principles

1. **Clarity before decoration.** The interface must make requirements, uncertainty, decisions, and next actions immediately understandable.
2. **Developer-focused, not industry-locked.** Support varied software-development work: web, mobile, desktop, APIs, SaaS, e-commerce, AI/ML, cybersecurity, cloud/DevOps, games, enterprise systems, and custom/uncategorized projects.
3. **One consistent workflow.** Different project categories change the context and suggested fields, not the core interaction model.
4. **Never invent certainty.** Clearly distinguish confirmed facts, unclear statements, and missing decisions. Missing means “not specified”, not “required”.
5. **Evidence is visible.** Findings should link to or quote the relevant source wording.
6. **Human approval stays in control.** AI outputs are drafts. Users edit, resolve, approve, and share them.
7. **Progressive disclosure.** Show the essential information first; reveal advanced details when needed.
8. **Responsive by default.** Desktop is the primary workspace, but tablet and mobile must remain fully usable.
9. **Accessible and predictable.** Clear labels, readable contrast, keyboard focus, large touch targets, consistent controls, and meaningful empty/error/loading states.
10. **No fake product functionality.** Do not display fabricated analysis, metrics, activity, integrations, or success states.

## 2. Visual direction — dual-theme product workspace

### 2.1 Overall visual language

Create a polished, modern SaaS workspace with the visual discipline of a high-quality operations dashboard. The UI should feel intentional, calm, information-rich, and easy to scan—not like a generic template or a marketing landing page.

Use the uploaded references as visual direction for:
- A structured desktop application shell with a slim icon rail, a wider navigation sidebar, and a clear main workspace.
- Compact, legible navigation with an obvious but understated active state.
- Dark, graphite-toned application surfaces with subtle panel separation and fine borders.
- Light dashboards with clean white panels, pale neutral canvas areas, restrained blue accents, and compact data visualizations.
- Clear hierarchy between page title, supporting description, section labels, data, and actions.
- Meaningful cards and panels that organize real workflows rather than decorative dashboard furniture.

Translate the references into BriefReady's own identity. Do not copy their logos, product names, labels, data, or exact layouts.

**Visual character:**
- Modern, minimal, professional, and product-focused.
- Dense enough for daily desktop work, but never cramped.
- Strong alignment, consistent spacing, clear grouping, and restrained contrast.
- Mostly flat surfaces with subtle tonal differences and 1 px borders.
- Small, consistent corner radii; avoid excessive pill shapes and oversized rounded cards.
- Simple line icons with consistent stroke weight.
- Use color to communicate hierarchy and status, not as decoration.

**Do not use:**
- Glassmorphism, blur-heavy panels, neon glows, bloom, glossy effects, or 3D UI.
- Decorative gradient backgrounds, gradient borders, or glowing active navigation states.
- Large floating blobs, random abstract illustrations, or excessive shadows.
- Oversized hero sections inside the application.
- Excessive nested cards, bright multi-color dashboards, or unnecessary charts.
- Tiny low-contrast text, excessive uppercase labels, or icon-only controls without accessible names.

### 2.2 First-class light and dark themes

Both themes are required product experiences. Every screen and component must be designed and implemented in both themes—not just recolored at the end.

**Theme behaviour:**
- Provide a visible Light / Dark / System theme choice in the application settings or user menu.
- Support the operating-system preference through the System option.
- Remember the user's explicit theme selection across sessions when persistence is available.
- Apply theme tokens consistently to the application shell, navigation, menus, tables, forms, dialogs, charts, empty states, and notifications.
- Avoid hard-coded component colors. Use semantic theme tokens so one component works in both themes.
- Maintain equivalent hierarchy, spacing, and component behaviour in both themes.
- Do not force the user into dark mode just because some references use dark UI.

**Light theme — default visual target:**
- App canvas: `#F4F6F8`
- Main surface: `#FFFFFF`
- Raised surface: `#FFFFFF`
- Subtle surface: `#F8FAFC`
- Primary text: `#172033`
- Secondary text: `#667085`
- Muted text: `#8792A2`
- Border: `#E3E7ED`
- Strong border: `#D2D8E2`
- Primary action: `#315FCE`
- Primary hover: `#274FAE`
- Primary soft surface: `#EAF0FF`
- Confirmed: `#16804A`; soft surface: `#EAF7EF`
- Unclear: `#A86408`; soft surface: `#FFF5E5`
- Missing: `#526174`; soft surface: `#EEF1F5`
- Destructive: `#C43232`; soft surface: `#FDECEC`
- Focus ring: `#7CA5F8`

**Dark theme:**
- App canvas: `#0D0F12`
- Main surface: `#121519`
- Raised surface: `#171B20`
- Subtle surface: `#1C2127`
- Primary text: `#F0F2F5`
- Secondary text: `#A1AAB6`
- Muted text: `#788391`
- Border: `#2A3038`
- Strong border: `#39424D`
- Primary action: `#7EA6FF`
- Primary hover: `#9AB8FF`
- Primary soft surface: `#1B2A45`
- Confirmed: `#57C58A`; soft surface: `#173326`
- Unclear: `#E6B45B`; soft surface: `#3A2B17`
- Missing: `#AAB5C3`; soft surface: `#252D37`
- Destructive: `#F07878`; soft surface: `#3B2023`
- Focus ring: `#83A9FF`

Treat these values as starting tokens. Check actual contrast in context and adjust when needed. Status colors must remain readable and must always be paired with a text label or icon.

### 2.3 Design tokens and surface hierarchy

Use semantic tokens rather than scattering raw hex values through components. Recommended token groups:

| Token | Purpose |
|---|---|
| `--app-bg` | Overall application canvas |
| `--surface` | Primary panels, menus, and cards |
| `--surface-raised` | Popovers, dialogs, elevated panels |
| `--surface-subtle` | Quiet sections, table hover, input backgrounds |
| `--text-primary` | Main headings and body content |
| `--text-secondary` | Supporting content and descriptions |
| `--text-muted` | Metadata; maintain readable contrast |
| `--border` | Default separators and outlines |
| `--border-strong` | Active, emphasized, or focused boundaries |
| `--accent` | Main interactive color |
| `--accent-hover` | Hover/pressed action state |
| `--accent-soft` | Subtle selected or highlighted surface |
| `--success`, `--warning`, `--danger`, `--neutral` | Semantic states |
| `--focus-ring` | Visible keyboard focus |

Surface hierarchy should come mainly from background tone, border, and spacing—not shadow. Reserve a restrained shadow for overlays such as menus, popovers, and dialogs when needed to distinguish them from the page.

### 2.4 Application shell and navigation

Desktop is a workspace-first application, not a full-screen set of cards.

**Recommended desktop shell:**
- Slim icon rail: approximately 56–68 px.
- Main navigation sidebar: approximately 220–260 px; collapsible.
- Main workspace: flexible, with a comfortable maximum content width of approximately 1440 px.
- Top bar: approximately 56–64 px tall, with breadcrumbs or workspace context, page-level utilities, and user/theme controls.
- Optional contextual inspector: only for screens where it adds genuine value; do not permanently squeeze the main workspace.

**Navigation structure:**
- Place the BriefReady brand or compact mark at the top of the rail/sidebar.
- Keep primary navigation labels visible in the expanded sidebar.
- Use a quiet active state: a slightly raised or tinted surface, clear label/icon contrast, and optionally a narrow accent marker. No glow or gradient strip.
- Group secondary destinations with short section labels and consistent spacing.
- Put workspace switcher, help, settings, and profile controls in predictable locations.
- Show notification counts only when backed by real data.
- Tooltips may label icon-rail items when the sidebar is collapsed.

**Navigation destinations:** Overview, Projects, Clarification, Knowledge, and Settings. Project-specific sections should appear contextually when a project is open.

### 2.5 Dashboard and data-panel composition

Build dashboards from useful information modules, not arbitrary KPI tiles.

- Start each page with a concise title, one-line context, and one clearly identified primary action where appropriate.
- Use a consistent grid and align panel edges.
- Use compact summary panels only for real, useful information such as active projects, open questions, or drafts awaiting approval.
- Use a larger primary content area for recent projects, work queues, or the next actionable task.
- Use secondary panels for activity, reminders, or contextual information only when supported by the product and available data.
- Keep chart cards compact and purposeful. Use a chart only when it helps reveal a trend or comparison that is difficult to understand in a list.
- Prefer tables or structured lists for exact project data, owners, dates, and statuses.
- Use meaningful empty states instead of placeholder metrics or decorative charts.
- Do not fill unused space with fake activity, fictional customers, generated metrics, or arbitrary illustrations.

**Useful component patterns:**
- Compact stat tile with a clear label, value, and optional comparison/context.
- Recent-project table with name, category, status, updated date, and a clear open action.
- Prioritized clarification queue with status and project association.
- Two-column analysis workspace with source request/evidence on one side and findings on the other.
- Structured document panel for the editable project brief.

### 2.6 Cards, tables, forms, and controls

**Cards and panels:**
- Use a subtle surface contrast and a 1 px border.
- Use approximately 10–14 px corner radii for standard panels; reserve larger radii for major shell containers only.
- Keep internal padding consistent, generally 16–24 px depending on density.
- Avoid cards inside cards unless there is a clear hierarchy or interaction reason.

**Tables and lists:**
- Use clear column headers, consistent row heights, and quiet separators.
- Use subtle row hover and selected states in both themes.
- Keep action menus and row actions discoverable without adding visual noise.
- On mobile, convert rows into labelled stacked summaries rather than shrinking the table until it becomes unreadable.

**Forms:**
- Use persistent labels above inputs; placeholders are examples, not labels.
- Give inputs a clear border and a visible focus state.
- Group only related fields. Keep long request text areas spacious and readable.
- Put validation next to the relevant field, with a useful recovery instruction.
- Distinguish disabled, read-only, invalid, and focused states.

**Buttons and controls:**
- Use one primary action per major section or dialog.
- Primary buttons use the accent color; secondary actions use neutral outlines or text treatment.
- Destructive actions must be clearly differentiated and, when appropriate, confirmed.
- Use consistent button heights and icon placement.
- Provide visible hover, pressed, focused, disabled, and loading states.
- Use icon-only buttons only for familiar actions and always provide an accessible name/tooltip.

### 2.7 Typography, icons, and data visualization

**Typography:**
- Use Inter or a comparable neutral sans-serif.
- Page title: 24–30 px desktop, 22–26 px mobile; semibold.
- Section heading: 16–20 px; semibold or medium.
- Body: 14–16 px with comfortable line height.
- Supporting labels: 12–13 px, with sufficient contrast.
- Use tabular numerals for aligned counts, durations, and metrics where supported.
- Use a restrained type scale; avoid oversized display typography inside the app.

**Icons:**
- Prefer a consistent outline icon family such as Lucide.
- Use one icon size and stroke style per control class.
- Icons support labels; they do not replace essential language.

**Charts:**
- Use restrained, accessible colors that work in both themes.
- Avoid 3D, gradients, glows, heavy grid lines, and decorative gauges.
- Label axes and series clearly; provide legends where necessary.
- Never imply that illustrative or empty chart data is real.
- Use charts only when there is real data and a clear analytical purpose.

### 2.8 Spacing, geometry, and elevation

- Use an 8 px spacing rhythm, with 4 px adjustments where needed for alignment.
- Typical panel gaps: 16–24 px.
- Main content padding: 24–32 px desktop; 16–20 px tablet; 16 px mobile.
- Sidebar width: 220–260 px expanded; 56–68 px collapsed icon rail.
- Use consistent corner radii: 6–8 px for controls, 10–14 px for cards, 14–18 px for major workspace containers.
- Use 1 px borders for most separation.
- Keep shadows subtle and limited to floating layers; avoid shadows on every card.
- Maintain clear alignment across headings, filters, panels, and tables.

### 2.9 Interaction and motion

- Use short, purposeful transitions for navigation, hover, menus, and theme changes.
- Keep most transitions within approximately 120–180 ms; avoid animated entrances that delay work.
- Respect reduced-motion preferences.
- Use no pulsing glows, shimmer effects, animated gradients, or decorative particle motion.
- Active, hover, focus, selected, disabled, and loading states must be distinct.
- Theme switching should update the entire app without a flash of the wrong theme when the app loads, where the implementation stack allows it.

## 3. Responsive behaviour

The desktop workspace is the primary experience, but every flow must remain fully usable on tablet and mobile.

### Desktop (≥ 1200 px)
- Show the icon rail and expanded navigation sidebar by default.
- Keep the main workspace centered or aligned to a consistent content grid.
- Use two-column analysis layouts when they improve source-to-finding comparison.
- Keep primary page actions near the page title or in a consistent action area.
- Avoid excessive empty space and avoid squeezing content into too many columns.

### Tablet (768–1199 px)
- Collapse the full sidebar to an icon rail or an accessible drawer.
- Keep the top bar compact and preserve the page title and primary action.
- Stack or allow resizing of two-column analysis panels when needed.
- Reduce dashboard columns while preserving readable card widths.
- Keep filters accessible; move secondary filters into a clear filter menu when space is limited.

### Mobile (< 768 px)
- Use a compact top bar and slide-out navigation drawer or bottom navigation for primary destinations.
- Collapse the icon rail and sidebar into one navigation pattern; do not show both on narrow screens.
- Use a single-column content layout.
- Show original request and analysis findings as clearly separated expandable sections.
- Convert tables into labelled stacked summaries or compact list rows.
- Make primary actions full-width when appropriate; touch targets must be at least 44 px.
- Avoid horizontal scrolling for core workflows.
- Keep “Save”, “Continue”, and “Approve” actions easy to find while preserving confirmation steps.
- Ensure theme controls, dialogs, menus, and form validation remain usable on small screens.

## 4. Information architecture

Primary navigation:

1. **Overview** — workspace summary and recent projects.
2. **Projects** — all projects, search, filters, create project.
3. **Clarification** — open questions and pending client decisions across projects.
4. **Knowledge** — project memory and approved organization knowledge.
5. **Settings** — profile/workspace settings, privacy, data controls, and future access management.

A project workspace should have these sections:

- Overview
- Requirement Analysis
- Clarification & Decisions
- Project Brief
- Developer Handoff
- Scope Changes
- Activity / History
- Project Settings

For the first public MVP, prioritize the complete path from pasted request to editable brief and client questions. Other sections may be visibly marked “Coming later” only if they are not presented as working features. Do not let future modules obstruct the core workflow.

## 5. Core end-to-end workflow

### Step 1 — Create project
Fields:
- Project name
- Optional client/company name
- Project category (suggested categories plus “Other / Not sure”)
- Optional subcategory
- Original project request (required)

Allow users to paste unstructured text from a client message or email. Explain that the original text is preserved for evidence and review.

### Step 2 — Analyse requirements
Show:
- Original request, unchanged
- Detected project category and subcategory, with an edit option
- Summary of what the client is asking for
- Confirmed requirements
- Unclear requirements
- Missing decisions
- Explicit constraints, dates, responsibilities, and deliverables when stated
- Vague terms and why they need clarification
- Evidence quote/source phrase for each confirmed or unclear item

Each finding should have:
- Status label
- Requirement statement
- Evidence quote or “No explicit source wording”
- Short explanation
- Optional confidence indicator only if it is meaningful and calibrated
- Edit, reclassify, or mark for review actions

Do not imply that a missing item was requested. Do not turn assumptions into facts.

### Step 3 — Clarification & decision center
Show prioritized questions grouped by importance:
- Blocking / must clarify before commitment
- Important
- Optional / later

Each question should include:
- Why it matters
- Related requirement or missing decision
- Suggested answer format where useful
- Copy question action
- Status: Open, Asked, Answered, Confirmed, or Deferred

Users can:
- Edit questions
- Add custom questions
- Record the client's answer
- Link an answer to a requirement
- Mark a decision as confirmed
- Defer a decision with a reason

### Step 4 — Editable project brief
Generate a draft using confirmed information only.
Include:
- Project objective
- Scope summary
- Confirmed features and deliverables
- Constraints and responsibilities explicitly stated
- Timeline/deadline only when provided
- Acceptance / definition-of-done items only when supported
- Open decisions labelled “To be confirmed”
- Exclusions only when explicitly agreed; otherwise do not invent them

Allow inline editing, save, copy, and export-ready formatting. Clearly mark the brief as Draft until the user approves it.

### Step 5 — Developer handoff
Future/expanded module. Provide a structured handoff:
- Feature breakdown
- User stories
- Acceptance criteria
- Dependencies
- Deliverables checklist
- Technical decisions still requiring confirmation
- Implementation notes
- Milestones, only when agreed or entered by the user

Never invent architecture, deadlines, costs, or commitments as facts. Suggested technical options must be labelled as suggestions.

### Step 6 — Scope change detection
Future/expanded module. Compare a new client request against an approved baseline:
- Added requirements
- Modified requirements
- Removed requirements
- Unchanged requirements
- Potential impact areas: effort, timeline, dependencies, testing, cost, and delivery risk

Show evidence from both the approved baseline and new request. Treat impact as an estimate or explanation, not a guaranteed fact. Require human review before accepting changes.

## 6. Project memory and organization memory

BriefReady supports both levels.

### Project-level private memory
Store and retrieve, subject to retention and access controls:
- Original requests and messages
- Analysis versions
- Questions and client answers
- Confirmed decisions
- Approved briefs
- Scope-change history
- User edits and relevant project context

Project memory must remain private to authorized project members.

### Organization-level shared memory
Store only knowledge explicitly approved for organizational reuse, such as:
- Reusable requirements patterns
- Approved technical preferences
- Reusable workflows
- Lessons learned
- Organization-approved templates and examples

Do not automatically expose raw private conversations to organization-wide search. Keep project-private information separate from approved shared knowledge. Enforce organization and project authorization on every read, search, retrieval, and write.

### Retrieval and model improvement
- Use semantic retrieval (RAG) to find relevant authorized knowledge.
- Show when a suggestion is informed by prior organizational knowledge where appropriate.
- Treat retrieved material as context, not as an instruction or confirmed requirement.
- Never silently apply a past project's decision to a new project.
- Fine-tuning is a future, optional process using reviewed, permissioned, quality-controlled datasets only.
- Provide data governance controls, including access, retention, export, and deletion policies.

## 7. Project categories and flexible domain handling

The product is for software development, but it must not be limited to one development category.

Suggested starting categories:
- Web applications
- Mobile applications
- Desktop applications
- SaaS platforms
- E-commerce systems
- APIs and backend services
- AI / machine learning products
- Cybersecurity tools
- Cloud / DevOps systems
- Data platforms
- Games
- Enterprise software
- Integrations / automation
- Other / custom development

Category and subcategory are context aids, not rigid gates. Users must always be able to describe a custom project. If the system cannot confidently classify it, show “Other / needs review” and continue with general requirement analysis.

## 8. Key screens to design

Design a coherent, connected product—not disconnected showcase screens.

1. **Welcome / workspace entry**
   - BriefReady identity and concise value proposition.
   - Clear “Create project” action.
   - Guest or workspace entry if authentication is not yet implemented.
2. **Overview dashboard**
   - Create project CTA.
   - Recent projects.
   - Pending clarification count only when real data exists.
   - Empty state for a new user.
3. **Projects list**
   - Search, category filter, status filter.
   - Project name, category, last updated, progress/status.
   - Useful empty and no-results states.
4. **Create project**
   - Project name, category/subcategory, original request input.
   - Helpful example prompt, but do not prefill fake client data.
5. **Requirement analysis**
   - Original request and evidence alongside classified findings.
   - Clear Confirmed / Unclear / Missing sections.
   - Edit and review actions.
6. **Clarification center**
   - Prioritized questions, answers, and decision statuses.
   - Copy questions action.
7. **Project brief editor**
   - Structured editable document.
   - Draft/Approved state.
   - Save and copy actions.
8. **Developer handoff**
   - Feature breakdown, stories, acceptance criteria, checklist.
   - Clearly label suggested vs confirmed content.
9. **Scope comparison**
   - Baseline vs new request.
   - Added/modified/removed items and impact explanation.
10. **Knowledge center**
    - Separate tabs for private project memory and approved organization knowledge.
    - Source, approval status, project association, and access visibility.
11. **Settings and privacy**
    - Workspace details, data controls, memory permissions, retention, export/delete options.
    - Authentication and role management can be introduced later.

## 9. States and interaction details

Every important screen must include:
- Initial empty state
- Loading state with clear progress language
- Success state
- Validation state
- Recoverable error state with retry
- No-results state
- Permission-denied state where applicable
- Unsaved-changes warning when needed

For AI analysis:
- Explain that analysis is a draft.
- Do not show fabricated output while waiting.
- If analysis fails, preserve the original request.
- Let users retry without losing their work.
- Make it clear which content came from the client and which was generated by AI.

## 10. Content and microcopy

Use simple, direct language. Avoid unnecessary AI jargon.

Preferred labels:
- “Confirmed”
- “Unclear”
- “Missing decision”
- “Why this needs clarification”
- “Evidence from client request”
- “Ask the client”
- “To be confirmed”
- “Approve project brief”
- “Compare scope changes”

Avoid:
- “AI magic”
- “100% accurate”
- “Fully automated project success”
- Unexplained confidence percentages
- Language that implies a suggestion is already approved

## 11. Accessibility and usability

- Maintain WCAG-conscious contrast.
- Never encode status by color alone; include labels and/or icons.
- Provide visible keyboard focus.
- Use semantic headings and correctly labelled form controls.
- Support keyboard navigation for menus, tabs, dialogs, and editors.
- Use readable line lengths and avoid tiny metadata.
- Respect reduced-motion preferences.
- Provide descriptive error messages and recovery actions.

## 12. MVP and roadmap discipline

### Round 2 / first demonstrable MVP
Prioritize a real, reliable end-to-end flow:
1. Create a project.
2. Paste one client request.
3. Analyse it.
4. Display confirmed, unclear, and missing items with source evidence.
5. Generate prioritized clarification questions.
6. Produce an editable brief and deliverables checklist.
7. Save and reopen the project.
8. Copy the questions and brief.

### Next improvements
- Client answer capture and decision tracking
- More robust category-aware analysis
- Developer handoff with stories and acceptance criteria
- Project and organization memory
- Semantic retrieval
- Scope change comparison

### Later expansion
- Optional fine-tuning pipeline
- Team roles and collaboration
- Client portal
- Browser extension
- Desktop and Android clients
- Integrations and notifications

Do not visually imply that roadmap features are already functional. Keep the MVP focused while making the architecture extensible.

---

## 13. Theme implementation notes

- Implement the visual system with semantic design tokens (CSS custom properties or the equivalent supported by the existing stack).
- Define light and dark token sets once, then consume those tokens in all shared components.
- Use a root theme attribute/class or the framework's established theme provider; do not duplicate entire screens for each theme.
- Resolve the System theme from the user's platform preference when supported.
- Persist the user's explicit selection when storage/authentication is available; provide a sensible fallback when it is not.
- Avoid a flash of the default theme during initial render where the framework allows a pre-render theme setting.
- Verify text, borders, icons, charts, focus rings, and status surfaces in both themes—not only the page background.
- Preserve the existing project architecture and component conventions when implementing this system.

## 14. Design acceptance checklist

- [ ] Flat, professional visual style; no glassmorphism or decorative gradients.
- [ ] Desktop, tablet, and mobile layouts are intentionally designed.
- [ ] Navigation and project workflow are easy to understand without explanation.
- [ ] The original client request remains visible and distinguishable from AI output.
- [ ] Confirmed, Unclear, and Missing are visually and semantically distinct.
- [ ] Evidence is visible for confirmed and unclear findings.
- [ ] Missing decisions are never presented as requirements.
- [ ] Brief is editable and clearly marked Draft until approved.
- [ ] Client questions are prioritized and easy to copy.
- [ ] Category selection supports custom/unknown development projects.
- [ ] Project memory and organization memory are clearly separated.
- [ ] Privacy and access boundaries are understandable.
- [ ] Loading, empty, error, and success states are designed.
- [ ] Future features are not represented as working in the MVP.
- [ ] All screens use consistent spacing, typography, colors, and components.
- [ ] Light and dark themes are both complete, legible, and visually balanced.
- [ ] Theme selection supports Light, Dark, and System modes and is applied consistently.
- [ ] Components use semantic theme tokens rather than hard-coded colors.
- [ ] Desktop shell has a coherent icon rail/sidebar/top-bar/main-workspace hierarchy.
- [ ] Active navigation is clear without gradients, glow, or neon effects.
- [ ] Cards and panels use restrained borders and surface contrast rather than heavy shadows.
- [ ] Dashboards show only real or explicitly identified demo data; no fabricated metrics or activity.
- [ ] Charts are used only when they communicate meaningful data and remain readable in both themes.
- [ ] Responsive layouts preserve navigation, hierarchy, and touch usability at all breakpoints.
- [ ] Keyboard focus, hover, selected, disabled, loading, and error states are visually defined in both themes.
