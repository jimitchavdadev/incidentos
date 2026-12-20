import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { SEED_RUNBOOKS, SEED_SERVICES } from './seed-data';
import { seedIncidentsAndAlerts } from './seed-incidents';

const prisma = new PrismaClient();

async function main() {
  const existingUsers = await prisma.user.count();
  if (existingUsers > 0) {
    console.log('IncidentOS seed already present; skipping.');
    return;
  }

  const passwordHash = await bcrypt.hash('IncidentOS!2026', 10);
  const [alex, maya, liam, viewer] = await Promise.all([
    prisma.user.create({
      data: {
        email: 'alex.chen@incidentos.dev',
        name: 'Alex Chen',
        passwordHash,
        role: 'ADMIN',
        title: 'Staff SRE / Incident Commander',
        avatarColor: '#ef4444',
      },
    }),
    prisma.user.create({
      data: {
        email: 'maya.patel@incidentos.dev',
        name: 'Maya Patel',
        passwordHash,
        role: 'RESPONDER',
        title: 'Principal Payments Engineer',
        avatarColor: '#f59e0b',
      },
    }),
    prisma.user.create({
      data: {
        email: 'liam.kovacs@incidentos.dev',
        name: 'Liam Kovacs',
        passwordHash,
        role: 'RESPONDER',
        title: 'Platform Reliability Lead',
        avatarColor: '#3b82f6',
      },
    }),
    prisma.user.create({
      data: {
        email: 'viewer@incidentos.dev',
        name: 'Jordan Lee',
        passwordHash,
        role: 'VIEWER',
        title: 'Engineering Manager',
        avatarColor: '#10b981',
      },
    }),
  ]);

  const services: Record<string, string> = {};
  for (const s of SEED_SERVICES) {
    const created = await prisma.service.create({ data: s });
    services[s.slug] = created.id;
  }

  for (const rb of SEED_RUNBOOKS) {
    await prisma.runbook.create({
      data: {
        slug: rb.slug,
        title: rb.title,
        summary: rb.summary,
        serviceId: services[rb.serviceSlug],
        severityFilter: rb.severityFilter,
        steps: rb.steps,
      },
    });
  }

  const now = new Date();
  const shiftStart = new Date(now.getTime() - 2 * 86_400_000);
  const shiftEnd = new Date(now.getTime() + 5 * 86_400_000);

  const coreSchedule = await prisma.onCallSchedule.create({
    data: { name: 'Core Platform Primary', team: 'Platform SRE', escalationDelayMins: 10 },
  });
  await prisma.onCallShift.createMany({
    data: [
      { scheduleId: coreSchedule.id, userId: alex.id, tier: 'PRIMARY', startsAt: shiftStart, endsAt: shiftEnd },
      { scheduleId: coreSchedule.id, userId: maya.id, tier: 'SECONDARY', startsAt: shiftStart, endsAt: shiftEnd },
    ],
  });

  const paySchedule = await prisma.onCallSchedule.create({
    data: { name: 'Payments & Checkout', team: 'Commerce Core', escalationDelayMins: 5 },
  });
  await prisma.onCallShift.createMany({
    data: [
      { scheduleId: paySchedule.id, userId: maya.id, tier: 'PRIMARY', startsAt: shiftStart, endsAt: shiftEnd },
      { scheduleId: paySchedule.id, userId: liam.id, tier: 'SECONDARY', startsAt: shiftStart, endsAt: shiftEnd },
    ],
  });

  await seedIncidentsAndAlerts(
    prisma,
    { alexId: alex.id, mayaId: maya.id, liamId: liam.id },
    services,
  );

  console.log(`Seeded IncidentOS (${viewer.email} + 3 responders, 5 services, 2 incidents).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
