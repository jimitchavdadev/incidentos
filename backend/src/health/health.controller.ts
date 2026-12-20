import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  @Get()
  async check() {
    await this.prisma.$queryRaw`SELECT 1`;
    let redisStatus = 'ok';
    try {
      await this.redis.ping();
    } catch {
      redisStatus = 'degraded';
    }
    return {
      status: 'ok',
      service: 'incidentos-api',
      database: 'ok',
      redis: redisStatus,
      timestamp: new Date().toISOString(),
    };
  }
}
