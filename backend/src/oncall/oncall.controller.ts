import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { OncallService } from './oncall.service';
import { CreateScheduleDto, CreateShiftDto } from './oncall.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('oncall')
export class OncallController {
  constructor(private readonly oncallService: OncallService) {}

  @Get('schedules')
  listSchedules() {
    return this.oncallService.listSchedules();
  }

  @Roles('ADMIN', 'RESPONDER')
  @Post('schedules')
  createSchedule(@Body() dto: CreateScheduleDto) {
    return this.oncallService.createSchedule(dto);
  }

  @Roles('ADMIN', 'RESPONDER')
  @Post('shifts')
  addShift(@Body() dto: CreateShiftDto) {
    return this.oncallService.addShift(dto);
  }
}
