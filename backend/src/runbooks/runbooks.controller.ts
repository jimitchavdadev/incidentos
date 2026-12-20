import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { RunbooksService } from './runbooks.service';
import { CreateRunbookDto, ToggleRunbookStepDto } from './runbooks.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('runbooks')
export class RunbooksController {
  constructor(private readonly runbooksService: RunbooksService) {}

  @Get()
  findAll(@Query('serviceId') serviceId?: string) {
    return this.runbooksService.findAll(serviceId);
  }

  @Roles('ADMIN', 'RESPONDER')
  @Post()
  create(@Body() dto: CreateRunbookDto) {
    return this.runbooksService.create(dto);
  }

  @Roles('ADMIN', 'RESPONDER')
  @Post(':runbookId/incidents/:incidentId/toggle')
  toggleStep(
    @Param('runbookId') runbookId: string,
    @Param('incidentId') incidentId: string,
    @Body() dto: ToggleRunbookStepDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.runbooksService.toggleStep(incidentId, runbookId, dto, user.id);
  }
}
