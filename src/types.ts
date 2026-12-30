export type ThemeMode = 'light' | 'dark' | 'system';

export type ActiveView =
  | 'brief_analyzer'
  | 'inbox'
  | 'integrations'
  | 'reports'
  | 'overview'
  | 'projects'
  | 'traceability'
  | 'dependencies'
  | 'portal'
  | 'clarifications'
  | 'transactions'
  | 'settings';

export type InboxState = 'new' | 'ready' | 'matching' | 'approved' | 'failed' | 'rejected';

export type SignalStatus = 'confirmed' | 'unclear' | 'scope_change' | 'missing';

export type ComplexityLevel = 'Low' | 'Medium' | 'High';

export type ClarificationStatus = 'blocking' | 'sent' | 'resolved';

export type CompatibilityStatus = 'compatible' | 'adapter' | 'risk';

export type ChannelType = 'Gmail' | 'Outlook' | 'Browser Extension' | 'Manual Import' | 'Slack / Webhook';

export interface ExtractedSignal {
  id: string;
  code: string;
  title: string;
  detail: string;
  status: SignalStatus;
  hoursMin: number;
  hoursMax: number;
  complexity: ComplexityLevel;
  accepted?: boolean;
}

export interface InboxItem {
  id: string;
  channel: ChannelType;
  subject: string;
  sender: string;
  receivedAt: string;
  state: InboxState;
  matchedProjectId: string | null;
  confidence: number | null;
  candidateProjectIds?: string[];
  summary: string;
  rawBody: string;
  errorDetail?: string;
  signals: ExtractedSignal[];
}

export interface ChannelConnection {
  id: string;
  name: ChannelType | 'Browser Ext';
  statusText: string;
  tone: 'confirmed' | 'secondary' | 'unclear' | 'destructive';
  connected: boolean;
  lastSync: string;
}

export interface Requirement {
  id: string;
  code: string;
  title: string;
  detail: string;
  status: SignalStatus;
  source: string;
  hoursMin: number;
  hoursMax: number;
  complexity: ComplexityLevel;
  updatedAt: string;
}

export interface EffortItem {
  id: string;
  workstream: string;
  hoursMin: number;
  hoursMax: number;
  complexity: ComplexityLevel;
}

export interface CompatibilityCheck {
  id: string;
  technology: string;
  status: CompatibilityStatus;
  note: string;
}

export interface Project {
  id: string;
  name: string;
  client: string;
  owner: string;
  baselineVersion: string;
  lifecycleStage: number; // 1 to 7
  readiness: number; // 0 to 100
  dueDate: string;
  clientApproved: boolean;
  requirements: Requirement[];
  effortItems: EffortItem[];
  compatibilityChecks: CompatibilityCheck[];
}

export interface Clarification {
  id: string;
  code: string;
  reqCode: string;
  projectId: string;
  question: string;
  status: ClarificationStatus;
  recipient: string;
  lastNudgedAt?: string;
  resolutionNote?: string;
  createdAt: string;
}

export type LedgerTransactionType = 'Change Order' | 'Milestone' | 'Scope Credit' | 'Retainer';

export type LedgerTransactionStatus = 'pending' | 'approved' | 'invoiced' | 'void';

export interface LedgerTransaction {
  id: string;
  code: string;
  date: string;
  projectId: string;
  title: string;
  type: LedgerTransactionType;
  amount: number; // positive for charges/milestones, negative for credits
  hoursDelta: number;
  status: LedgerTransactionStatus;
  counterparty: string;
  note: string;
}

export interface TransactionLog {
  id: string;
  timestamp: string;
  actor: string;
  category: 'inbox' | 'import' | 'export' | 'project' | 'clarification' | 'extension' | 'mobile' | 'channel' | 'billing';
  action: string;
  detail: string;
}

export interface AIAnalysisResult {
  summary: string;
  matchedProject: string;
  confidence: number;
  signals: Array<{
    title: string;
    detail: string;
    status: 'confirmed' | 'unclear' | 'scope_change';
    hoursMin: number;
    hoursMax: number;
  }>;
  clarifyingQuestions: string[];
}

export interface AppState {
  workspaceName: string;
  userName: string;
  userInitials: string;
  userEmail: string;
  reviewModeEnabled: boolean;
  activeProjectId: string;
  channels: ChannelConnection[];
  projects: Project[];
  inbox: InboxItem[];
  clarifications: Clarification[];
  transactions: TransactionLog[];
  ledgerTransactions: LedgerTransaction[];
}

export const LIFECYCLE_STAGES = [
  { id: 1, label: '1. Discovery', short: 'Discovery' },
  { id: 2, label: '2. Clarification', short: 'Clarification' },
  { id: 3, label: '3. Agreement', short: 'Agreement' },
  { id: 4, label: '4. Planning', short: 'Planning' },
  { id: 5, label: '5. Development', short: 'Development' },
  { id: 6, label: '6. Monitoring', short: 'Monitoring' },
  { id: 7, label: '7. Handover', short: 'Handover' },
] as const;
