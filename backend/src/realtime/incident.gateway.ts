import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN?.split(',') ?? ['http://localhost:3100'],
    credentials: true,
  },
})
export class IncidentGateway {
  @WebSocketServer()
  server!: Server;

  @SubscribeMessage('incident:join')
  handleJoin(
    @MessageBody() data: { incidentId: string },
    @ConnectedSocket() client: Socket,
  ) {
    if (data?.incidentId) {
      client.join(`incident:${data.incidentId}`);
    }
    return { joined: data?.incidentId };
  }

  emitIncidentEvent(incidentId: string, event: string, payload: unknown): void {
    if (!this.server) return;
    this.server.to(`incident:${incidentId}`).emit(event, payload);
    this.server.emit('global:update', { incidentId, event, payload });
  }

  emitGlobal(event: string, payload: unknown): void {
    if (!this.server) return;
    this.server.emit(event, payload);
  }
}
