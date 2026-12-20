import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { IncidentGateway } from '../realtime/incident.gateway';
import { PublishStatusUpdateDto } from './status-page.dto';

@Injectable()
export class StatusPageService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: IncidentGateway,
  ) {}

  async getPublicSnapshot() {
    const [services, updates, activeIncidents] = await Promise.all([
      this.prisma.service.findMany({ orderBy: [{ tier: 'asc' }, { name: 'asc' }] }),
      this.prisma.statusUpdate.findMany({
        where: { isPublic: true },
        include: {
          service: { select: { id: true, name: true, slug: true } },
          incident: { select: { id: true, key: true, severity: true, status: true } },
        },
        orderBy: { publishedAt: 'desc' },
        take: 25,
      }),
      this.prisma.incident.findMany({
        where: { status: { in: ['DETECTED', 'TRIAGED', 'MITIGATING'] } },
        select: {
          id: true,
          key: true,
          title: true,
          severity: true,
          status: true,
          detectedAt: true,
          service: { select: { id: true, name: true } },
        },
        orderBy: { detectedAt: 'desc' },
      }),
    ]);

    const worstStatus = services.some((s) => s.status === 'MAJOR_OUTAGE')
      ? 'MAJOR_OUTAGE'
      : services.some((s) => s.status === 'PARTIAL_OUTAGE')
        ? 'PARTIAL_OUTAGE'
        : services.some((s) => s.status === 'DEGRADED')
          ? 'DEGRADED'
          : 'OPERATIONAL';

    return { overallStatus: worstStatus, services, activeIncidents, updates };
  }

  async publishUpdate(dto: PublishStatusUpdateDto, authorId: string) {
    const update = await this.prisma.statusUpdate.create({
      data: {
        incidentId: dto.incidentId ?? null,
        serviceId: dto.serviceId ?? null,
        title: dto.title.trim(),
        body: dto.body.trim(),
        componentStatus: dto.componentStatus,
        isPublic: dto.isPublic ?? true,
        authorId,
      },
      include: { service: true, incident: true },
    });

    if (dto.serviceId) {
      await this.prisma.service.update({
        where: { id: dto.serviceId },
        data: { status: dto.componentStatus },
      });
    }

    if (dto.incidentId) {
      await this.prisma.timelineEntry.create({
        data: {
          incidentId: dto.incidentId,
          authorId,
          kind: 'PUBLIC_UPDATE',
          message: `Published status update: "${dto.title.trim()}" (${dto.componentStatus})`,
        },
      });
    }

    this.gateway.emitGlobal('status:updated', update);
    return update;
  }
}
