import { Injectable, NotFoundException } from '@nestjs/common';
import { AlertStatus, Prisma } from '@prisma/client';
import { createHash } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { IncidentsService } from '../incidents/incidents.service';
import { IncidentGateway } from '../realtime/incident.gateway';
import { IngestAlertDto, PromoteAlertDto, UpdateAlertStatusDto } from './alerts.dto';

@Injectable()
export class AlertsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly incidentsService: IncidentsService,
    private readonly gateway: IncidentGateway,
  ) {}

  findAll(status?: AlertStatus) {
    return this.prisma.alert.findMany({
      where: status ? { status } : undefined,
      include: {
        service: { select: { id: true, name: true, slug: true } },
        incident: { select: { id: true, key: true, status: true } },
      },
      orderBy: { firedAt: 'desc' },
    });
  }

  async ingest(dto: IngestAlertDto) {
    const service = await this.prisma.service.findUnique({
      where: { slug: dto.serviceSlug.toLowerCase() },
    });
    if (!service) {
      throw new NotFoundException(`Service '${dto.serviceSlug}' not found`);
    }

    const fingerprint =
      dto.fingerprint?.trim() ||
      createHash('sha256')
        .update(`${service.slug}:${dto.title}:${dto.severity}`)
        .digest('hex')
        .slice(0, 16);

    const existing = await this.prisma.alert.findFirst({
      where: { fingerprint, status: { in: ['FIRING', 'ACKNOWLEDGED'] } },
    });
    if (existing) {
      return { deduplicated: true, alert: existing };
    }

    const alert = await this.prisma.alert.create({
      data: {
        fingerprint,
        source: dto.source ?? 'CUSTOM',
        title: dto.title.trim(),
        description: dto.description?.trim() ?? '',
        severity: dto.severity,
        labels: (dto.labels ?? {}) as Prisma.InputJsonValue,
        payload: dto as unknown as Prisma.InputJsonValue,
        serviceId: service.id,
      },
      include: { service: true },
    });

    if (dto.autoEscalate || dto.severity === 'SEV1') {
      const incident = await this.incidentsService.create({
        title: alert.title,
        summary: alert.description || `Auto-escalated from ${alert.source} alert`,
        severity: alert.severity,
        serviceId: service.id,
      });
      await this.linkAlertToIncident(alert.id, incident.id);
    }

    this.gateway.emitGlobal('alert:ingested', alert);
    return { deduplicated: false, alert };
  }

  async updateStatus(id: string, dto: UpdateAlertStatusDto) {
    const alert = await this.prisma.alert.findUnique({ where: { id } });
    if (!alert) throw new NotFoundException('Alert not found');

    const now = new Date();
    return this.prisma.alert.update({
      where: { id },
      data: {
        status: dto.status,
        acknowledgedAt: dto.status === 'ACKNOWLEDGED' ? now : alert.acknowledgedAt,
        resolvedAt: dto.status === 'RESOLVED' ? now : alert.resolvedAt,
      },
    });
  }

  async promoteToIncident(id: string, dto: PromoteAlertDto, actorId: string) {
    const alert = await this.prisma.alert.findUnique({
      where: { id },
      include: { service: true },
    });
    if (!alert) throw new NotFoundException('Alert not found');

    if (alert.incidentId) {
      return this.incidentsService.findOne(alert.incidentId);
    }

    const incident = await this.incidentsService.create(
      {
        title: dto.title?.trim() || alert.title,
        summary: alert.description || `Promoted from ${alert.source} alert`,
        severity: dto.severity ?? alert.severity,
        serviceId: alert.serviceId,
      },
      actorId,
    );

    await this.linkAlertToIncident(alert.id, incident.id, actorId);
    return this.incidentsService.findOne(incident.id);
  }

  private async linkAlertToIncident(
    alertId: string,
    incidentId: string,
    actorId?: string,
  ) {
    await this.prisma.alert.update({
      where: { id: alertId },
      data: {
        incidentId,
        status: 'ACKNOWLEDGED',
        acknowledgedAt: new Date(),
      },
    });
    await this.prisma.timelineEntry.create({
      data: {
        incidentId,
        authorId: actorId ?? null,
        kind: 'ALERT_LINKED',
        message: `Linked alert ${alertId} to incident`,
      },
    });
  }
}
