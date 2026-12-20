import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateServiceDto, UpdateServiceStatusDto } from './services.dto';

@Injectable()
export class ServicesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.service.findMany({
      orderBy: [{ tier: 'asc' }, { name: 'asc' }],
      include: {
        _count: {
          select: {
            incidents: true,
            alerts: true,
            runbooks: true,
          },
        },
      },
    });
  }

  async findOne(id: string) {
    const svc = await this.prisma.service.findUnique({ where: { id } });
    if (!svc) throw new NotFoundException('Service not found');
    return svc;
  }

  async create(dto: CreateServiceDto) {
    const existing = await this.prisma.service.findUnique({
      where: { slug: dto.slug.toLowerCase() },
    });
    if (existing) throw new ConflictException('Service slug already exists');

    return this.prisma.service.create({
      data: {
        slug: dto.slug.toLowerCase(),
        name: dto.name.trim(),
        tier: dto.tier ?? 'TIER_1',
        ownerTeam: dto.ownerTeam.trim(),
        description: dto.description?.trim() ?? '',
      },
    });
  }

  async updateStatus(id: string, dto: UpdateServiceStatusDto) {
    await this.findOne(id);
    return this.prisma.service.update({
      where: { id },
      data: { status: dto.status },
    });
  }
}
