import { Injectable, NotFoundException } from '@nestjs/common';
import { IncidentStatus, Severity } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { IncidentGateway } from '../realtime/incident.gateway';
import { EscalationService } from '../queues/escalation.service';
import {
  AssignRoleDto,
  CreateIncidentDto,
  CreateTimelineEntryDto,
  UpdateIncidentStatusDto,
} from './incidents.dto';
import { computeSlaDeadlines, INCIDENT_DETAIL_INCLUDE, buildStatusPatch } from './incidents.helper';

@Injectable()
export class IncidentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: IncidentGateway,
    private readonly escalation: EscalationService,
  ) {}

  findAll(status?: IncidentStatus, severity?: Severity) {
    return this.prisma.incident.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(severity ? { severity } : {}),
      },
      include: {
        service: true,
        commander: { select: { id: true, name: true, email: true, avatarColor: true } },
        _count: { select: { alerts: true, timeline: true } },
      },
      orderBy: { detectedAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const incident = await this.prisma.incident.findUnique({
      where: { id },
      include: INCIDENT_DETAIL_INCLUDE,
    });
    if (!incident) throw new NotFoundException('Incident not found');
    return incident;
  }

  async create(dto: CreateIncidentDto, actorId?: string) {
    const service = await this.prisma.service.findUnique({
      where: { id: dto.serviceId },
    });
    if (!service) throw new NotFoundException('Service not found');

    const count = await this.prisma.incident.count();
    const key = `INC-${101 + count}`;
    const sla = computeSlaDeadlines(dto.severity);
    const ackDeadline = sla.slaAckDeadline;
    const resolveDeadline = sla.slaResolveDeadline;
    const commanderId = dto.commanderId ?? actorId ?? null;

    const incident = await this.prisma.$transaction(async (tx) => {
      const created = await tx.incident.create({
        data: {
          key,
          title: dto.title.trim(),
          summary: dto.summary?.trim() ?? '',
          severity: dto.severity,
          serviceId: dto.serviceId,
          impactScope: dto.impactScope?.trim() ?? '',
          commanderId,
          slaAckDeadline: ackDeadline,
          slaResolveDeadline: resolveDeadline,
        },
        include: { service: true },
      });

      if (commanderId) {
        await tx.incidentRoleAssignment.create({
          data: { incidentId: created.id, userId: commanderId, role: 'COMMANDER' },
        });
      }

      await tx.timelineEntry.create({
        data: {
          incidentId: created.id,
          authorId: actorId ?? null,
          kind: 'STATUS_CHANGE',
          message: `Incident ${key} opened (${dto.severity}) for ${service.name}`,
        },
      });

      if (dto.severity === 'SEV1' || dto.severity === 'SEV2') {
        await tx.service.update({
          where: { id: service.id },
          data: { status: dto.severity === 'SEV1' ? 'MAJOR_OUTAGE' : 'DEGRADED' },
        });
      }
      return created;
    });

    await this.escalation.scheduleEscalation(incident.id, sla.ackMinutes * 60_000);
    this.gateway.emitGlobal('incident:created', incident);
    return this.findOne(incident.id);
  }

  async updateStatus(id: string, dto: UpdateIncidentStatusDto, actorId: string) {
    const existing = await this.findOne(id);
    const { patch, cancelEscalation } = buildStatusPatch(dto.status, existing);
    if (cancelEscalation) await this.escalation.cancelEscalation(id);

    const updated = await this.prisma.incident.update({
      where: { id },
      data: patch,
    });

    if (dto.status === 'RESOLVED') {
      const otherActive = await this.prisma.incident.count({
        where: {
          serviceId: existing.serviceId,
          id: { not: id },
          status: { in: ['DETECTED', 'TRIAGED', 'MITIGATING'] },
        },
      });
      if (otherActive === 0) {
        await this.prisma.service.update({
          where: { id: existing.serviceId },
          data: { status: 'OPERATIONAL' },
        });
      }
    }

    const entry = await this.prisma.timelineEntry.create({
      data: {
        incidentId: id,
        authorId: actorId,
        kind: 'STATUS_CHANGE',
        message: dto.note
          ? `Status changed ${existing.status} -> ${dto.status}: ${dto.note}`
          : `Status changed ${existing.status} -> ${dto.status}`,
      },
      include: { author: { select: { id: true, name: true, avatarColor: true } } },
    });

    this.gateway.emitIncidentEvent(id, 'incident:updated', updated);
    this.gateway.emitIncidentEvent(id, 'timeline:added', entry);
    return this.findOne(id);
  }

  async assignRole(id: string, dto: AssignRoleDto, actorId: string) {
    await this.findOne(id);
    const user = await this.prisma.user.findUnique({ where: { id: dto.userId } });
    if (!user) throw new NotFoundException('Assignee user not found');

    await this.prisma.incidentRoleAssignment.upsert({
      where: { incidentId_role: { incidentId: id, role: dto.role } },
      update: { userId: dto.userId, assignedAt: new Date() },
      create: { incidentId: id, userId: dto.userId, role: dto.role },
    });

    if (dto.role === 'COMMANDER') {
      await this.prisma.incident.update({
        where: { id },
        data: { commanderId: dto.userId },
      });
    }

    const entry = await this.prisma.timelineEntry.create({
      data: {
        incidentId: id,
        authorId: actorId,
        kind: 'ROLE_CHANGE',
        message: `Assigned ${user.name} as ${dto.role.replace('_', ' ')}`,
      },
      include: { author: { select: { id: true, name: true, avatarColor: true } } },
    });

    this.gateway.emitIncidentEvent(id, 'timeline:added', entry);
    return this.findOne(id);
  }

  async addTimelineEntry(id: string, dto: CreateTimelineEntryDto, actorId: string) {
    await this.findOne(id);
    const entry = await this.prisma.timelineEntry.create({
      data: {
        incidentId: id,
        authorId: actorId,
        kind: dto.kind ?? 'NOTE',
        message: dto.message.trim(),
        pinned: dto.pinned ?? false,
      },
      include: { author: { select: { id: true, name: true, avatarColor: true } } },
    });
    this.gateway.emitIncidentEvent(id, 'timeline:added', entry);
    return entry;
  }
}
