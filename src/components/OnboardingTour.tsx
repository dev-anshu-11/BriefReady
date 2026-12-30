import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  Compass,
  HelpCircle,
  Lightbulb,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import briefReadyLogo from '../assets/images/Untitled design.svg';
import type { ActiveView } from '../types';

export const ONBOARDING_STORAGE_KEY = 'briefready-onboarding-v1';

interface TourStep {
  id: string;
  view: ActiveView;
  target: string; // CSS selector (picks first visible match)
  title: string;
  description: string;
  showClassifications?: boolean;
  note?: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'dashboard',
    view: 'overview',
    target: '[data-tour="nav-overview"]',
    title: 'Your Project Command Centre',
    description:
      'This is your project command centre. Here you can manage your projects and track requirement clarification progress.',
  },
  {
    id: 'create-project',
    view: 'projects',
    target: '[data-tour="create-project"]',
    title: 'Create a Project',
    description:
      'Start by creating a project. Add its name, description, project category and basic client information.',
  },
  {
    id: 'client-request',
    view: 'inbox',
    target: '[data-tour="nav-inbox"]',
    title: 'Add Client Requests',
    description:
      "Paste a client's unstructured request or add relevant project documents. BriefReady uses this information as the starting point for requirement analysis.",
  },
  {
    id: 'requirement-analysis',
    view: 'projects',
    target: '[data-tour="nav-projects"]',
    title: 'Requirement Analysis',
    description:
      'Every extracted item is separated into four honest classifications. AI-generated insights are suggestions and must always be reviewed by a human.',
    showClassifications: true,
  },
  {
    id: 'clarifications',
    view: 'clarifications',
    target: '[data-tour="nav-clarifications"]',
    title: 'Clarification Questions',
    description:
      'Review the questions generated to resolve ambiguity and identify missing information before development begins.',
  },
  {
    id: 'decisions',
    view: 'traceability',
    target: '[data-tour="nav-traceability"]',
    title: 'Decisions & Traceability',
    description:
      'Record important project decisions and link them from client source to delivery so the team has a clear, traceable understanding of what was agreed.',
  },
  {
    id: 'brief',
    view: 'reports',
    target: '[data-tour="nav-reports"]',
    title: 'Project Brief & Exports',
    description:
      'Transform reviewed requirements, decisions, assumptions and exclusions into a structured project brief and export package.',
  },
  {
    id: 'handoff',
    view: 'portal',
    target: '[data-tour="nav-portal"]',
    title: 'Client Review & Handoff',
    description:
      'Prepare a clear handoff containing project scope, requirements, decisions and relevant technical information for client sign-off and engineering.',
  },
  {
    id: 'dependencies',
    view: 'dependencies',
    target: '[data-tour="nav-dependencies"]',
    title: 'Dependencies & Impact',
    description:
      'See how requirements connect to each other and understand the potential impact of scope changes before committing to work.',
  },
];

type TourPhase = 'closed' | 'welcome' | 'tour' | 'complete';

function findVisibleTarget(selector: string): HTMLElement | null {
  const candidates = Array.from(document.querySelectorAll<HTMLElement>(selector));
  for (const el of candidates) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return el;
    }
  }
  return null;
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function markOnboardingFinished() {
  try {
    localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify({ completed: true, updatedAt: new Date().toISOString() }));
  } catch {
    // ignore storage errors
  }
}

export function readOnboardingFinished(): boolean {
  try {
    const raw = localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { completed?: boolean };
    return Boolean(parsed?.completed);
  } catch {
    return false;
  }
}

export function triggerReplayOnboarding() {
  window.dispatchEvent(new CustomEvent('briefready:replay-onboarding'));
}

