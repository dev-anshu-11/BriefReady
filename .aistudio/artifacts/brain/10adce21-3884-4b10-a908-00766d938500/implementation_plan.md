# Remove Companion Preview Pages & YouTube-Style Black Dark Theme

This update streamlines **BriefReady** by removing the embedded phone and browser-extension preview pages (since those will be built as standalone apps later) and shifting dark mode from blue-tinted slate to a crisp, YouTube-style neutral black palette with cobalt blue interactive accents.

## User Review & Critical Decisions

> [!IMPORTANT]
> Confirmed preferences from your answers are locked in below. One small technical safeguard is noted for the Communication Inbox so the app continues compiling cleanly.

- **Confirmed — Dark Theme Palette**: Pure YouTube neutral black (`#0F0F0F` canvas and sidebar, `#212121` cards, `#282828` hover/subtle fills, `#303030` hairlines, `#F1F1F1` primary text, `#AAAAAA` secondary text) with zero blue haze in backgrounds.
- **Confirmed — Dark Theme Accent**: Retain crisp cobalt blue accents on primary buttons, active tabs, selected states, and focus rings.
- **Confirmed — Communication Inbox**: Leave the Communication Inbox layout, channel cards, buttons, and visual styling completely untouched as-is.
- **Note on Removed Route Links**: Because the standalone extension preview route is being removed, the two existing click targets inside the Communication Inbox that previously opened that removed preview page cannot point to a non-existent route without causing a build error. We will leave every visual element, card, and label untouched and safely make the behind-the-scenes handler stay on the Inbox page without navigating away.

---

## 1. Overview & Core Concept

- **What It Does**: Removes the embedded Chrome Extension popup simulator and Mobile Companion phone simulator from the web workspace, removes their sidebar/rail/menu entries, and updates the dark theme across all views to pure neutral black and charcoal surfaces paired with cobalt blue accents.
- **Who It Is For**: Product architects and engineering leads using BriefReady as a focused desktop requirement-intelligence web workspace, while preparing to ship native mobile and browser-extension clients separately.
- **Key Value**: Eliminates distracting mockup pages from the main workspace, shrinks navigation clutter, and delivers a sharp, glare-free YouTube-style dark experience.

---

## 2. User Experience & Visual Design

### Key User Flows
1. **Focused Navigation**: Opening the sidebar, collapsed icon rail, or mobile navigation drawer displays only the core web workspace sections (`Workspace`, `Project Intel`, `Communication`, and `System`). The `Companions` group and its two simulator icons disappear cleanly, and any saved browser session that was previously viewing a removed page gracefully falls back to `Overview`.
2. **YouTube-Style Dark Mode**: Toggling dark mode flips the entire canvas, sidebar, header, cards, tables, modals, command palette, and notifications drawer to pure neutral black/charcoal with zero bluish background wash.
3. **Unchanged Communication Inbox**: Navigating to the Communication Inbox looks and behaves identically to before.

### Visual Identity & Theme (Dark Mode Revision)
- **Aesthetic Direction**: High-contrast, neutral matte-black studio surface inspired by YouTube Dark — calm, clean, and sharp for long scoping sessions.
- **Color Palette & Mood**:

| Role | Token | New Dark Value | Purpose |
| :--- | :--- | :--- | :--- |
| App Canvas | `--br-background` | `#0F0F0F` | Pure neutral black main background |
| Sidebar Rail | `--br-surface-sidebar` | `#0F0F0F` | Seamless unified dark frame |
| Card & Panel | `--br-surface` | `#212121` | Crisp YouTube-style elevated cards |
| Subtle Surface | `--br-surface-subtle` | `#282828` | Hover rows, filter wells, inputs |
| Elevated Modal | `--br-surface-elevated` | `#2C2C2C` | Popovers, command palette, drawers |
| Hairline Border | `--br-outline` | `#303030` | Subtle neutral dividers (no blue cast) |
| Primary Text | `--br-on-surface` | `#F1F1F1` | High-legibility neutral off-white |
| Secondary Text | `--br-on-surface-secondary` | `#AAAAAA` | Muted labels and descriptions |
| Accent (Buttons/Tabs) | `--br-primary` | `#5B8DEF` | Cobalt blue interactive focal accent |

