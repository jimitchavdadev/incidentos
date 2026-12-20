export type Severity = 'SEV1' | 'SEV2' | 'SEV3' | 'SEV4';
export type IncidentStatus = 'DETECTED' | 'TRIAGED' | 'MITIGATING' | 'RESOLVED' | 'POSTMORTEM';
export type ComponentStatus = 'OPERATIONAL' | 'DEGRADED' | 'PARTIAL_OUTAGE' | 'MAJOR_OUTAGE';
export type AlertStatus = 'FIRING' | 'ACKNOWLEDGED' | 'RESOLVED' | 'SUPPRESSED';
export type IncidentRole = 'COMMANDER' | 'COMMS_LEAD' | 'OPS_LEAD' | 'SCRIBE';

export interface UserSummary {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'RESPONDER' | 'VIEWER';
  title?: string;
  avatarColor?: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  name: string;
  tier: string;
  ownerTeam: string;
  status: ComponentStatus;
  description: string;
}

export interface TimelineEntryItem {
  id: string;
  incidentId: string;
  kind: string;
  message: string;
  pinned: boolean;
  createdAt: string;
  author?: { id: string; name: string; avatarColor?: string } | null;
}

export interface RunbookStep {
  id: string;
  title: string;
  command?: string;
  expectedOutcome: string;
}

export interface RunbookItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  serviceId?: string | null;
  severityFilter?: Severity | null;
  steps: RunbookStep[];
  service?: { id: string; name: string; slug: string } | null;
}

export interface IncidentItem {
  id: string;
  key: string;
  title: string;
  summary: string;
  severity: Severity;
  status: IncidentStatus;
  impactScope: string;
  detectedAt: string;
  acknowledgedAt?: string | null;
  resolvedAt?: string | null;
  slaAckDeadline?: string | null;
  slaResolveDeadline?: string | null;
  service: ServiceItem;
  commander?: UserSummary | null;
  roles?: Array<{ id: string; role: IncidentRole; user: UserSummary }>;
  timeline?: TimelineEntryItem[];
  alerts?: AlertItem[];
  runbookExecs?: Array<{
    id: string;
    runbookId: string;
    completedStepIds: string[];
    runbook: RunbookItem;
  }>;
  postmortem?: PostmortemItem | null;
  _count?: { alerts: number; timeline: number };
}

export interface AlertItem {
  id: string;
  fingerprint: string;
  source: string;
  title: string;
  description: string;
  severity: Severity;
  status: AlertStatus;
  firedAt: string;
  service: { id: string; name: string; slug: string };
  incident?: { id: string; key: string; status: IncidentStatus } | null;
}

export interface PostmortemItem {
  id: string;
  incidentId: string;
  status: 'DRAFT' | 'IN_REVIEW' | 'PUBLISHED';
  rootCause: string;
  impactSummary: string;
  detectionGap: string;
  fiveWhys: string[];
  lessonsLearned: string;
  publishedAt?: string | null;
  incident?: IncidentItem;
  actionItems?: Array<{
    id: string;
    title: string;
    priority: string;
    status: 'OPEN' | 'IN_PROGRESS' | 'DONE';
    owner: { id: string; name: string; avatarColor?: string };
  }>;
}

export interface ReliabilityMetrics {
  totals: {
    incidents: number;
    activeIncidents: number;
    resolvedIncidents: number;
    firingAlerts: number;
    totalAlerts: number;
    publishedPostmortems: number;
    totalPostmortems: number;
  };
  reliability: {
    mttaMinutes: number;
    mttrMinutes: number;
    slaCompliancePct: number;
    operationalServicesPct: number;
  };
  bySeverity: Record<Severity, number>;
  byService: Array<{ name: string; count: number }>;
  commanderLoad: Array<{ name: string; count: number }>;
}
