import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';
import { ShiftTier } from '@prisma/client';

export class CreateScheduleDto {
  @IsString()
  @MinLength(2)
  name!: string;

  @IsString()
  @MinLength(2)
  team!: string;

  @IsOptional()
  @IsString()
  timezone?: string;

  @IsOptional()
  @IsString()
  rotationType?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  escalationDelayMins?: number;
}

export class CreateShiftDto {
  @IsString()
  scheduleId!: string;

  @IsString()
  userId!: string;

  @IsEnum(ShiftTier)
  tier!: ShiftTier;

  @IsDateString()
  startsAt!: string;

  @IsDateString()
  endsAt!: string;

  @IsOptional()
  @IsBoolean()
  isOverride?: boolean;
}