- **Backdrop & Atmosphere Cleanup**: Dark-mode variants of the dotted drafting canvas, hero banner gradient, AI command frame glow, sidebar workspace card, and illustration backdrop frames will replace their blue radial tints with subtle neutral-white/charcoal shading so nothing washes out the `#0F0F0F` / `#212121` contrast.
- **Light Mode**: Completely preserved as-is.
- **Typography & Motion**: Keeps the existing `Plus Jakarta Sans` + `DM Sans` + `JetBrains Mono` hierarchy, tabular numerals, and compositor-only `framer-motion` transitions.

---

## 3. Key Product Decisions & Trade-Offs

- **Remove Companion Pages Completely (Not Hide Them)**
  - *Chosen Approach*: Delete the preview routes, simulator view components, and navigation entries cleanly, and update fallback routing so stale saved state defaults to `Overview`.
  - *Why*: Matches your plan to build the mobile app and Chrome extension as separate products, keeping the web codebase lean and navigation purposeful.
  - *Alternative Considered*: Leaving routes hidden behind unused buttons — rejected because it creates dead code and broken navigation targets.

- **Preserve Communication Inbox Appearance While Avoiding Broken Links**
  - *Chosen Approach*: Do not alter the Inbox design, layout, or controls; keep its `Browser Ext` channel card and empty-state button visually intact while ensuring clicking them does not attempt to load a deleted route.
  - *Why*: Respects your request to leave the page as-is while guaranteeing clean TypeScript compilation and zero runtime crashes.

- **Keep Cobalt Accents Against Pure Neutral Black**
  - *Chosen Approach*: Only neutralize canvas, surface, border, and atmospheric shadow tokens to pure gray/black (`R=G=B`), keeping `--br-primary` cobalt blue and semantic status tokens (`confirmed`, `unclear`, `destructive`) crisp and high-contrast.
  - *Why*: Delivers YouTube's unmistakable matte-black backdrop while keeping primary actions and active tabs unmistakably scannable.

---

## 4. Technical Architecture & Data Strategy

```
┌──────────────────────────────────────────────────────────┐
│                 BriefReady Web Workspace                 │
│   Theme Layer: Light (unchanged) | Dark (#0F0F0F/#212121)│
└───────────────────────────┬──────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
┌───────────────┐  ┌─────────────────┐  ┌───────────────┐
│  App Shell &  │  │  Active Views   │  │ App State &   │
│  Navigation   │  │  (Core Web App) │  │ Persistence   │
│               │  │                 │  │               │
│ • Slim Rail   │  │ • Overview      │  │ • Safe route  │
│ • Sidebar     │  │ • Projects      │  │   fallback to │
│   (Companions │  │ • Dependencies  │  │   Overview    │
│    removed)   │  │ • Traceability  │  │ • Browser Ext │
│ • Top Header  │  │ • Inbox (as-is) │  │   retained as │
│ • ⌘K Palette  │  │ • Clarifications│  │   data/audit  │
│ • MobileMenu  │  │ • Client Portal │  │   channel     │
└───────────────┘  │ • Transactions  │  └───────────────┘
                   │ • Reports       │
                   │ • Settings      │
                   └─────────────────┘
```

- **State & Persistence Mapping**:
  - Saved view state in local storage is validated on load so any visitor previously parked on `extension` or `mobile` smoothly lands on `Overview`.
  - Historical `Browser Ext` channel status and audit log records remain valid data categories so existing seed data and saved user records stay intact without errors.
- **Metadata & Descriptions**: Update app descriptions that previously advertised built-in Chrome extension and mobile companion simulator pages so branding accurately reflects the focused web workspace.
- **Verification**: Confirm clean TypeScript compilation, zero broken imports or unused symbols, successful production build, and visual cohesion of both Light and YouTube-neutral Dark modes across core screens.
