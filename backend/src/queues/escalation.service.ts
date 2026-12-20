import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { Queue, Worker, Job } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { IncidentGateway } from '../realtime/incident.gateway';

export interface EscalationJobData {
  incidentId: string;
  targetTier: 'PRIMARY' | 'SECONDARY';
}

@Injectable()
export class EscalationService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(EscalationService.name);
  private queue?: Queue<EscalationJobData>;
  private worker?: Worker<EscalationJobData>;

  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: IncidentGateway,
  ) {}

  onModuleInit(): void {
    if (process.env.DISABLE_QUEUES === 'true') return;
    const connection = {
      host: process.env.REDIS_HOST || 'localhost',
      port: Number(process.env.REDIS_PORT || 6391),
    };
    this.queue = new Queue<EscalationJobData>('incident-escalations', {
      connection,
    });
    this.worker = new Worker<EscalationJobData>(
      'incident-escalations',
      async (job: Job<EscalationJobData>) => this.processEscalation(job),
      { connection },
    );
    this.worker.on('failed', (job, err) => {
      this.logger.warn(`Escalation job ${job?.id} failed: ${err.message}`);
    });
  }

  async scheduleEscalation(
    incidentId: string,
    delayMs: number,
    targetTier: 'PRIMARY' | 'SECONDARY' = 'SECONDARY',
  ): Promise<void> {
    if (!this.queue) return;
    await this.queue.add(
      'escalate-unacked',
      { incidentId, targetTier },
      {
        delay: delayMs,
        jobId: `esc-${incidentId}-${targetTier}`,
        removeOnComplete: true,
        removeOnFail: 20,
      },
    );
  }

  async cancelEscalation(incidentId: string): Promise<void> {
    if (!this.queue) return;
    const job = await this.queue.getJob(`esc-${incidentId}-SECONDARY`);
    if (job) {
      await job.remove().catch(() => undefined);
    }
  }

  async processEscalation(job: Job<EscalationJobData>): Promise<void> {
    const incident = await this.prisma.incident.findUnique({
      where: { id: job.data.incidentId },
    });
    if (!incident || incident.acknowledgedAt || incident.status === 'RESOLVED') {
      return;
    }

    const now = new Date();
    const shift = await this.prisma.onCallShift.findFirst({
      where: {
        tier: job.data.targetTier,
        startsAt: { lte: now },
        endsAt: { gte: now },
      },
      include: { user: true },
    });

    const msg = shift
      ? `SLA acknowledgement breach: auto-escalated to ${job.data.targetTier} on-call (${shift.user.name})`
      : `SLA acknowledgement breach: no active ${job.data.targetTier} on-call found`;

    const entry = await this.prisma.timelineEntry.create({
      data: {
        incidentId: incident.id,
        kind: 'ESCALATION',
        message: msg,
        metadata: { tier: job.data.targetTier, userId: shift?.userId ?? null },
      },
    });
    this.gateway.emitIncidentEvent(incident.id, 'timeline:added', entry);
  }

  async onModuleDestroy(): Promise<void> {
    await this.worker?.close().catch(() => undefined);
    await this.queue?.close().catch(() => undefined);
  }
}
