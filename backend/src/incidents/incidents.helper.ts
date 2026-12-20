import { Severity } from '@prisma/client';

export const SLA_MINUTES: Record<Severity, { ack: number; resolve: number }> = {
  SEV1: { ack: 5, resolve: 60 },
  SEV2: { ack: 15, resolve: 240 },
  SEV3: { ack: 60, resolve: 480 },
  SEV4: { ack: 240, resolve: 1440 },
};

export function computeSlaDeadlines(severity: Severity, from: Date = new Date()) {
  const sla = SLA_MINUTES[severity];
  return {
    ackMinutes: sla.ack,
    slaAckDeadline: new Date(from.getTime() + sla.ack * 60_000),
    slaResolveDeadline: new Date(from.getTime() + sla.resolve * 60_000),
  };
}

export const INCIDENT_DETAIL_INCLUDE = {
  service: true,
  commander: { select: { id: true, name: true, email: true, avatarColor: true } },
  alerts: { orderBy: { firedAt: 'desc' as const } },
  roles: {
    include: {
      user: { select: { id: true, name: true, email: true, title: true, avatarColor: true } },
    },
  },
  timeline: {
    include: {
      author: { select: { id: true, name: true, avatarColor: true } },
    },
    orderBy: { createdAt: 'asc' as const },
  },
  runbookExecs: { include: { runbook: true } },
  postmortem: { include: { actionItems: { include: { owner: { select: { id: true, name: true } } } } } },
  statusUpdates: { orderBy: { publishedAt: 'desc' as const } },
};

export function buildStatusPatch(
  status: string,
  existing: { acknowledgedAt: Date | null; mitigatedAt: Date | null; resolvedAt: Date | null },
) {
  const now = new Date();
  const patch: Record<string, unknown> = { status };
  let cancelEscalation = false;
  if (status === 'TRIAGED' && !existing.acknowledgedAt) {
    patch.acknowledgedAt = now;
    cancelEscalation = true;
  }
  if (status === 'MITIGATING') {
    if (!existing.mitigatedAt) patch.mitigatedAt = now;
    if (!existing.acknowledgedAt) patch.acknowledgedAt = now;
    cancelEscalation = true;
  }
  if (status === 'RESOLVED' || status === 'POSTMORTEM') {
    if (!existing.acknowledgedAt) patch.acknowledgedAt = now;
    if (!existing.resolvedAt) patch.resolvedAt = now;
    cancelEscalation = true;
  }
  return { patch, cancelEscalation };
}
