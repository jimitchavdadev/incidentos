import {
  Injectable,
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateScheduleDto, CreateShiftDto } from './oncall.dto';

@Injectable()
export class OncallService {
  constructor(private readonly prisma: PrismaService) {}

  async listSchedules() {
    const now = new Date();
    const schedules = await this.prisma.onCallSchedule.findMany({
      include: {
        shifts: {
          include: {
            user: {
              select: { id: true, name: true, email: true, title: true, avatarColor: true },
            },
          },
          orderBy: { startsAt: 'asc' },
        },
      },
      orderBy: { name: 'asc' },
    });

    return schedules.map((s) => {
      const currentPrimary =
        s.shifts.find(
          (sh) => sh.tier === 'PRIMARY' && sh.isOverride && sh.startsAt <= now && sh.endsAt >= now,
        ) ??
        s.shifts.find(
          (sh) => sh.tier === 'PRIMARY' && sh.startsAt <= now && sh.endsAt >= now,
        ) ??
        null;
      const currentSecondary =
        s.shifts.find(
          (sh) => sh.tier === 'SECONDARY' && sh.startsAt <= now && sh.endsAt >= now,
        ) ?? null;

      return { ...s, currentPrimary, currentSecondary };
    });
  }

  async createSchedule(dto: CreateScheduleDto) {
    const existing = await this.prisma.onCallSchedule.findUnique({
      where: { name: dto.name.trim() },
    });
    if (existing) throw new ConflictException('Schedule name already exists');

    return this.prisma.onCallSchedule.create({
      data: {
        name: dto.name.trim(),
        team: dto.team.trim(),
        timezone: dto.timezone ?? 'UTC',
        rotationType: dto.rotationType ?? 'WEEKLY',
        escalationDelayMins: dto.escalationDelayMins ?? 10,
      },
    });
  }

  async addShift(dto: CreateShiftDto) {
    const start = new Date(dto.startsAt);
    const end = new Date(dto.endsAt);
    if (end <= start) {
      throw new BadRequestException('Shift end time must be after start time');
    }

    const [schedule, user] = await Promise.all([
      this.prisma.onCallSchedule.findUnique({ where: { id: dto.scheduleId } }),
      this.prisma.user.findUnique({ where: { id: dto.userId } }),
    ]);
    if (!schedule) throw new NotFoundException('On-call schedule not found');
    if (!user) throw new NotFoundException('Responder user not found');

    return this.prisma.onCallShift.create({
      data: {
        scheduleId: dto.scheduleId,
        userId: dto.userId,
        tier: dto.tier,
        startsAt: start,
        endsAt: end,
        isOverride: dto.isOverride ?? false,
      },
      include: {
        user: { select: { id: true, name: true, email: true, avatarColor: true } },
      },
    });
  }
}
