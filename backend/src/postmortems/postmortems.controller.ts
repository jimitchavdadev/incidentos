import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { PostmortemsService } from './postmortems.service';
import {
  CreateActionItemDto,
  UpdateActionStatusDto,
  UpsertPostmortemDto,
} from './postmortems.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('postmortems')
export class PostmortemsController {
  constructor(private readonly postmortemsService: PostmortemsService) {}

  @Get()
  findAll() {
    return this.postmortemsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.postmortemsService.findOne(id);
  }

  @Roles('ADMIN', 'RESPONDER')
  @Post()
  upsert(@Body() dto: UpsertPostmortemDto, @CurrentUser() user: AuthUser) {
    return this.postmortemsService.upsert(dto, user.id);
  }

  @Roles('ADMIN', 'RESPONDER')
  @Post(':id/actions')
  addActionItem(
    @Param('id') id: string,
    @Body() dto: CreateActionItemDto,
  ) {
    return this.postmortemsService.addActionItem(id, dto);
  }

  @Roles('ADMIN', 'RESPONDER')
  @Patch('actions/:actionId/status')
  updateActionStatus(
    @Param('actionId') actionId: string,
    @Body() dto: UpdateActionStatusDto,
  ) {
    return this.postmortemsService.updateActionStatus(actionId, dto);
  }
}
