import { Global, Module } from '@nestjs/common';
import { EscalationService } from './escalation.service';

@Global()
@Module({
  providers: [EscalationService],
  exports: [EscalationService],
})
export class QueuesModule {}
