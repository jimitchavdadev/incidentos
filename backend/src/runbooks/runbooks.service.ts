import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { IncidentGateway } from '../realtime/incident.gateway';
import { CreateRunbookDto, ToggleRunbookStepDto } from './runbooks.dto';

@Injectable()
export class RunbooksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: IncidentGateway,
  ) {}

  findAll(serviceId?: string) {
    return this.prisma.runbook.findMany({
      where: serviceId ? { serviceId } : undefined,
      include: { service: { select: { id: true, name: true, slug: true } } },
      orderBy: { title: 'asc' },
    });
  }

  async create(dto: CreateRunbookDto) {
    const existing = await this.prisma.runbook.findUnique({
      where: { slug: dto.slug.toLowerCase() },
    });
    if (existing) throw new ConflictException('Runbook slug already exists');

    return this.prisma.runbook.create({
      data: {
        title: dto.title.trim(),
        slug: dto.slug.toLowerCase(),
        summary: dto.summary?.trim() ?? '',
        serviceId: dto.serviceId ?? null,
        severityFilter: dto.severityFilter ?? null,
        steps: dto.steps as unknown as Prisma.InputJsonValue,
      },
      include: { service: true },
    });
  }

  async toggleStep(
    incidentId: string,
    runbookId: string,
    dto: ToggleRunbookStepDto,
    userId: string,
  ) {
    const [incident, runbook] = await Promise.all([
      this.prisma.incident.findUnique({ where: { id: incidentId } }),
      this.prisma.runbook.findUnique({ where: { id: runbookId } }),
    ]);
    if (!incident) throw new NotFoundException('Incident not found');
    if (!runbook) throw new NotFoundException('Runbook not found');

    const steps = (runbook.steps as Array<{ id: string; title: string }>) || [];
    const targetStep = steps.find((s) => s.id === dto.stepId);
    if (!targetStep) throw new NotFoundException('Runbook step not found');

    const existing = await this.prisma.runbookExecution.findUnique({
      where: { incidentId_runbookId: { incidentId, runbookId } },
    });

    const currentIds = new Set<string>(
      Array.isArray(existing?.completedStepIds)
        ? (existing?.completedStepIds as string[])
        : [],
    );
    const completed = !currentIds.has(dto.stepId);
    if (completed) {
      currentIds.add(dto.stepId);
    } else {
      currentIds.delete(dto.stepId);
    }

    const updatedIds = Array.from(currentIds);
    const allDone = steps.length > 0 && updatedIds.length === steps.length;

    const execution = await this.prisma.runbookExecution.upsert({
      where: { incidentId_runbookId: { incidentId, runbookId } },
      update: {
        completedStepIds: updatedIds,
        notes: dto.notes ?? existing?.notes ?? '',
        completedAt: allDone ? new Date() : null,
      },
      create: {
        incidentId,
        runbookId,
        executedById: userId,
        completedStepIds: updatedIds,
        notes: dto.notes ?? '',
        completedAt: allDone ? new Date() : null,
      },
      include: { runbook: true },
    });

    const entry = await this.prisma.timelineEntry.create({
      data: {
        incidentId,
        authorId: userId,
        kind: 'RUNBOOK_STEP',
        message: `${completed ? 'Completed' : 'Unchecked'} runbook step "${targetStep.title}" (${runbook.title})`,
      },
      include: { author: { select: { id: true, name: true, avatarColor: true } } },
    });
    this.gateway.emitIncidentEvent(incidentId, 'timeline:added', entry);

    return execution;
  }
}
