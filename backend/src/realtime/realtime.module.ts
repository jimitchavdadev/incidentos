import { Global, Module } from '@nestjs/common';
import { IncidentGateway } from './incident.gateway';

@Global()
@Module({
  providers: [IncidentGateway],
  exports: [IncidentGateway],
})
export class RealtimeModule {}
