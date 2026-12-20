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
import { IncidentStatus, Severity } from '@prisma/client';
import { IncidentsService } from './incidents.service';
import {
  AssignRoleDto,
  CreateIncidentDto,
  CreateTimelineEntryDto,
  UpdateIncidentStatusDto,
} from './incidents.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('incidents')
export class IncidentsController {
  constructor(private readonly incidentsService: IncidentsService) {}

  @Get()
  findAll(
    @Query('status') status?: IncidentStatus,
    @Query('severity') severity?: Severity,
  ) {
    return this.incidentsService.findAll(status, severity);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.incidentsService.findOne(id);
  }

  @Roles('ADMIN', 'RESPONDER')
  @Post()
  create(@Body() dto: CreateIncidentDto, @CurrentUser() user: AuthUser) {
    return this.incidentsService.create(dto, user.id);
  }

  @Roles('ADMIN', 'RESPONDER')
  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateIncidentStatusDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.incidentsService.updateStatus(id, dto, user.id);
  }

  @Roles('ADMIN', 'RESPONDER')
  @Post(':id/roles')
  assignRole(
    @Param('id') id: string,
    @Body() dto: AssignRoleDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.incidentsService.assignRole(id, dto, user.id);
  }

  @Roles('ADMIN', 'RESPONDER')
  @Post(':id/timeline')
  addTimeline(
    @Param('id') id: string,
    @Body() dto: CreateTimelineEntryDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.incidentsService.addTimelineEntry(id, dto, user.id);
  }
}
