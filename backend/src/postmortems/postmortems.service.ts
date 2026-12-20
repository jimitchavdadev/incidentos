import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateActionItemDto,
  UpdateActionStatusDto,
  UpsertPostmortemDto,
} from './postmortems.dto';

@Injectable()
export class PostmortemsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.postmortem.findMany({
      include: {
        incident: { include: { service: true } },
        author: { select: { id: true, name: true, avatarColor: true } },
        actionItems: {
          include: { owner: { select: { id: true, name: true, avatarColor: true } } },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const pm = await this.prisma.postmortem.findUnique({
      where: { id },
      include: {
        incident: { include: { service: true } },
        author: { select: { id: true, name: true } },
        actionItems: {
          include: { owner: { select: { id: true, name: true, avatarColor: true } } },
        },
      },
    });
    if (!pm) throw new NotFoundException('Postmortem not found');
    return pm;
  }

  async upsert(dto: UpsertPostmortemDto, authorId: string) {
    const incident = await this.prisma.incident.findUnique({
      where: { id: dto.incidentId },
    });
    if (!incident) throw new NotFoundException('Incident not found');

    const status = dto.status ?? 'DRAFT';
    const publishedAt = status === 'PUBLISHED' ? new Date() : null;

    const pm = await this.prisma.postmortem.upsert({
      where: { incidentId: dto.incidentId },
      update: {
        status,
        rootCause: dto.rootCause.trim(),
        impactSummary: dto.impactSummary.trim(),
        detectionGap: dto.detectionGap?.trim() ?? '',
        fiveWhys: (dto.fiveWhys ?? []) as Prisma.InputJsonValue,
        lessonsLearned: dto.lessonsLearned?.trim() ?? '',
        publishedAt,
      },
      create: {
        incidentId: dto.incidentId,
        authorId,
        status,
        rootCause: dto.rootCause.trim(),
        impactSummary: dto.impactSummary.trim(),
        detectionGap: dto.detectionGap?.trim() ?? '',
        fiveWhys: (dto.fiveWhys ?? []) as Prisma.InputJsonValue,
        lessonsLearned: dto.lessonsLearned?.trim() ?? '',
        publishedAt,
      },
    });

    if (incident.status === 'RESOLVED') {
      await this.prisma.incident.update({
        where: { id: incident.id },
        data: { status: 'POSTMORTEM' },
      });
    }

    return this.findOne(pm.id);
  }

  async addActionItem(postmortemId: string, dto: CreateActionItemDto) {
    await this.findOne(postmortemId);
    const owner = await this.prisma.user.findUnique({ where: { id: dto.ownerId } });
    if (!owner) throw new NotFoundException('Owner user not found');

    return this.prisma.actionItem.create({
      data: {
        postmortemId,
        title: dto.title.trim(),
        ownerId: dto.ownerId,
        priority: dto.priority ?? 'MEDIUM',
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
      },
      include: { owner: { select: { id: true, name: true, avatarColor: true } } },
    });
  }

  async updateActionStatus(actionId: string, dto: UpdateActionStatusDto) {
    const existing = await this.prisma.actionItem.findUnique({
      where: { id: actionId },
    });
    if (!existing) throw new NotFoundException('Action item not found');

    return this.prisma.actionItem.update({
      where: { id: actionId },
      data: { status: dto.status },
      include: { owner: { select: { id: true, name: true, avatarColor: true } } },
    });
  }
}
