import { Module } from '@nestjs/common';
import { OncallController } from './oncall.controller';
import { OncallService } from './oncall.service';

@Module({
  controllers: [OncallController],
  providers: [OncallService],
  exports: [OncallService],
})
export class OncallModule {}
