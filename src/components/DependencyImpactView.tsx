import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { INTELLIGENCE_ILLUSTRATION } from '../data/seedData';
import { IllustrativeBanner } from './StudioArt';
import { WorkspaceShell } from './WorkspaceShell';

type DepNodeKey = 'auth' | 'schema' | 'dispatch' | 'erp' | 'routing' | 'billing' | 'sla';

interface DepNodeDetail {
  title: string;
  badge: string;
  badgeClass: string;
  summary: string;
  items: Array<{ name: string; kind: string; highlight?: boolean }>;
  hours: string;
}

const DEP_DATA: Record<DepNodeKey, DepNodeDetail> = {
  auth: {
    title: 'OIDC / SSO Auth (REQ-04)',
    badge: 'Core Dependency',
    badgeClass: 'bg-primary-container text-on-primary-container',
    summary: 'Required before Dispatch Engine and Role-Based Access Control can be tested in staging.',
    items: [
      { name: 'Dispatch Engine (REQ-01)', kind: 'Direct' },
      { name: 'Legacy ERP Sync', kind: 'Direct' },
      { name: 'Audit Log Attribution', kind: 'Indirect' },
    ],
    hours: '+12–16 hrs',
  },
  schema: {
    title: 'Fleet DB Schema (Postgres)',
    badge: 'Data Layer',
    badgeClass: 'bg-surface-subtle text-on-surface-secondary',
    summary: 'Core relational schema storing vehicles, drivers, routes, and dispatch events.',
    items: [
      { name: 'Legacy ERP Sync', kind: 'Direct' },
      { name: 'Invoice Export (REQ-11)', kind: 'Direct' },
    ],
    hours: '+14–20 hrs',
  },
  dispatch: {
    title: 'Dispatch Engine (REQ-01)',
    badge: 'Primary Module',
    badgeClass: 'bg-primary-container text-on-primary-container',
    summary: 'Central scheduling and route assignment engine.',
    items: [
      { name: 'Mapbox Routing', kind: 'Direct' },
      { name: 'SLA Alerting', kind: 'Indirect' },
    ],
    hours: '+22–30 hrs',
  },
  erp: {
    title: 'Legacy ERP Sync (3rd-Party)',
    badge: 'High Blast Radius',
    badgeClass: 'bg-unclear-container text-on-unclear-container',
    summary:
      'Changes or delays to the ERP webhook contract directly impact Dispatch Engine job states, Invoice Export, and SLA Alerting.',
    items: [
      { name: 'Invoice Export (REQ-11)', kind: 'Direct', highlight: true },
      { name: 'SLA Alerting (Twilio)', kind: 'Indirect' },
      { name: 'Brief Section 5.2', kind: 'Docs' },
    ],
    hours: '+18–26 hrs',
  },
  routing: {
    title: 'Mapbox Routing (External API)',
    badge: 'External API',
    badgeClass: 'bg-confirmed-container text-on-confirmed-container',
    summary: 'Provides ETA calculation and turn-by-turn distance matrices.',
    items: [{ name: 'Dispatch Board ETA', kind: 'Direct' }],
    hours: '+6–10 hrs',
  },
  billing: {
    title: 'Invoice Export (REQ-11)',
    badge: 'Leaf Feature',
    badgeClass: 'bg-confirmed-container text-on-confirmed-container',
    summary: 'Generates end-of-day billing CSVs from completed dispatch records.',
    items: [{ name: 'Accounting Export', kind: 'Direct' }],
    hours: '+4–8 hrs',
  },
  sla: {
    title: 'SLA Alerting (Twilio SMS)',
    badge: 'Notification',
    badgeClass: 'bg-surface-subtle text-on-surface-secondary',
    summary: 'Dispatches SMS alerts when driver ETA slips past SLA threshold.',
    items: [{ name: 'Supervisor Dashboard', kind: 'Direct' }],
    hours: '+5–9 hrs',
  },
};

