import type { AlertStatus, ComponentStatus, IncidentStatus, Severity } from '@/lib/types';

const SEV_STYLES: Record<Severity, string> = {
  SEV1: 'border-rose-500/50 bg-rose-500/15 text-rose-300',
  SEV2: 'border-amber-500/50 bg-amber-500/15 text-amber-300',
  SEV3: 'border-sky-500/50 bg-sky-500/15 text-sky-300',
  SEV4: 'border-slate-500/50 bg-slate-500/15 text-slate-300',
};

const INC_STATUS_STYLES: Record<IncidentStatus, string> = {
  DETECTED: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
  TRIAGED: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  MITIGATING: 'border-sky-500/40 bg-sky-500/10 text-sky-300',
  RESOLVED: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  POSTMORTEM: 'border-violet-500/40 bg-violet-500/10 text-violet-300',
};

const COMP_STATUS_STYLES: Record<ComponentStatus, string> = {
  OPERATIONAL: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  DEGRADED: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  PARTIAL_OUTAGE: 'border-orange-500/40 bg-orange-500/10 text-orange-300',
  MAJOR_OUTAGE: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
};

const ALERT_STYLES: Record<AlertStatus, string> = {
  FIRING: 'border-rose-500/50 bg-rose-500/15 text-rose-300',
  ACKNOWLEDGED: 'border-amber-500/50 bg-amber-500/15 text-amber-300',
  RESOLVED: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  SUPPRESSED: 'border-slate-600 bg-slate-800 text-slate-400',
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-xs font-semibold ${SEV_STYLES[severity]}`}>
      {severity}
    </span>
  );
}

export function StatusBadge({ status }: { status: IncidentStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${INC_STATUS_STYLES[status]}`}>
      {status}
    </span>
  );
}

export function ServiceStatusBadge({ status }: { status: ComponentStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${COMP_STATUS_STYLES[status]}`}>
      {status.replace('_', ' ')}
    </span>
  );
}

export function AlertStatusBadge({ status }: { status: AlertStatus }) {
  return (
    <span className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-xs font-medium ${ALERT_STYLES[status]}`}>
      {status}
    </span>
  );
}
