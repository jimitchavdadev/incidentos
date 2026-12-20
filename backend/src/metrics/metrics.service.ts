import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MetricsService {
  constructor(private readonly prisma: PrismaService) {}

  async getReliabilitySummary() {
    const [incidents, alerts, postmortems, services] = await Promise.all([
      this.prisma.incident.findMany({
        include: {
          service: { select: { id: true, name: true } },
          commander: { select: { id: true, name: true } },
        },
      }),
      this.prisma.alert.findMany({ select: { status: true, severity: true } }),
      this.prisma.postmortem.findMany({ select: { status: true } }),
      this.prisma.service.findMany({ select: { id: true, name: true, status: true } }),
    ]);

    const acked = incidents.filter((i) => i.acknowledgedAt);
    const resolved = incidents.filter((i) => i.resolvedAt);

    const avgMttaMinutes = acked.length
      ? Math.round(
          acked.reduce(
            (sum, i) =>
              sum + (i.acknowledgedAt!.getTime() - i.detectedAt.getTime()) / 60_000,
            0,
          ) / acked.length,
        )
      : 0;

    const avgMttrMinutes = resolved.length
      ? Math.round(
          resolved.reduce(
            (sum, i) =>
              sum + (i.resolvedAt!.getTime() - i.detectedAt.getTime()) / 60_000,
            0,
          ) / resolved.length,
        )
      : 0;

    const slaMetCount = resolved.filter(
      (i) => !i.slaResolveDeadline || i.resolvedAt! <= i.slaResolveDeadline,
    ).length;

    const bySeverity: Record<string, number> = { SEV1: 0, SEV2: 0, SEV3: 0, SEV4: 0 };
    const byServiceMap = new Map<string, { name: string; count: number }>();
    const commanderLoad = new Map<string, { name: string; count: number }>();

    for (const inc of incidents) {
      bySeverity[inc.severity] = (bySeverity[inc.severity] || 0) + 1;
      const svcEntry = byServiceMap.get(inc.serviceId) ?? {
        name: inc.service.name,
        count: 0,
      };
      svcEntry.count += 1;
      byServiceMap.set(inc.serviceId, svcEntry);

      if (inc.commander) {
        const cmd = commanderLoad.get(inc.commander.id) ?? {
          name: inc.commander.name,
          count: 0,
        };
        cmd.count += 1;
        commanderLoad.set(inc.commander.id, cmd);
      }
    }

    const activeCount = incidents.filter((i) =>
      ['DETECTED', 'TRIAGED', 'MITIGATING'].includes(i.status),
    ).length;

    return {
      totals: {
        incidents: incidents.length,
        activeIncidents: activeCount,
        resolvedIncidents: resolved.length,
        firingAlerts: alerts.filter((a) => a.status === 'FIRING').length,
        totalAlerts: alerts.length,
        publishedPostmortems: postmortems.filter((p) => p.status === 'PUBLISHED').length,
        totalPostmortems: postmortems.length,
      },
      reliability: {
        mttaMinutes: avgMttaMinutes,
        mttrMinutes: avgMttrMinutes,
        slaCompliancePct: resolved.length
          ? Math.round((slaMetCount / resolved.length) * 100)
          : 100,
        operationalServicesPct: services.length
          ? Math.round(
              (services.filter((s) => s.status === 'OPERATIONAL').length /
                services.length) *
                100,
            )
          : 100,
      },
      bySeverity,
      byService: Array.from(byServiceMap.values()),
      commanderLoad: Array.from(commanderLoad.values()),
    };
  }
}
