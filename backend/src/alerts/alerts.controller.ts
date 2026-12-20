import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AlertStatus } from '@prisma/client';
import { AlertsService } from './alerts.service';
import { IngestAlertDto, PromoteAlertDto, UpdateAlertStatusDto } from './alerts.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';

@Controller('alerts')
export class AlertsController {
  constructor(private readonly alertsService: AlertsService) {}

  @Post('webhook')
  ingestWebhook(@Body() dto: IngestAlertDto) {
    return this.alertsService.ingest(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Query('status') status?: AlertStatus) {
    return this.alertsService.findAll(status);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'RESPONDER')
  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateAlertStatusDto) {
    return this.alertsService.updateStatus(id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'RESPONDER')
  @Post(':id/promote')
  promote(
    @Param('id') id: string,
    @Body() dto: PromoteAlertDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.alertsService.promoteToIncident(id, dto, user.id);
  }
}
