import { PrismaClient } from '@prisma/client';

export async function seedIncidentsAndAlerts(
  prisma: PrismaClient,
  users: { alexId: string; mayaId: string; liamId: string },
  services: Record<string, string>,
) {
  const now = new Date();
  const inc101 = await prisma.incident.create({
    data: {
      key: 'INC-101',
      title: 'Auth token validation spike caused 401 bursts in EU-West',
      summary: 'JWKS cache TTL expiry overlapped with key rotation window.',
      severity: 'SEV2',
      status: 'POSTMORTEM',
      impactScope: '12% of EU-West API requests returned HTTP 401 for 18 minutes',
      commanderId: users.liamId,
      serviceId: services['auth-core'],
      detectedAt: new Date(now.getTime() - 3 * 86_400_000),
      acknowledgedAt: new Date(now.getTime() - 3 * 86_400_000 + 4 * 60_000),
      mitigatedAt: new Date(now.getTime() - 3 * 86_400_000 + 16 * 60_000),
      resolvedAt: new Date(now.getTime() - 3 * 86_400_000 + 22 * 60_000),
      slaAckDeadline: new Date(now.getTime() - 3 * 86_400_000 + 15 * 60_000),
      slaResolveDeadline: new Date(now.getTime() - 3 * 86_400_000 + 240 * 60_000),
    },
  });

  const pm = await prisma.postmortem.create({
    data: {
      incidentId: inc101.id,
      authorId: users.liamId,
      status: 'PUBLISHED',
      rootCause: 'JWKS cache invalidated before new public key propagated to edge nodes.',
      impactSummary: '18-minute partial authentication failure in EU-West.',
      detectionGap: 'Synthetic auth probe ran every 5m instead of 30s.',
      fiveWhys: [
        'Edge proxies rejected newly minted JWTs.',
        'JWKS endpoint served cached keyset without new kid.',
        'CDN cache invalidation webhook silently timed out.',
      ],
      lessonsLearned: 'Dual-publish JWKS keys 24h ahead of signing activation.',
      publishedAt: new Date(now.getTime() - 2 * 86_400_000),
    },
  });

  await prisma.actionItem.create({
    data: {
      postmortemId: pm.id,
      title: 'Enforce 24h pre-publish overlap in key rotation pipeline',
      ownerId: users.liamId,
      priority: 'HIGH',
      status: 'IN_PROGRESS',
    },
  });

  const inc102 = await prisma.incident.create({
    data: {
      key: 'INC-102',
      title: 'Elevated 502 error rate on Payments Gateway 3DS callback',
      summary: 'Upstream PSP eu-central endpoint experiencing elevated TLS handshake latency.',
      severity: 'SEV1',
      status: 'MITIGATING',
      impactScope: 'Card authorizations in EU experiencing ~9% failure rate',
      commanderId: users.alexId,
      serviceId: services['payments-gateway'],
      detectedAt: new Date(now.getTime() - 28 * 60_000),
      acknowledgedAt: new Date(now.getTime() - 25 * 60_000),
      mitigatedAt: new Date(now.getTime() - 8 * 60_000),
      slaAckDeadline: new Date(now.getTime() - 23 * 60_000),
      slaResolveDeadline: new Date(now.getTime() + 32 * 60_000),
    },
  });

  await prisma.incidentRoleAssignment.createMany({
    data: [
      { incidentId: inc102.id, userId: users.alexId, role: 'COMMANDER' },
      { incidentId: inc102.id, userId: users.mayaId, role: 'OPS_LEAD' },
      { incidentId: inc102.id, userId: users.liamId, role: 'COMMS_LEAD' },
    ],
  });

  await prisma.timelineEntry.createMany({
    data: [
      { incidentId: inc102.id, authorId: users.alexId, kind: 'STATUS_CHANGE', message: 'Incident INC-102 declared SEV1 for Payments Gateway' },
      { incidentId: inc102.id, authorId: users.mayaId, kind: 'NOTE', message: 'Observed 502 surge from primary PSP EU node; initiating traffic drain to secondary PSP.', pinned: true },
    ],
  });

  await prisma.alert.createMany({
    data: [
      {
        fingerprint: 'psp-502-eu',
        source: 'PROMETHEUS',
        title: 'PaymentsGatewayHigh5xxRate',
        description: 'HTTP 502 rate > 5% for 3m on payments-gateway',
        severity: 'SEV1',
        status: 'ACKNOWLEDGED',
        serviceId: services['payments-gateway'],
        incidentId: inc102.id,
      },
      {
        fingerprint: 'checkout-pool-wait',
        source: 'DATADOG',
        title: 'CheckoutDBPoolSaturation',
        description: 'PgBouncer wait queue > 40 connections on checkout-api',
        severity: 'SEV2',
        status: 'FIRING',
        serviceId: services['checkout-api'],
      },
    ],
  });

  await prisma.statusUpdate.create({
    data: {
      incidentId: inc102.id,
      serviceId: services['payments-gateway'],
      title: 'Investigating intermittent card payment errors in Europe',
      body: 'Traffic is being shifted to our secondary payment processor while we monitor recovery.',
      componentStatus: 'PARTIAL_OUTAGE',
      isPublic: true,
      authorId: users.liamId,
    },
  });
}
