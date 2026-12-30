import { MotionConfig } from 'framer-motion';
import { AppProvider, useApp } from './context/AppContext';
import { BriefAnalyzerView } from './components/BriefAnalyzerView';
import { ClarificationsView } from './components/ClarificationsView';
import { ClientPortalView } from './components/ClientPortalView';
import { CommunicationInboxView } from './components/CommunicationInboxView';
import { DependencyImpactView } from './components/DependencyImpactView';
import { IntegrationsNotificationsView } from './components/IntegrationsNotificationsView';
import { OverviewView } from './components/OverviewView';
import { ProjectsView } from './components/ProjectsView';
import { ReportsExportsView } from './components/ReportsExportsView';
import { SettingsView } from './components/SettingsView';
import { TraceabilityMatrixView } from './components/TraceabilityMatrixView';
import { TransactionsView } from './components/TransactionsView';
import { ClientReviewPortalPage } from './components/mvp/ClientReviewPortalPage';
import { OnboardingTour } from './components/OnboardingTour';

function BriefReadyRouter() {
  const { activeView } = useApp();

  switch (activeView) {
    case 'brief_analyzer':
      return <BriefAnalyzerView />;
    case 'overview':
      return <OverviewView />;
    case 'projects':
      return <ProjectsView />;
    case 'traceability':
      return <TraceabilityMatrixView />;
    case 'dependencies':
      return <DependencyImpactView />;
    case 'inbox':
      return <CommunicationInboxView />;
    case 'integrations':
      return <IntegrationsNotificationsView />;
    case 'reports':
      return <ReportsExportsView />;
    case 'clarifications':
      return <ClarificationsView />;
    case 'portal':
      return <ClientPortalView />;
    case 'transactions':
      return <TransactionsView />;
    case 'settings':
      return <SettingsView />;
    default:
      return <OverviewView />;
  }
}

export default function App() {
  const reviewMatch =
    typeof window !== 'undefined' ? window.location.pathname.match(/^\/review\/([^/]+)$/) : null;

  return (
    <MotionConfig reducedMotion="user">
      {reviewMatch ? (
        <ClientReviewPortalPage token={decodeURIComponent(reviewMatch[1])} />
      ) : (
        <AppProvider>
          <BriefReadyRouter />
          <OnboardingTour />
        </AppProvider>
      )}
    </MotionConfig>
  );
}