export function DependencyImpactView() {
  const { activeProject } = useApp();
  const [selectedKey, setSelectedKey] = useState<DepNodeKey>('erp');
  const detail = DEP_DATA[selectedKey];

  const rectFill = (key: DepNodeKey) => {
    if (key === 'erp') return 'rgb(var(--br-unclear-container))';
    return 'rgb(var(--br-surface))';
  };

  const rectStroke = (key: DepNodeKey) => {
    if (selectedKey === key) return key === 'erp' ? 'rgb(var(--br-unclear))' : 'rgb(var(--br-primary))';
    if (key === 'auth') return 'rgb(var(--br-primary))';
    if (key === 'erp') return 'rgb(var(--br-unclear))';
    return 'rgb(var(--br-outline-strong))';
  };

  const rectStrokeWidth = (key: DepNodeKey) => (selectedKey === key ? 2.5 : 1.5);

  return (
    <WorkspaceShell
      headerTitle={activeProject.name}
      headerBadge="14 Nodes · 19 Dependency Links"
    >
      <IllustrativeBanner
        compact
        kicker="Blast Radius & System Mapping"
        title="Dependency & Impact Intelligence"
        description="Select any requirement, API, or database module to simulate downstream impact before approving a scope change or schedule adjustment."
        imageSrc={INTELLIGENCE_ILLUSTRATION}
        imageAlt="Architectural diagram illustrating connected software dependencies and requirement flows"
        metaItems={[activeProject.name, '14 connected nodes', '19 dependency links']}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Interactive Dependency Graph */}
        <section className="lg:col-span-8 rounded-md border border-outline bg-surface p-4 flex flex-col gap-3 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold text-on-surface">
              System &amp; Feature Dependency Graph
            </h2>
            <span className="text-[12px] font-medium text-on-surface-secondary">
              Click a node to inspect blast radius
            </span>
          </div>

          <div className="rounded border border-outline bg-background p-4 overflow-x-auto">
            <svg
              viewBox="0 0 720 340"
              className="w-full min-w-[600px] h-auto"
              role="img"
              aria-label="Interactive dependency graph"
            >
              {/* Connector lines */}
              <line x1="150" y1="80" x2="310" y2="80" stroke="rgb(var(--br-outline-strong))" strokeWidth="2" />
              <line x1="150" y1="80" x2="310" y2="170" stroke="rgb(var(--br-outline-strong))" strokeWidth="2" />
              <line x1="150" y1="250" x2="310" y2="170" stroke="rgb(var(--br-outline-strong))" strokeWidth="2" />
              <line
                x1="450"
                y1="80"
                x2="570"
                y2="80"
                stroke="rgb(var(--br-primary))"
                strokeWidth="2"
                strokeDasharray="6 6"
                className="br-connector-flow"
              />
              <line
                x1="450"
                y1="170"
                x2="570"
                y2="170"
                stroke="rgb(var(--br-unclear))"
                strokeWidth="2"
                strokeDasharray="6 6"
                className="br-connector-flow"
              />
              <line x1="450" y1="170" x2="570" y2="260" stroke="rgb(var(--br-outline-strong))" strokeWidth="2" />

              {/* Column 1: Core Foundations */}
              <g
                className="cursor-pointer focus:outline-none"
                role="button"
                tabIndex={0}
                onClick={() => setSelectedKey('auth')}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedKey('auth')}
              >
                <rect
                  x="20"
                  y="52"
                  width="130"
                  height="56"
                  rx="6"
                  fill={rectFill('auth')}
                  stroke={rectStroke('auth')}
                  strokeWidth={rectStrokeWidth('auth')}
                />
                <text x="32" y="74" fontSize="11" fontWeight="600" fill="rgb(var(--br-on-surface))">
                  OIDC / SSO Auth
                </text>
                <text x="32" y="92" fontSize="10" fill="rgb(var(--br-on-surface-secondary))">
                  REQ-04 · Core
                </text>
              </g>

              <g
                className="cursor-pointer focus:outline-none"
                role="button"
                tabIndex={0}
                onClick={() => setSelectedKey('schema')}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedKey('schema')}
              >
                <rect
                  x="20"
                  y="222"
                  width="130"
                  height="56"
                  rx="6"
                  fill={rectFill('schema')}
                  stroke={rectStroke('schema')}
                  strokeWidth={rectStrokeWidth('schema')}
                />
                <text x="32" y="244" fontSize="11" fontWeight="600" fill="rgb(var(--br-on-surface))">
                  Fleet DB Schema
                </text>
                <text x="32" y="262" fontSize="10" fill="rgb(var(--br-on-surface-secondary))">
                  Postgres · 6 tables
                </text>
              </g>

              {/* Column 2: Domain Services */}
              <g
                className="cursor-pointer focus:outline-none"
                role="button"
                tabIndex={0}
                onClick={() => setSelectedKey('dispatch')}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedKey('dispatch')}
              >
                <rect
                  x="310"
                  y="52"
                  width="140"
                  height="56"
                  rx="6"
                  fill={rectFill('dispatch')}
                  stroke={rectStroke('dispatch')}
                  strokeWidth={rectStrokeWidth('dispatch')}
                />
                <text x="322" y="74" fontSize="11" fontWeight="600" fill="rgb(var(--br-on-surface))">
                  Dispatch Engine
                </text>
                <text x="322" y="92" fontSize="10" fill="rgb(var(--br-on-surface-secondary))">
                  REQ-01, REQ-06
                </text>
              </g>

              <g
                className="cursor-pointer focus:outline-none"
                role="button"
                tabIndex={0}
                onClick={() => setSelectedKey('erp')}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedKey('erp')}
              >
                <rect
                  x="310"
                  y="142"
                  width="140"
                  height="56"
                  rx="6"
                  fill={rectFill('erp')}
                  stroke={rectStroke('erp')}
                  strokeWidth={rectStrokeWidth('erp')}
                />
                <text x="322" y="164" fontSize="11" fontWeight="600" fill="rgb(var(--br-on-unclear-container))">
                  Legacy ERP Sync
                </text>
                <text x="322" y="182" fontSize="10" fill="rgb(var(--br-on-unclear-container))">
                  3rd-Party · Blocked
                </text>
              </g>

              {/* Column 3: Downstream Features */}
              <g
                className="cursor-pointer focus:outline-none"
                role="button"
                tabIndex={0}
                onClick={() => setSelectedKey('routing')}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedKey('routing')}
              >
                <rect
                  x="570"
                  y="52"
                  width="130"
                  height="56"
                  rx="6"
                  fill={rectFill('routing')}
                  stroke={rectStroke('routing')}
                  strokeWidth={rectStrokeWidth('routing')}
                />
                <text x="582" y="74" fontSize="11" fontWeight="600" fill="rgb(var(--br-on-surface))">
                  Mapbox Routing
                </text>
                <text x="582" y="92" fontSize="10" fill="rgb(var(--br-on-surface-secondary))">
                  External API
                </text>
              </g>

              <g
                className="cursor-pointer focus:outline-none"
                role="button"
                tabIndex={0}
                onClick={() => setSelectedKey('billing')}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedKey('billing')}
              >
                <rect
                  x="570"
                  y="142"
                  width="130"
                  height="56"
                  rx="6"
                  fill={rectFill('billing')}
                  stroke={rectStroke('billing')}
                  strokeWidth={rectStrokeWidth('billing')}
                />
                <text x="582" y="164" fontSize="11" fontWeight="600" fill="rgb(var(--br-on-surface))">
                  Invoice Export
                </text>
                <text x="582" y="182" fontSize="10" fill="rgb(var(--br-on-surface-secondary))">
                  REQ-11 · CSV/PDF
                </text>
              </g>

              <g
                className="cursor-pointer focus:outline-none"
                role="button"
                tabIndex={0}
                onClick={() => setSelectedKey('sla')}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedKey('sla')}
              >
                <rect
                  x="570"
                  y="232"
                  width="130"
                  height="56"
                  rx="6"
                  fill={rectFill('sla')}
                  stroke={rectStroke('sla')}
                  strokeWidth={rectStrokeWidth('sla')}
                />
                <text x="582" y="254" fontSize="11" fontWeight="600" fill="rgb(var(--br-on-surface))">
                  SLA Alerting
                </text>
                <text x="582" y="272" fontSize="10" fill="rgb(var(--br-on-surface-secondary))">
                  Twilio SMS
                </text>
              </g>
            </svg>
          </div>
        </section>

        {/* Impact Inspector Panel */}
        <section className="lg:col-span-4 rounded-md border border-outline bg-surface p-4 flex flex-col gap-3 shadow-card">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedKey}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-3 flex-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium uppercase tracking-wider text-on-surface-secondary">
                  Impact Inspector
                </span>
                <span className={`rounded px-2 py-0.5 text-[12px] font-medium whitespace-nowrap ${detail.badgeClass}`}>
                  {detail.badge}
                </span>
              </div>

              <h2 className="text-[16px] font-semibold text-on-surface">{detail.title}</h2>
              <p className="text-[13px] text-on-surface-secondary leading-relaxed">{detail.summary}</p>

              <div className="pt-2 border-t border-outline flex flex-col gap-2">
                <div className="text-[12px] font-medium text-on-surface">Downstream Affected Artifacts</div>
                <ul className="flex flex-col gap-1.5 text-[13px] text-on-surface-secondary">
                  {detail.items.map((item) => (
                    <li
                      key={item.name}
                      className="flex items-center justify-between rounded bg-surface-subtle px-2.5 py-1.5 gap-2"
                    >
                      <span className="truncate">{item.name}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-medium shrink-0 ${
                          item.highlight
                            ? 'bg-unclear-container text-on-unclear-container'
                            : 'text-on-surface-secondary'
                        }`}
                      >
                        {item.kind}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-auto pt-3 border-t border-outline flex items-center justify-between">
                <span className="text-[13px] text-on-surface-secondary">Estimated Rework</span>
                <span className="font-mono text-[12px] font-medium text-on-surface tabular-nums">
                  {detail.hours}
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </section>
      </div>
    </WorkspaceShell>
  );
}