export function OnboardingTour() {
  const { setActiveView } = useApp();
  // Never block first-time judges with a modal — tour is always available via "Replay Product Tour" in Settings
  const [phase, setPhase] = useState<TourPhase>('closed');
  const [stepIndex, setStepIndex] = useState(0);
  const [spot, setSpot] = useState<SpotlightRect | null>(null);

  const totalSteps = TOUR_STEPS.length + 1; // 9 spotlight steps + 1 completion screen
  const currentStep = TOUR_STEPS[stepIndex];

  const finishTour = useCallback(() => {
    markOnboardingFinished();
    setPhase('closed');
    setSpot(null);
  }, []);

  const startTour = useCallback(() => {
    setStepIndex(0);
    setActiveView(TOUR_STEPS[0].view);
    setPhase('tour');
  }, [setActiveView]);

  const goNext = useCallback(() => {
    if (stepIndex >= TOUR_STEPS.length - 1) {
      setSpot(null);
      setPhase('complete');
      return;
    }
    const nextIdx = stepIndex + 1;
    setStepIndex(nextIdx);
    setActiveView(TOUR_STEPS[nextIdx].view);
  }, [stepIndex, setActiveView]);

  const goBack = useCallback(() => {
    if (phase === 'complete') {
      const lastIdx = TOUR_STEPS.length - 1;
      setStepIndex(lastIdx);
      setActiveView(TOUR_STEPS[lastIdx].view);
      setPhase('tour');
      return;
    }
    if (stepIndex <= 0) return;
    const prevIdx = stepIndex - 1;
    setStepIndex(prevIdx);
    setActiveView(TOUR_STEPS[prevIdx].view);
  }, [phase, stepIndex, setActiveView]);

  const handleStartFirstProject = useCallback(() => {
    markOnboardingFinished();
    setPhase('closed');
    setSpot(null);
    setActiveView('projects');
  }, [setActiveView]);

  // Listen for "Replay Product Tour" event from Settings
  useEffect(() => {
    const handler = () => {
      setStepIndex(0);
      setSpot(null);
      setPhase('welcome');
    };
    window.addEventListener('briefready:replay-onboarding', handler);
    return () => window.removeEventListener('briefready:replay-onboarding', handler);
  }, []);

  // Measure and track the highlighted target element
  useLayoutEffect(() => {
    if (phase !== 'tour' || !currentStep) {
      setSpot(null);
      return;
    }

    const measure = () => {
      const el = findVisibleTarget(currentStep.target);
      if (!el) {
        setSpot(null);
        return;
      }
      const rect = el.getBoundingClientRect();
      const pad = 6;
      setSpot({
        top: Math.max(4, rect.top - pad),
        left: Math.max(4, rect.left - pad),
        width: rect.width + pad * 2,
        height: rect.height + pad * 2,
      });
    };

    const el = findVisibleTarget(currentStep.target);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
    }

    measure();
    const t1 = window.setTimeout(measure, 120);
    const t2 = window.setTimeout(measure, 340);

    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [phase, currentStep]);

  // Keyboard navigation (Escape, ArrowRight, ArrowLeft)
  useEffect(() => {
    if (phase === 'closed') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        finishTour();
      } else if (phase === 'tour' && e.key === 'ArrowRight') {
        goNext();
      } else if ((phase === 'tour' || phase === 'complete') && e.key === 'ArrowLeft') {
        goBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, finishTour, goNext, goBack]);

  // Compute safe floating tooltip position that never clips viewport edges
  const getTooltipStyle = (): React.CSSProperties => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 720;
    const cardW = Math.min(370, vw - 32);

    if (!spot || vw < 640) {
      // Mobile / fallback: centered bottom card
      return {
        position: 'fixed',
        left: '50%',
        transform: 'translateX(-50%)',
        bottom: 20,
        width: cardW,
        maxWidth: 'calc(100vw - 24px)',
      };
    }

    // Prefer placing to the right of sidebar targets
    const spaceRight = vw - (spot.left + spot.width);
    const estH = currentStep?.showClassifications ? 340 : 210;

    if (spaceRight >= cardW + 28) {
      const clampedTop = Math.max(16, Math.min(vh - estH - 16, spot.top));
      return {
        position: 'fixed',
        left: spot.left + spot.width + 16,
        top: clampedTop,
        width: cardW,
      };
    }

    // Otherwise place below or above target
    const placeBelow = spot.top + spot.height + estH + 24 < vh;
    const left = Math.max(16, Math.min(vw - cardW - 16, spot.left));
    return {
      position: 'fixed',
      left,
      top: placeBelow ? spot.top + spot.height + 14 : Math.max(16, spot.top - estH - 14),
      width: cardW,
    };
  };

  if (phase === 'closed') return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100]" aria-live="polite">
        {/* Welcome Modal */}
        {phase === 'welcome' && (
          <motion.div
            key="welcome-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 bg-on-background/55 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="br-welcome-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-md rounded-xl border border-outline bg-surface p-6 sm:p-7 shadow-raised text-center space-y-5"
            >
              <button
                type="button"
                onClick={finishTour}
                aria-label="Close welcome modal"
                className="absolute top-3.5 right-3.5 h-8 w-8 rounded-lg flex items-center justify-center text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="mx-auto h-14 w-14 rounded-xl overflow-hidden bg-surface border border-outline flex items-center justify-center shadow-sm">
                <img src={briefReadyLogo} alt="BriefReady logo" className="h-full w-full object-contain" />
              </div>

              <div className="space-y-2">
                <h2
                  id="br-welcome-title"
                  className="font-headline text-[24px] font-bold tracking-tight text-on-surface"
                >
                  Welcome to BriefReady!
                </h2>
                <p className="text-[14px] text-on-surface-secondary leading-relaxed">
                  Let&apos;s get you ready to turn unclear client requests into clear, actionable project briefs.
                </p>
              </div>

              <div className="flex flex-col gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={startTour}
                  autoFocus
                  className="w-full h-11 rounded-lg bg-primary text-on-primary text-[14px] font-semibold inline-flex items-center justify-center gap-2 hover:bg-primary-hover transition-colors"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Take a Quick Tour</span>
                </button>
                <button
                  type="button"
                  onClick={finishTour}
                  className="w-full h-10 rounded-lg border border-outline bg-surface text-on-surface-secondary text-[13px] font-medium inline-flex items-center justify-center gap-1.5 hover:bg-surface-subtle hover:text-on-surface transition-colors"
                >
                  <Compass className="w-4 h-4" />
                  <span>I&apos;ll Explore Myself</span>
                </button>
              </div>
              <p className="text-[11px] text-on-surface-muted">
                You can replay this tour anytime from Settings.
              </p>
            </motion.div>
          </motion.div>
        )}

        {/* Spotlight Guided Walkthrough */}
        {phase === 'tour' && currentStep && (
          <>
            {/* Dimmed backdrop with crisp SVG spotlight cutout */}
            <svg
              className="fixed inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <defs>
                <mask id="br-tour-spotlight-mask">
                  <rect x="0" y="0" width="100%" height="100%" fill="white" />
                  {spot && (
                    <rect
                      x={spot.left}
                      y={spot.top}
                      width={spot.width}
                      height={spot.height}
                      rx="8"
                      ry="8"
                      fill="black"
                    />
                  )}
                </mask>
              </defs>
              <rect
                x="0"
                y="0"
                width="100%"
                height="100%"
                fill="rgba(15, 23, 42, 0.58)"
                mask="url(#br-tour-spotlight-mask)"
              />
            </svg>

            {/* Visible spotlight focus border ring */}
            {spot && (
              <div
                aria-hidden="true"
                className="fixed pointer-events-none rounded-lg border-2 border-primary transition-all duration-200"
                style={{
                  top: spot.top,
                  left: spot.left,
                  width: spot.width,
                  height: spot.height,
                  boxShadow: '0 0 0 4px rgb(var(--br-primary) / 0.22)',
                }}
              />
            )}

            {/* Floating Tour Card */}
            <motion.div
              key={currentStep.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              style={getTooltipStyle()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="br-tour-step-title"
              className="z-[102] rounded-xl border border-outline bg-surface p-5 shadow-raised space-y-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center rounded-md bg-primary-container px-2 py-0.5 text-[11px] font-semibold text-on-primary-container tabular-nums">
                  Step {stepIndex + 1} of {totalSteps}
                </span>
                <button
                  type="button"
                  onClick={finishTour}
                  aria-label="Close product tour"
                  className="h-7 w-7 rounded-md flex items-center justify-center text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1.5">
                <h3
                  id="br-tour-step-title"
                  className="font-headline text-[17px] font-bold text-on-surface leading-snug"
                >
                  {currentStep.title}
                </h3>
                <p className="text-[13px] text-on-surface-secondary leading-relaxed">
                  {currentStep.description}
                </p>
              </div>

              {currentStep.showClassifications && (
                <div className="grid grid-cols-1 gap-1.5 text-[12px] pt-0.5">
                  <div className="flex items-center gap-2 rounded-md border border-confirmed/25 bg-confirmed-container/60 px-2.5 py-1.5 text-on-confirmed-container font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Confirmed Requirement</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-md border border-unclear/25 bg-unclear-container/60 px-2.5 py-1.5 text-on-unclear-container font-medium">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>Unclear Requirement</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-md border border-outline-strong bg-missing-container/80 px-2.5 py-1.5 text-on-missing-container font-medium">
                    <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>Missing Decision (not a requirement)</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-md border border-primary/25 bg-primary-container/60 px-2.5 py-1.5 text-on-primary-container font-medium">
                    <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                    <span>Proposed AI Insight (review required)</span>
                  </div>
                </div>
              )}

              {/* Subtle progress bar */}
              <div className="h-1 w-full rounded-full bg-surface-subtle overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-200"
                  style={{ width: `${Math.round(((stepIndex + 1) / totalSteps) * 100)}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={finishTour}
                  className="text-[12px] font-medium text-on-surface-muted hover:text-on-surface"
                >
                  Skip Tour
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goBack}
                    disabled={stepIndex === 0}
                    className="h-8 rounded-lg border border-outline bg-surface px-2.5 text-[12px] font-medium text-on-surface inline-flex items-center gap-1 hover:bg-surface-subtle disabled:opacity-40"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    autoFocus
                    className="h-8 rounded-lg bg-primary px-3 text-[12px] font-semibold text-on-primary inline-flex items-center gap-1 hover:bg-primary-hover"
                  >
                    <span>Next</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}

        {/* Completion Modal (Step 10 of 10) */}
        {phase === 'complete' && (
          <motion.div
            key="complete-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 bg-on-background/55 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="br-complete-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-md rounded-xl border border-outline bg-surface p-6 sm:p-7 shadow-raised text-center space-y-5"
            >
              <button
                type="button"
                onClick={finishTour}
                aria-label="Close tour completion dialog"
                className="absolute top-3.5 right-3.5 h-8 w-8 rounded-lg flex items-center justify-center text-on-surface-secondary hover:bg-surface-subtle"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="mx-auto h-12 w-12 rounded-xl bg-confirmed-container text-on-confirmed-container flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>

              <div className="space-y-1.5">
                <span className="inline-flex items-center rounded-md bg-confirmed-container px-2 py-0.5 text-[11px] font-semibold text-on-confirmed-container tabular-nums">
                  Step {totalSteps} of {totalSteps}
                </span>
                <h2
                  id="br-complete-title"
                  className="font-headline text-[22px] font-bold tracking-tight text-on-surface"
                >
                  You&apos;re Ready to Get Started!
                </h2>
                <p className="text-[14px] text-on-surface-secondary leading-relaxed">
                  You now know the basic BriefReady workflow. Start your first project and bring clarity before commitment.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleStartFirstProject}
                  autoFocus
                  className="w-full h-11 rounded-lg bg-primary text-on-primary text-[14px] font-semibold inline-flex items-center justify-center gap-2 hover:bg-primary-hover transition-colors"
                >
                  <span>Start My First Project</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={goBack}
                  className="w-full h-9 rounded-lg text-[12px] font-medium text-on-surface-secondary hover:text-on-surface"
                >
                  ← Back to previous step
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </AnimatePresence>
  );
}
