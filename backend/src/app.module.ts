import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module';
import { RedisModule } from './redis/redis.module';
import { RealtimeModule } from './realtime/realtime.module';
import { QueuesModule } from './queues/queues.module';
import { AuthModule } from './auth/auth.module';
import { ServicesModule } from './services/services.module';
import { IncidentsModule } from './incidents/incidents.module';
import { AlertsModule } from './alerts/alerts.module';
import { RunbooksModule } from './runbooks/runbooks.module';
import { OncallModule } from './oncall/oncall.module';
import { PostmortemsModule } from './postmortems/postmortems.module';
import { StatusPageModule } from './status-page/status-page.module';
import { MetricsModule } from './metrics/metrics.module';
import { HealthController } from './health/health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 300 }]),
    PrismaModule,
    RedisModule,
    RealtimeModule,
    QueuesModule,
    AuthModule,
    ServicesModule,
    IncidentsModule,
    AlertsModule,
    RunbooksModule,
    OncallModule,
    PostmortemsModule,
    StatusPageModule,
    MetricsModule,
  ],
  controllers: [HealthController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
