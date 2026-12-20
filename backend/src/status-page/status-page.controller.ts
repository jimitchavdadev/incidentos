import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { StatusPageService } from './status-page.service';
import { PublishStatusUpdateDto } from './status-page.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';

@Controller('status-page')
export class StatusPageController {
  constructor(private readonly statusPageService: StatusPageService) {}

  @Get('public')
  getPublicSnapshot() {
    return this.statusPageService.getPublicSnapshot();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'RESPONDER')
  @Post('updates')
  publishUpdate(
    @Body() dto: PublishStatusUpdateDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.statusPageService.publishUpdate(dto, user.id);
  }
}
